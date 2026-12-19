from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime
import uuid
import hmac
import hashlib

from app.database import get_db
from app.models.payment import Payment, PaymentType, PaymentRecordStatus, CommissionTransaction
from app.models.booking import Booking, BookingStatus, BookingLock
from app.models.user import User
from app.schemas.payment import CreateOrderSchema, VerifyPaymentSchema, RefundRequestSchema
from app.middleware.auth import get_current_user, get_current_admin
from app.config import settings

router = APIRouter(prefix="/api/payments", tags=["Payments"])


def get_razorpay_client():
    try:
        import razorpay
        return razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
    except Exception:
        return None


@router.post("/create-order")
async def create_order(
    data: CreateOrderSchema,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Booking).where(Booking.id == data.booking_id))
    booking = result.scalar_one_or_none()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if str(booking.customer_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not your booking")

    amount = float(booking.advance_amount) if data.payment_type == "advance" else float(booking.remaining_amount)
    amount_paise = int(amount * 100)  # Razorpay uses paise

    client = get_razorpay_client()
    if client:
        try:
            order = client.order.create({
                "amount": amount_paise,
                "currency": "INR",
                "receipt": booking.booking_number,
                "notes": {
                    "booking_id": str(booking.id),
                    "payment_type": data.payment_type,
                }
            })
            razorpay_order_id = order["id"]
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Payment gateway error: {str(e)}")
    else:
        # Razorpay not configured – return mock for development
        razorpay_order_id = f"order_dev_{uuid.uuid4().hex[:16]}"

    payment = Payment(
        id=uuid.uuid4(),
        booking_id=booking.id,
        user_id=current_user.id,
        razorpay_order_id=razorpay_order_id,
        amount=amount,
        currency="INR",
        payment_type=data.payment_type,
        status=PaymentRecordStatus.pending,
    )
    db.add(payment)
    await db.commit()

    return {
        "order_id": razorpay_order_id,
        "amount": amount_paise,
        "currency": "INR",
        "booking_number": booking.booking_number,
        "key_id": settings.RAZORPAY_KEY_ID,
        "payment_id": str(payment.id),
    }


@router.post("/verify")
async def verify_payment(
    data: VerifyPaymentSchema,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify Razorpay signature
    message = f"{data.razorpay_order_id}|{data.razorpay_payment_id}"
    expected_sig = hmac.new(
        settings.RAZORPAY_KEY_SECRET.encode(),
        message.encode(),
        hashlib.sha256
    ).hexdigest()

    if settings.RAZORPAY_KEY_SECRET and not hmac.compare_digest(expected_sig, data.razorpay_signature):
        raise HTTPException(status_code=400, detail="Payment verification failed: invalid signature")

    # Update payment record
    pay_result = await db.execute(
        select(Payment).where(Payment.razorpay_order_id == data.razorpay_order_id)
    )
    payment = pay_result.scalar_one_or_none()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment record not found")

    payment.razorpay_payment_id = data.razorpay_payment_id
    payment.razorpay_signature = data.razorpay_signature
    payment.status = PaymentRecordStatus.success

    # Confirm booking
    book_result = await db.execute(select(Booking).where(Booking.id == data.booking_id))
    booking = book_result.scalar_one_or_none()
    if booking:
        booking.status = BookingStatus.confirmed
        from app.models.booking import PaymentStatus as BPaymentStatus
        booking.payment_status = BPaymentStatus.advance_paid

        # Release lock
        lock_result = await db.execute(
            select(BookingLock).where(
                BookingLock.vendor_id == booking.vendor_id,
                BookingLock.customer_id == booking.customer_id,
                BookingLock.is_active == True,
            )
        )
        lock = lock_result.scalar_one_or_none()
        if lock:
            lock.is_active = False

        # Record commission
        commission_amount = float(payment.amount) * (settings.COMMISSION_RATE / 100)
        commission = CommissionTransaction(
            id=uuid.uuid4(),
            booking_id=booking.id,
            payment_id=payment.id,
            gross_amount=payment.amount,
            commission_rate=settings.COMMISSION_RATE,
            commission_amount=commission_amount,
            vendor_amount=float(payment.amount) - commission_amount,
        )
        db.add(commission)

        # Update vendor stats
        from app.models.vendor import VendorProfile
        vp = await db.execute(select(VendorProfile).where(VendorProfile.id == booking.vendor_id))
        vendor = vp.scalar_one_or_none()
        if vendor:
            vendor.total_bookings = (vendor.total_bookings or 0) + 1

    await db.commit()
    return {"message": "Payment verified. Booking confirmed!", "booking_id": str(booking.id if booking else "")}


@router.post("/webhook")
async def razorpay_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    """Razorpay webhook for async payment confirmation."""
    body = await request.body()
    signature = request.headers.get("X-Razorpay-Signature", "")

    # Verify webhook signature
    if settings.RAZORPAY_KEY_SECRET:
        expected = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode(),
            body,
            hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(expected, signature):
            raise HTTPException(status_code=400, detail="Invalid webhook signature")

    import json
    payload = json.loads(body)
    event = payload.get("event", "")

    if event == "payment.captured":
        payment_data = payload.get("payload", {}).get("payment", {}).get("entity", {})
        order_id = payment_data.get("order_id")
        payment_id = payment_data.get("id")

        pay_result = await db.execute(select(Payment).where(Payment.razorpay_order_id == order_id))
        payment = pay_result.scalar_one_or_none()
        if payment and payment.status != PaymentRecordStatus.success:
            payment.razorpay_payment_id = payment_id
            payment.status = PaymentRecordStatus.success

            book_result = await db.execute(select(Booking).where(Booking.id == payment.booking_id))
            booking = book_result.scalar_one_or_none()
            if booking and booking.status == BookingStatus.pending:
                booking.status = BookingStatus.confirmed
                from app.models.booking import PaymentStatus as BPS
                booking.payment_status = BPS.advance_paid

            await db.commit()

    return {"status": "ok"}


@router.get("/history")
async def payment_history(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Payment)
        .where(Payment.user_id == current_user.id)
        .order_by(Payment.created_at.desc())
    )
    payments = result.scalars().all()
    return {
        "items": [
            {
                "id": str(p.id),
                "booking_id": str(p.booking_id),
                "amount": float(p.amount),
                "payment_type": p.payment_type,
                "status": p.status,
                "razorpay_payment_id": p.razorpay_payment_id,
                "created_at": str(p.created_at),
            }
            for p in payments
        ]
    }

