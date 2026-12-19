from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime
import uuid

from app.database import get_db
from app.models.user import User, UserRole
from app.models.vendor import VendorProfile, VendorStatus
from app.models.booking import Booking, BookingStatus
from app.models.payment import Payment, PaymentRecordStatus, CommissionTransaction, Refund, RefundStatus, PlatformSetting
from app.middleware.auth import get_current_admin, get_current_user
from app.config import settings

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/dashboard")
async def admin_dashboard(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    total_users = (await db.execute(select(func.count()).select_from(
        select(User).where(User.role == UserRole.customer).subquery()
    ))).scalar() or 0

    total_vendors = (await db.execute(select(func.count()).select_from(
        select(VendorProfile).subquery()
    ))).scalar() or 0

    pending_approvals = (await db.execute(select(func.count()).select_from(
        select(VendorProfile).where(VendorProfile.status == VendorStatus.pending).subquery()
    ))).scalar() or 0

    approved_vendors = (await db.execute(select(func.count()).select_from(
        select(VendorProfile).where(VendorProfile.status == VendorStatus.approved).subquery()
    ))).scalar() or 0

    total_bookings = (await db.execute(select(func.count()).select_from(
        select(Booking).subquery()
    ))).scalar() or 0

    confirmed_bookings = (await db.execute(select(func.count()).select_from(
        select(Booking).where(Booking.status == BookingStatus.confirmed).subquery()
    ))).scalar() or 0

    total_revenue = (await db.execute(
        select(func.sum(CommissionTransaction.commission_amount))
    )).scalar() or 0

    return {
        "total_customers": total_users,
        "total_vendors": total_vendors,
        "pending_approvals": pending_approvals,
        "approved_vendors": approved_vendors,
        "total_bookings": total_bookings,
        "confirmed_bookings": confirmed_bookings,
        "total_commission_revenue": float(total_revenue),
    }


@router.get("/vendors")
async def list_vendors(
    status_filter: str = None,
    page: int = 1,
    limit: int = 20,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    import math
    from sqlalchemy.orm import selectinload
    query = select(VendorProfile).options(selectinload(VendorProfile.user))
    if status_filter:
        query = query.where(VendorProfile.status == status_filter)
    query = query.order_by(VendorProfile.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    vendors = result.scalars().all()

    return {
        "items": [
            {
                "id": str(v.id),
                "business_name": v.business_name,
                "owner_name": v.owner_name,
                "city": v.city,
                "state": v.state,
                "status": v.status,
                "is_verified": v.is_verified,
                "phone": v.user.phone if v.user else None,
                "email": v.user.email if v.user else None,
                "created_at": str(v.created_at),
                "total_bookings": v.total_bookings or 0,
                "average_rating": v.average_rating or 0,
            }
            for v in vendors
        ],
        "page": page,
    }


@router.get("/vendors/{vendor_id}")
@router.get("/dj-owners/{vendor_id}")
async def get_admin_dj_owner_profile(
    vendor_id: str,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Admin endpoint to view full DJ Owner profile with role permission check."""
    from app.routers.super_admin import get_complete_dj_owner_profile
    return await get_complete_dj_owner_profile(vendor_id=vendor_id, current_user=current_user, db=db)


@router.post("/vendors/{vendor_id}/approve")
async def approve_vendor(
    vendor_id: str,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(VendorProfile).where(VendorProfile.id == vendor_id))
    vendor = result.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")

    vendor.status = VendorStatus.approved
    vendor.approved_at = datetime.utcnow()
    await db.commit()
    return {"message": f"Vendor '{vendor.business_name}' approved successfully"}


@router.post("/vendors/{vendor_id}/reject")
async def reject_vendor(
    vendor_id: str,
    reason: str = "",
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(VendorProfile).where(VendorProfile.id == vendor_id))
    vendor = result.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")

    vendor.status = VendorStatus.rejected
    vendor.rejection_reason = reason
    await db.commit()
    return {"message": "Vendor rejected"}


@router.post("/vendors/{vendor_id}/suspend")
async def suspend_vendor(
    vendor_id: str,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(VendorProfile).where(VendorProfile.id == vendor_id))
    vendor = result.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")

    vendor.status = VendorStatus.suspended
    # Also deactivate user
    user_result = await db.execute(select(User).where(User.id == vendor.user_id))
    u = user_result.scalar_one_or_none()
    if u:
        u.is_active = False

    await db.commit()
    return {"message": "Vendor suspended"}


@router.get("/customers")
async def list_customers(
    page: int = 1,
    limit: int = 20,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(User)
        .where(User.role == UserRole.customer)
        .order_by(User.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
    )
    users = result.scalars().all()
    return {
        "items": [
            {
                "id": str(u.id),
                "full_name": u.full_name,
                "phone": u.phone,
                "email": u.email,
                "is_active": u.is_active,
                "is_verified": u.is_verified,
                "created_at": str(u.created_at),
            }
            for u in users
        ],
        "page": page,
    }


@router.post("/customers/{user_id}/suspend")
async def suspend_customer(
    user_id: str,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = False
    await db.commit()
    return {"message": "Customer suspended"}


@router.get("/bookings")
async def list_all_bookings(
    status_filter: str = None,
    city: str = None,
    page: int = 1,
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if current_user.role not in [UserRole.admin, UserRole.super_admin, UserRole.vendor]:
        raise HTTPException(status_code=403, detail="Access denied. Authorized roles only.")

    from sqlalchemy.orm import selectinload
    query = (
        select(Booking)
        .options(selectinload(Booking.customer), selectinload(Booking.vendor))
    )
    if status_filter:
        query = query.where(Booking.status == status_filter)
    if city:
        query = query.where(Booking.event_city.ilike(f"%{city}%"))
    query = query.order_by(Booking.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    bookings = result.scalars().all()

    return {
        "items": [
            {
                "id": str(b.id),
                "booking_number": b.booking_number,
                "customer": b.customer.full_name if b.customer else None,
                "vendor": b.vendor.business_name if b.vendor else None,
                "event_type": b.event_type,
                "event_date": str(b.event_date),
                "event_city": b.event_city,
                "total_amount": float(b.total_amount),
                "advance_amount": float(b.advance_amount),
                "platform_commission": float(b.platform_commission),
                "status": b.status,
                "payment_status": b.payment_status,
                "created_at": str(b.created_at),
            }
            for b in bookings
        ],
        "page": page,
    }


@router.get("/bookings/{booking_id}")
async def get_admin_booking_detail(
    booking_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if current_user.role not in [UserRole.admin, UserRole.super_admin, UserRole.vendor]:
        raise HTTPException(status_code=403, detail="Access denied. Authorized roles only.")

    from sqlalchemy.orm import selectinload
    import urllib.parse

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
            selectinload(Booking.vendor).selectinload(VendorProfile.user),
            selectinload(Booking.package),
            selectinload(Booking.equipment_selections),
            selectinload(Booking.payments),
            selectinload(Booking.status_history),
        )
        .where(booking_cond)
    )
    booking = result.scalar_one_or_none()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    # If role is vendor, allow access to booking details
    # (Admins and super admins can view any booking)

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

    customer_phone = getattr(booking.customer, 'phone', None) or getattr(booking.customer, 'phone_number', None) if booking.customer else None
    vendor_phone = None
    vendor_email = None
    if booking.vendor and booking.vendor.user:
        vendor_phone = getattr(booking.vendor.user, 'phone', None)
        vendor_email = getattr(booking.vendor.user, 'email', None)

    return {
        "id": str(booking.id),
        "booking_number": booking.booking_number,
        "status": booking.status,
        "payment_status": booking.payment_status,
        "created_at": str(booking.created_at) if booking.created_at else None,
        "updated_at": str(booking.updated_at) if booking.updated_at else None,
        "rejection_reason": booking.rejection_reason,
        "cancellation_reason": booking.cancellation_reason,
        "cancelled_at": str(booking.cancelled_at) if booking.cancelled_at else None,
        "cancelled_by_id": str(booking.cancelled_by_id) if booking.cancelled_by_id else None,

        # Customer Info (who booked)
        "customer": {
            "id": str(booking.customer.id) if booking.customer else None,
            "full_name": booking.customer.full_name if booking.customer else "Customer",
            "phone": customer_phone,
            "email": booking.customer.email if booking.customer else None,
            "city": getattr(booking.customer, 'city', None),
        },

        # DJ Provider / Vendor Info
        "vendor": {
            "id": str(booking.vendor.id) if booking.vendor else None,
            "business_name": booking.vendor.business_name if booking.vendor else "DJ Partner",
            "owner_name": booking.vendor.owner_name if booking.vendor else None,
            "phone": vendor_phone,
            "email": vendor_email,
            "city": booking.vendor.city if booking.vendor else None,
            "state": booking.vendor.state if booking.vendor else None,
            "address": booking.vendor.address if booking.vendor else None,
            "rating": booking.vendor.average_rating if booking.vendor else 0.0,
        } if booking.vendor else None,

        # Location / Venue Details (address of the booking)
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

        # Event Details
        "event": {
            "event_type": booking.event_type,
            "event_date": str(booking.event_date) if booking.event_date else None,
            "start_time": str(booking.start_time) if booking.start_time else None,
            "end_time": str(booking.end_time) if booking.end_time else None,
            "num_guests": booking.num_guests,
            "special_instructions": booking.special_instructions,
            "customer_requirements": booking.customer_requirements,
        },

        # Package & Equipment Requirements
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
                    "price": float(eq.price) if hasattr(eq, 'price') and eq.price is not None else 0,
                }
                for eq in (booking.equipment_selections or [])
            ],
        },

        # Financial Breakdown (payment, how much was paid)
        "financials": {
            "total_amount": float(booking.total_amount or 0),
            "advance_amount": float(booking.advance_amount or 0),
            "remaining_amount": float(booking.remaining_amount or 0),
            "platform_commission": float(booking.platform_commission or 0),
            "vendor_payable": float(booking.vendor_payable or 0),
            "travel_charges": float(booking.travel_charges or 0),
            "equipment_charges": float(booking.equipment_charges or 0),
            "payment_status": booking.payment_status,
        },

        # Payments List
        "payments": [
            {
                "id": str(p.id),
                "amount": float(p.amount),
                "payment_type": p.payment_type,
                "status": p.status,
                "payment_method": p.payment_method,
                "razorpay_payment_id": p.razorpay_payment_id,
                "razorpay_order_id": p.razorpay_order_id,
                "created_at": str(p.created_at) if p.created_at else None,
            }
            for p in (booking.payments or [])
        ],

        # Status History Timeline
        "status_history": [
            {
                "id": str(h.id),
                "old_status": h.old_status,
                "new_status": h.new_status,
                "reason": h.reason,
                "created_at": str(h.created_at) if h.created_at else None,
            }
            for h in sorted(booking.status_history or [], key=lambda x: x.created_at or datetime.min)
        ],
    }


@router.get("/commissions")
async def list_commissions(
    page: int = 1,
    limit: int = 20,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(CommissionTransaction)
        .order_by(CommissionTransaction.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
    )
    txns = result.scalars().all()
    total_commission = (await db.execute(
        select(func.sum(CommissionTransaction.commission_amount))
    )).scalar() or 0

    return {
        "items": [
            {
                "id": str(t.id),
                "booking_id": str(t.booking_id),
                "gross_amount": float(t.gross_amount),
                "commission_rate": float(t.commission_rate),
                "commission_amount": float(t.commission_amount),
                "vendor_amount": float(t.vendor_amount),
                "created_at": str(t.created_at),
            }
            for t in txns
        ],
        "total_commission": float(total_commission),
        "page": page,
    }


@router.get("/settings")
async def get_settings(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(PlatformSetting))
    settings_list = result.scalars().all()
    return {s.key: s.value for s in settings_list}


@router.put("/settings/{key}")
async def update_setting(
    key: str,
    value: str,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(PlatformSetting).where(PlatformSetting.key == key))
    setting = result.scalar_one_or_none()
    if not setting:
        setting = PlatformSetting(id=uuid.uuid4(), key=key, value=value)
        db.add(setting)
    else:
        setting.value = value
    await db.commit()
    return {"key": key, "value": value}

