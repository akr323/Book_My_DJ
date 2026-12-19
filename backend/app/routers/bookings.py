from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from datetime import datetime, timedelta, date
from typing import List, Optional
import uuid

from app.database import get_db
from app.models.booking import Booking, BookingStatus, BookingLock, BookingEquipment, BookingStatusHistory
from app.models.vendor import VendorProfile
from app.models.user import User
from app.schemas.booking import (
    BookingCreateSchema, AvailabilityCheckSchema,
    BookingCancelSchema, BookingStatusUpdateSchema,
    BookingRejectSchema
)
import urllib.parse
from app.utils.security import generate_booking_number
from app.middleware.auth import get_current_user, get_current_customer, get_current_vendor
from app.config import settings

router = APIRouter(tags=["Bookings"])


@router.post("/api/bookings/check-availability")
async def check_availability(data: AvailabilityCheckSchema, db: AsyncSession = Depends(get_db)):
    """Check if a vendor is available for the requested slot."""
    # Check confirmed bookings
    booking_conflict = await db.execute(
        select(Booking).where(
            and_(
                Booking.vendor_id == data.vendor_id,
                Booking.event_date == data.event_date,
                Booking.status.in_([BookingStatus.confirmed, BookingStatus.in_progress]),
                or_(
                    and_(Booking.start_time <= data.start_time, Booking.end_time > data.start_time),
                    and_(Booking.start_time < data.end_time, Booking.end_time >= data.end_time),
                    and_(Booking.start_time >= data.start_time, Booking.end_time <= data.end_time),
                )
            )
        )
    )
    if booking_conflict.scalar_one_or_none():
        return {"available": False, "reason": "Slot already booked"}

    # Check active locks
    lock_conflict = await db.execute(
        select(BookingLock).where(
            and_(
                BookingLock.vendor_id == data.vendor_id,
                BookingLock.event_date == data.event_date,
                BookingLock.is_active == True,
                BookingLock.expires_at > datetime.utcnow(),
                or_(
                    and_(BookingLock.start_time <= data.start_time, BookingLock.end_time > data.start_time),
                    and_(BookingLock.start_time < data.end_time, BookingLock.end_time >= data.end_time),
                )
            )
        )
    )
    if lock_conflict.scalar_one_or_none():
        return {"available": False, "reason": "Slot temporarily reserved by another customer"}

    # Check vendor availability calendar
    from app.models.vendor import VendorAvailability
    avail = await db.execute(
        select(VendorAvailability).where(
            and_(
                VendorAvailability.vendor_id == data.vendor_id,
                VendorAvailability.date == data.event_date,
            )
        )
    )
    avail_record = avail.scalar_one_or_none()
    if avail_record and not avail_record.is_available:
        return {"available": False, "reason": "Vendor blocked this date"}

    return {"available": True}


@router.post("/api/bookings", status_code=status.HTTP_201_CREATED)
async def create_booking(
    data: BookingCreateSchema,
    current_user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    """Create a booking. Acquires a temporary slot lock."""
    # Fetch vendor
    vendor_result = await db.execute(
        select(VendorProfile).where(VendorProfile.id == data.vendor_id)
    )
    vendor = vendor_result.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")

    # Check availability first
    avail_data = AvailabilityCheckSchema(
        vendor_id=data.vendor_id,
        event_date=data.event_date,
        start_time=data.start_time,
        end_time=data.end_time,
    )

    booking_conflict = await db.execute(
        select(Booking).where(
            and_(
                Booking.vendor_id == data.vendor_id,
                Booking.event_date == data.event_date,
                Booking.status.in_([BookingStatus.confirmed, BookingStatus.in_progress]),
                or_(
                    and_(Booking.start_time <= data.start_time, Booking.end_time > data.start_time),
                    and_(Booking.start_time < data.end_time, Booking.end_time >= data.end_time),
                )
            )
        )
    )
    if booking_conflict.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="This time slot is already booked")

    lock_conflict = await db.execute(
        select(BookingLock).where(
            and_(
                BookingLock.vendor_id == data.vendor_id,
                BookingLock.event_date == data.event_date,
                BookingLock.is_active == True,
                BookingLock.expires_at > datetime.utcnow(),
                or_(
                    and_(BookingLock.start_time <= data.start_time, BookingLock.end_time > data.start_time),
                    and_(BookingLock.start_time < data.end_time, BookingLock.end_time >= data.end_time),
                )
            )
        )
    )
    if lock_conflict.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Slot temporarily reserved. Try again shortly.")

    # Calculate pricing
    base_price = 0.0
    equipment_charges = 0.0
    travel_charges = 0.0

    if data.package_id:
        from app.models.vendor import VendorPackage
        pkg_result = await db.execute(select(VendorPackage).where(VendorPackage.id == data.package_id))
        pkg = pkg_result.scalar_one_or_none()
        if pkg:
            base_price = float(pkg.price)
            travel_charges = float(pkg.travel_charges or 0)

    if not base_price and vendor.starting_price:
        base_price = float(vendor.starting_price)

    for eq in data.equipment_selections:
        equipment_charges += float(eq.price) * eq.quantity

    total_amount = base_price + equipment_charges + travel_charges
    advance_pct = settings.ADVANCE_PERCENTAGE / 100
    advance_amount = round(total_amount * advance_pct, 2)
    remaining_amount = round(total_amount - advance_amount, 2)
    commission_rate = settings.COMMISSION_RATE / 100
    platform_commission = round(advance_amount * commission_rate, 2)
    vendor_payable = round(advance_amount - platform_commission, 2)

    # Create booking lock
    lock = BookingLock(
        id=uuid.uuid4(),
        vendor_id=data.vendor_id,
        customer_id=current_user.id,
        event_date=data.event_date,
        start_time=data.start_time,
        end_time=data.end_time,
        expires_at=datetime.utcnow() + timedelta(minutes=settings.BOOKING_LOCK_MINUTES),
        is_active=True,
    )
    db.add(lock)

    # Create pending booking
    booking = Booking(
        id=uuid.uuid4(),
        booking_number=generate_booking_number(),
        customer_id=current_user.id,
        vendor_id=data.vendor_id,
        package_id=data.package_id,
        event_type=data.event_type,
        event_date=data.event_date,
        start_time=data.start_time,
        end_time=data.end_time,
        event_address=data.event_address,
        event_locality=data.event_locality,
        event_city=data.event_city,
        event_state=data.event_state,
        event_pin_code=data.event_pin_code,
        landmark=data.landmark,
        venue_name=data.venue_name,
        venue_type=data.venue_type,
        latitude=data.latitude,
        longitude=data.longitude,
        num_guests=data.num_guests,
        special_instructions=data.special_instructions,
        customer_requirements=data.customer_requirements,
        total_amount=total_amount,
        advance_amount=advance_amount,
        remaining_amount=remaining_amount,
        platform_commission=platform_commission,
        vendor_payable=vendor_payable,
        equipment_charges=equipment_charges,
        travel_charges=travel_charges,
        status=BookingStatus.pending,
    )
    db.add(booking)
    await db.flush()

    # Add equipment selections
    for eq in data.equipment_selections:
        be = BookingEquipment(
            id=uuid.uuid4(),
            booking_id=booking.id,
            equipment_id=eq.equipment_id,
            equipment_name=eq.equipment_name,
            quantity=eq.quantity,
            price=eq.price,
        )
        db.add(be)

    # Add status history
    history = BookingStatusHistory(
        id=uuid.uuid4(),
        booking_id=booking.id,
        old_status=None,
        new_status=BookingStatus.pending,
        changed_by_id=current_user.id,
        reason="Booking created by customer",
    )
    db.add(history)

    await db.commit()

    return {
        "booking_id": str(booking.id),
        "booking_number": booking.booking_number,
        "total_amount": total_amount,
        "advance_amount": advance_amount,
        "remaining_amount": remaining_amount,
        "status": "pending",
        "message": "Booking created. Please complete payment to confirm.",
    }


@router.get("/api/bookings/{booking_id}")
async def get_booking(
    booking_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(Booking)
        .options(selectinload(Booking.equipment_selections), selectinload(Booking.payments))
        .where(Booking.id == booking_id)
    )
    booking = result.scalar_one_or_none()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    # Authorization: only customer, vendor, or admin can view
    from app.models.user import UserRole
    if current_user.role == UserRole.customer and str(booking.customer_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Access denied")
    if current_user.role == UserRole.vendor:
        vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
        v = vp.scalar_one_or_none()
        if not v or str(booking.vendor_id) != str(v.id):
            raise HTTPException(status_code=403, detail="Access denied")

    return {
        "id": str(booking.id),
        "booking_number": booking.booking_number,
        "event_type": booking.event_type,
        "event_date": str(booking.event_date),
        "start_time": str(booking.start_time),
        "end_time": str(booking.end_time),
        "event_address": booking.event_address,
        "event_city": booking.event_city,
        "num_guests": booking.num_guests,
        "special_instructions": booking.special_instructions,
        "total_amount": float(booking.total_amount),
        "advance_amount": float(booking.advance_amount),
        "remaining_amount": float(booking.remaining_amount),
        "platform_commission": float(booking.platform_commission),
        "equipment_charges": float(booking.equipment_charges),
        "travel_charges": float(booking.travel_charges),
        "status": booking.status,
        "payment_status": booking.payment_status,
        "created_at": str(booking.created_at),
    }


@router.get("/api/customer/bookings")
async def customer_bookings(
    status_filter: Optional[str] = None,
    page: int = 1,
    limit: int = 10,
    current_user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy.orm import selectinload
    import math
    query = (
        select(Booking)
        .options(selectinload(Booking.vendor))
        .where(Booking.customer_id == current_user.id)
    )
    if status_filter:
        query = query.where(Booking.status == status_filter)
    query = query.order_by(Booking.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    bookings = result.scalars().all()

    count_q = select(func.count()).select_from(
        select(Booking).where(Booking.customer_id == current_user.id).subquery()
    )
    total = (await db.execute(count_q)).scalar() or 0

    return {
        "items": [
            {
                "id": str(b.id),
                "booking_number": b.booking_number,
                "vendor_name": b.vendor.business_name if b.vendor else "",
                "event_type": b.event_type,
                "event_date": str(b.event_date),
                "total_amount": float(b.total_amount),
                "advance_amount": float(b.advance_amount),
                "status": b.status,
                "payment_status": b.payment_status,
            }
            for b in bookings
        ],
        "total": total,
        "page": page,
    }


@router.get("/api/vendor/bookings")
async def vendor_bookings(
    status_filter: Optional[str] = None,
    page: int = 1,
    limit: int = 10,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy.orm import selectinload
    vp_result = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp_result.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    query = (
        select(Booking)
        .options(selectinload(Booking.customer))
        .where(Booking.vendor_id == vendor.id)
    )
    if status_filter and status_filter.lower() != "all":
        query = query.where(Booking.status == status_filter.lower())

    count_q = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_q)).scalar() or 0

    query = query.order_by(Booking.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    bookings = result.scalars().all()

    return {
        "items": [
            {
                "id": str(b.id),
                "booking_number": b.booking_number,
                "event_type": b.event_type,
                "event_date": str(b.event_date),
                "start_time": str(b.start_time),
                "end_time": str(b.end_time),
                "event_city": b.event_city,
                "event_locality": b.event_locality,
                "venue_name": b.venue_name,
                "customer_name": b.customer.full_name if b.customer else "Customer",
                "customer_phone": b.customer.phone_number if b.customer else None,
                "total_amount": float(b.total_amount),
                "advance_amount": float(b.advance_amount),
                "remaining_amount": float(b.remaining_amount),
                "status": b.status,
                "payment_status": b.payment_status,
                "created_at": str(b.created_at),
            }
            for b in bookings
        ],
        "total": total,
        "page": page,
        "pages": max(1, (total + limit - 1) // limit),
    }


@router.get("/api/vendor/bookings/{booking_id}")
async def get_vendor_booking_detail(
    booking_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy.orm import selectinload
    from app.models.user import UserRole

    if current_user.role not in [UserRole.vendor, UserRole.admin, UserRole.super_admin]:
        raise HTTPException(status_code=403, detail="Access denied. Authorized roles only.")

    booking_cond = Booking.booking_number == booking_id
    try:
        val_uuid = uuid.UUID(booking_id)
        booking_cond = (Booking.id == val_uuid) | (Booking.booking_number == booking_id)
    except ValueError:
        pass

    result = await db.execute(
        select(Booking)
        .options(
            selectinload(Booking.customer),
            selectinload(Booking.package),
            selectinload(Booking.equipment_selections),
            selectinload(Booking.status_history),
        )
        .where(booking_cond)
    )
    booking = result.scalar_one_or_none()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    # If vendor, verify ownership
    if current_user.role == UserRole.vendor:
        vp_result = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
        vendor = vp_result.scalar_one_or_none()
        if not vendor or str(booking.vendor_id) != str(vendor.id):
            raise HTTPException(status_code=403, detail="Access denied. You can only view your own bookings.")

    # Build Google Maps navigation query
    if booking.latitude is not None and booking.longitude is not None:
        maps_query = f"{booking.latitude},{booking.longitude}"
    else:
        addr_parts = [
            booking.venue_name,
            booking.event_address,
            booking.event_locality,
            booking.landmark,
            booking.event_city,
            booking.event_state,
            booking.event_pin_code,
        ]
        maps_query = ", ".join([p.strip() for p in addr_parts if p and p.strip()])

    google_maps_url = f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote_plus(maps_query)}"

    return {
        "id": str(booking.id),
        "booking_number": booking.booking_number,
        "status": booking.status,
        "payment_status": booking.payment_status,
        "created_at": str(booking.created_at),
        "rejection_reason": booking.rejection_reason,
        "cancellation_reason": booking.cancellation_reason,
        "cancelled_at": str(booking.cancelled_at) if booking.cancelled_at else None,

        # Customer Info
        "customer": {
            "id": str(booking.customer.id) if booking.customer else None,
            "full_name": booking.customer.full_name if booking.customer else "Customer",
            "phone_number": getattr(booking.customer, 'phone', None) or getattr(booking.customer, 'phone_number', None) if booking.customer else None,
            "email": booking.customer.email if booking.customer else None,
            "city": booking.customer.city if booking.customer else None,
        },

        # Event & Venue Location Details
        "location": {
            "venue_name": booking.venue_name,
            "venue_type": booking.venue_type,
            "event_address": booking.event_address,
            "event_locality": booking.event_locality,
            "event_city": booking.event_city,
            "event_state": booking.event_state,
            "event_pin_code": booking.event_pin_code,
            "landmark": booking.landmark,
            "latitude": booking.latitude,
            "longitude": booking.longitude,
            "google_maps_url": google_maps_url,
        },

        # Complete Event Info
        "event": {
            "event_type": booking.event_type,
            "event_date": str(booking.event_date),
            "start_time": str(booking.start_time),
            "end_time": str(booking.end_time),
            "num_guests": booking.num_guests,
            "special_instructions": booking.special_instructions,
        },

        # Customer Requirements
        "requirements": {
            "package": {
                "id": str(booking.package.id),
                "name": booking.package.name,
                "description": booking.package.description,
                "price": float(booking.package.price),
                "includes_equipment": booking.package.includes_equipment or [],
            } if booking.package else None,
            "equipment_selections": [
                {
                    "id": str(eq.id),
                    "equipment_id": str(eq.equipment_id) if eq.equipment_id else None,
                    "equipment_name": eq.equipment_name,
                    "quantity": eq.quantity,
                    "price": float(eq.price),
                }
                for eq in booking.equipment_selections
            ],
            "customer_requirements": booking.customer_requirements,
        },

        # Financial Breakdown
        "financials": {
            "total_amount": float(booking.total_amount),
            "advance_amount": float(booking.advance_amount),
            "remaining_amount": float(booking.remaining_amount),
            "equipment_charges": float(booking.equipment_charges or 0),
            "travel_charges": float(booking.travel_charges or 0),
            "platform_commission": float(booking.platform_commission or 0),
            "vendor_payable": float(booking.vendor_payable or 0),
        },

        # Status History
        "status_history": [
            {
                "id": str(h.id),
                "old_status": h.old_status,
                "new_status": h.new_status,
                "reason": h.reason,
                "created_at": str(h.created_at),
            }
            for h in sorted(booking.status_history, key=lambda x: x.created_at or datetime.min)
        ],
    }


@router.post("/api/vendor/bookings/{booking_id}/accept")
async def accept_vendor_booking(
    booking_id: str,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp_result = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp_result.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    result = await db.execute(select(Booking).where(Booking.id == booking_id))
    booking = result.scalar_one_or_none()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if str(booking.vendor_id) != str(vendor.id):
        raise HTTPException(status_code=403, detail="Access denied. You can only manage your own bookings.")

    if booking.status != BookingStatus.pending:
        raise HTTPException(status_code=400, detail=f"Cannot accept a booking with status '{booking.status}'. Only pending bookings can be accepted.")

    booking.status = BookingStatus.accepted
    history = BookingStatusHistory(
        id=uuid.uuid4(),
        booking_id=booking.id,
        old_status=BookingStatus.pending.value,
        new_status=BookingStatus.accepted.value,
        changed_by_id=current_user.id,
        reason="Accepted by DJ Owner",
    )
    db.add(history)
    await db.commit()

    return {"message": "Booking accepted successfully", "status": "accepted"}


@router.post("/api/vendor/bookings/{booking_id}/reject")
async def reject_vendor_booking(
    booking_id: str,
    data: BookingRejectSchema,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp_result = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp_result.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    result = await db.execute(select(Booking).where(Booking.id == booking_id))
    booking = result.scalar_one_or_none()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if str(booking.vendor_id) != str(vendor.id):
        raise HTTPException(status_code=403, detail="Access denied. You can only manage your own bookings.")

    if booking.status in [BookingStatus.cancelled, BookingStatus.completed, BookingStatus.rejected]:
        raise HTTPException(status_code=400, detail=f"Cannot reject a booking with status '{booking.status}'.")

    old_status = booking.status.value if hasattr(booking.status, 'value') else str(booking.status)
    booking.status = BookingStatus.rejected
    booking.rejection_reason = data.reason

    history = BookingStatusHistory(
        id=uuid.uuid4(),
        booking_id=booking.id,
        old_status=old_status,
        new_status=BookingStatus.rejected.value,
        changed_by_id=current_user.id,
        reason=data.reason,
    )
    db.add(history)

    # Release booking lock if any
    lock_result = await db.execute(
        select(BookingLock).where(
            and_(
                BookingLock.vendor_id == booking.vendor_id,
                BookingLock.customer_id == booking.customer_id,
                BookingLock.event_date == booking.event_date,
                BookingLock.is_active == True,
            )
        )
    )
    lock = lock_result.scalar_one_or_none()
    if lock:
        lock.is_active = False

    await db.commit()

    return {"message": "Booking rejected", "status": "rejected", "rejection_reason": data.reason}


@router.post("/api/bookings/{booking_id}/cancel")
async def cancel_booking(
    booking_id: str,
    data: BookingCancelSchema,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Booking).where(Booking.id == booking_id))
    booking = result.scalar_one_or_none()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    from app.models.user import UserRole
    if current_user.role == UserRole.customer and str(booking.customer_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not your booking")

    if booking.status in [BookingStatus.cancelled, BookingStatus.completed]:
        raise HTTPException(status_code=400, detail=f"Cannot cancel a {booking.status} booking")

    booking.status = BookingStatus.cancelled
    booking.cancellation_reason = data.reason
    booking.cancelled_by_id = current_user.id
    booking.cancelled_at = datetime.utcnow()

    history = BookingStatusHistory(
        id=uuid.uuid4(),
        booking_id=booking.id,
        old_status="confirmed",
        new_status="cancelled",
        changed_by_id=current_user.id,
        reason=data.reason,
    )
    db.add(history)

    # Release booking lock if any
    lock_result = await db.execute(
        select(BookingLock).where(
            and_(
                BookingLock.vendor_id == booking.vendor_id,
                BookingLock.customer_id == booking.customer_id,
                BookingLock.event_date == booking.event_date,
                BookingLock.is_active == True,
            )
        )
    )
    lock = lock_result.scalar_one_or_none()
    if lock:
        lock.is_active = False

    await db.commit()
    return {"message": "Booking cancelled successfully"}

