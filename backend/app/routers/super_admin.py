"""
DJ WALE - Super Admin Management Router
Exclusively accessible to SUPER_ADMIN (Platform Owner).
Provides full platform analytics, complete user directories (DJ Owners, Customers, Admins),
granular administrator appointment and permissions control, and immutable audit log inspection.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, and_, desc
from sqlalchemy.orm import selectinload
from pydantic import BaseModel, Field, EmailStr
from datetime import datetime
from typing import Optional, List, Dict, Any
import uuid

from app.database import get_db
from app.models.user import User, UserRole
from app.models.vendor import (
    VendorProfile, VendorStatus, VendorEquipment, VendorPackage,
    VendorPortfolio, VendorServiceArea, EquipmentCategory, VendorDocument
)
from app.models.booking import Booking, BookingStatus, BookingEquipment
from app.models.payment import CommissionTransaction, Payment
from app.models.chat import AuditLog
from app.models.review import Review, Favorite
from app.middleware.auth import get_current_super_admin, get_current_user
from app.utils.security import hash_password

router = APIRouter(prefix="/api/super-admin", tags=["Super Admin"])


# ── Schemas ───────────────────────────────────────────────────────────────────

class PromoteAdminSchema(BaseModel):
    user_id: str
    permissions: Optional[Dict[str, bool]] = None


class InviteAdminSchema(BaseModel):
    phone: str = Field(..., pattern=r"^\+?[1-9]\d{9,14}$")
    full_name: str = Field(..., min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    password: str = Field(..., min_length=8)
    permissions: Optional[Dict[str, bool]] = None


class UpdateAdminPermissionsSchema(BaseModel):
    permissions: Dict[str, bool]


class StatusActionSchema(BaseModel):
    action: str  # e.g., 'approve', 'reject', 'suspend', 'reactivate', 'revoke'
    reason: Optional[str] = "Administrative action by Super Admin"


DEFAULT_ADMIN_PERMISSIONS = {
    # DJ Owner Management
    "dj_owners_view": True,
    "dj_owners_view_details": True,
    "dj_owners_approve": True,
    "dj_owners_reject": True,
    "dj_owners_edit": False,
    "dj_owners_suspend": False,
    "dj_owners_reactivate": False,
    # Customer Management
    "customers_view": True,
    "customers_view_details": True,
    "customers_manage": False,
    "customers_suspend": False,
    # Booking Management
    "bookings_view": True,
    "bookings_view_details": True,
    "bookings_manage_status": False,
    # Financials & Reports
    "financials_view_reports": False,
    "financials_view_commissions": False,
    "financials_view_analytics": False,
    # Content & Platform
    "content_manage_reviews": False,
    "content_manage_equipment_categories": False,
    "content_manage_platform_content": False,
}


# ── Platform Stats ─────────────────────────────────────────────────────────────

@router.get("/stats")
async def super_admin_stats(
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Platform-wide operational analytics for the Platform Owner."""
    total_customers = (await db.execute(
        select(func.count(User.id)).where(User.role == UserRole.customer)
    )).scalar() or 0

    total_vendors = (await db.execute(
        select(func.count(VendorProfile.id))
    )).scalar() or 0

    pending_approvals = (await db.execute(
        select(func.count(VendorProfile.id)).where(VendorProfile.status == VendorStatus.pending)
    )).scalar() or 0

    approved_vendors = (await db.execute(
        select(func.count(VendorProfile.id)).where(VendorProfile.status == VendorStatus.approved)
    )).scalar() or 0

    total_regular_admins = (await db.execute(
        select(func.count(User.id)).where(User.role == UserRole.admin)
    )).scalar() or 0

    total_super_admins = (await db.execute(
        select(func.count(User.id)).where(User.role == UserRole.super_admin)
    )).scalar() or 0

    total_bookings = (await db.execute(
        select(func.count(Booking.id))
    )).scalar() or 0

    confirmed_bookings = (await db.execute(
        select(func.count(Booking.id)).where(Booking.status == BookingStatus.confirmed)
    )).scalar() or 0

    total_commission = (await db.execute(
        select(func.sum(CommissionTransaction.commission_amount))
    )).scalar() or 0.0

    total_gmv = (await db.execute(
        select(func.sum(Booking.total_amount)).where(Booking.status == BookingStatus.confirmed)
    )).scalar() or 0.0

    recent_logs_res = await db.execute(
        select(AuditLog).order_by(AuditLog.created_at.desc()).limit(10)
    )
    recent_logs = recent_logs_res.scalars().all()

    return {
        "total_customers": total_customers,
        "total_vendors": total_vendors,
        "pending_approvals": pending_approvals,
        "approved_vendors": approved_vendors,
        "total_regular_admins": total_regular_admins,
        "total_super_admins": total_super_admins,
        "total_administrators": total_regular_admins + total_super_admins,
        "total_bookings": total_bookings,
        "confirmed_bookings": confirmed_bookings,
        "total_commission_revenue": float(total_commission),
        "total_gross_volume": float(total_gmv),
        "recent_activities": [
            {
                "id": str(log.id),
                "action": log.action,
                "resource_type": log.resource_type,
                "resource_id": log.resource_id,
                "details": log.details,
                "ip_address": log.ip_address,
                "created_at": log.created_at.isoformat() if log.created_at else None,
            }
            for log in recent_logs
        ],
    }


# ── PART 1: COMPLETE DJ OWNER DIRECTORY & PROFILE ─────────────────────────────

@router.get("/dj-owners")
async def list_dj_owners_directory(
    q: Optional[str] = Query(None, description="Search by name, email, phone, business name or ID"),
    search: Optional[str] = Query(None, description="Alternative search parameter"),
    city: Optional[str] = None,
    state: Optional[str] = None,
    status: Optional[str] = None,  # vendor approval status: pending, approved, rejected, suspended
    approval_status: Optional[str] = None,
    is_active: Optional[bool] = None,
    account_status: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(15, ge=1, le=100),
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Complete directory of all registered DJ Owners / Equipment Vendors."""
    query = select(VendorProfile).options(selectinload(VendorProfile.user))

    # Normalize parameters
    search_term = q or search
    status_filter = status or approval_status
    if status_filter and status_filter.lower() == "all":
        status_filter = None

    active_filter = is_active
    if account_status and account_status.lower() != "all":
        if "active" in account_status.lower():
            active_filter = True
        elif "suspend" in account_status.lower():
            active_filter = False

    # Filters
    joined_user = False
    if search_term and search_term.strip():
        term = f"%{search_term.strip()}%"
        query = query.join(User, VendorProfile.user_id == User.id)
        joined_user = True
        query = query.where(
            or_(
                VendorProfile.business_name.ilike(term),
                VendorProfile.owner_name.ilike(term),
                VendorProfile.city.ilike(term),
                User.phone.ilike(term),
                User.email.ilike(term),
            )
        )
    if city and city.strip():
        query = query.where(VendorProfile.city.ilike(f"%{city.strip()}%"))
    if state and state.strip():
        query = query.where(VendorProfile.state.ilike(f"%{state.strip()}%"))
    if status_filter and status_filter.strip():
        query = query.where(VendorProfile.status == status_filter.strip())
    if active_filter is not None:
        if not joined_user:
            query = query.join(User, VendorProfile.user_id == User.id)
            joined_user = True
        query = query.where(User.is_active == active_filter)

    # Count
    count_sub = query.subquery()
    total = (await db.execute(select(func.count()).select_from(count_sub))).scalar() or 0

    # Paginate
    query = query.order_by(VendorProfile.created_at.desc()).offset((page - 1) * limit).limit(limit)
    res = await db.execute(query)
    vendors = res.scalars().all()

    import math
    pages = math.ceil(total / limit) if limit > 0 else 1

    return {
        "items": [
            {
                "id": str(v.id),
                "user_id": str(v.user_id),
                "full_name": v.owner_name or (v.user.full_name if v.user else ""),
                "owner_name": v.owner_name or (v.user.full_name if v.user else ""),
                "user_name": v.user.full_name if v.user else "",
                "business_name": v.business_name,
                "phone": v.user.phone if v.user else "",
                "phone_number": v.user.phone if v.user else "",
                "user_phone": v.user.phone if v.user else "",
                "email": v.user.email if v.user else "",
                "user_email": v.user.email if v.user else "",
                "city": v.city or "",
                "state": v.state or "",
                "pin_code": v.pin_code or "",
                "status": v.status.value if hasattr(v.status, 'value') else str(v.status),
                "approval_status": v.status.value if hasattr(v.status, 'value') else str(v.status),
                "account_status": "Active" if (v.user and v.user.is_active) else "Suspended",
                "user_is_active": v.user.is_active if v.user else False,
                "is_verified": v.is_verified,
                "average_rating": float(v.average_rating or 0.0),
                "total_bookings": v.total_bookings or 0,
                "starting_price": float(v.starting_price) if v.starting_price else None,
                "created_at": v.created_at.isoformat() if v.created_at else None,
            }
            for v in vendors
        ],
        "total": total,
        "page": page,
        "pages": pages,
        "limit": limit,
    }


@router.get("/dj-owners/{vendor_id}")
async def get_complete_dj_owner_profile(
    vendor_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Complete comprehensive profile for a DJ Owner with strict role-based access control.
    - Super Admin: full access
    - Admin: requires dj_owners_view or dj_owners_view_details permission
    - DJ Owner: can only view own registration profile (prevent IDOR)
    - Customer / others: 403 Forbidden
    """
    # 1. Role-based authorization pre-check
    if current_user.role == UserRole.super_admin:
        pass  # full platform owner access
    elif current_user.role == UserRole.admin:
        admin_perms = current_user.permissions or {}
        if not (admin_perms.get("dj_owners_view", True) or admin_perms.get("dj_owners_view_details", True)):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access Denied: Your admin account does not have permission to view DJ Owner profiles."
            )
    elif current_user.role == UserRole.vendor:
        pass  # will verify ownership against vendor record below to prevent IDOR
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access Denied: Only administrators or the owning DJ can access this profile."
        )

    # 2. Robust UUID parsing
    try:
        v_uuid = uuid.UUID(vendor_id)
    except (ValueError, AttributeError):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="DJ Owner profile not found (invalid ID format)")

    query = (
        select(VendorProfile)
        .options(
            selectinload(VendorProfile.user),
            selectinload(VendorProfile.equipment),
            selectinload(VendorProfile.packages),
            selectinload(VendorProfile.portfolio),
            selectinload(VendorProfile.service_areas),
            selectinload(VendorProfile.reviews).selectinload(Review.customer),
            selectinload(VendorProfile.bookings).selectinload(Booking.customer),
            selectinload(VendorProfile.documents),
        )
        .where(or_(VendorProfile.id == v_uuid, VendorProfile.user_id == v_uuid))
    )
    result = await db.execute(query)
    v = result.scalar_one_or_none()

    if not v:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="DJ Owner profile not found")

    # 3. DJ Owner IDOR verification
    if current_user.role == UserRole.vendor and current_user.id != v.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access Denied: You are not authorized to view another DJ Owner's private registration profile."
        )

    # 4. Fetch audit logs for this vendor user
    audit_res = await db.execute(
        select(AuditLog)
        .where(
            or_(
                AuditLog.resource_id == str(v.id),
                AuditLog.resource_id == str(v.user_id),
                AuditLog.user_id == v.user_id,
            )
        )
        .order_by(AuditLog.created_at.desc())
        .limit(20)
    )
    audit_logs = audit_res.scalars().all()

    # 5. Format Bookings & Customer info (strictly excluding platform commission, financials, or settlements)
    import urllib.parse
    bookings_all = v.bookings or []
    booking_history = []
    for b in bookings_all:
        maps_url = ""
        if b.latitude and b.longitude:
            maps_url = f"https://www.google.com/maps?q={b.latitude},{b.longitude}"
        elif b.event_address or b.event_city:
            addr_str = f"{b.event_address or ''}, {b.event_city or ''} {b.event_state or ''} {b.event_pin_code or ''}".strip(" ,")
            maps_url = f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote(addr_str)}"

        booking_history.append({
            "id": str(b.id),
            "booking_number": b.booking_number,
            "customer_name": b.customer.full_name if b.customer else "Customer",
            "customer_phone": b.customer.phone if b.customer else "Not provided",
            "customer_email": b.customer.email if b.customer else "Not provided",
            "event_type": b.event_type,
            "event_date": str(b.event_date),
            "start_time": str(b.start_time) if b.start_time else "",
            "end_time": str(b.end_time) if b.end_time else "",
            "venue_name": b.venue_name or "Event Venue",
            "venue_address": f"{b.event_address or ''}, {b.event_city or ''}, {b.event_state or ''} {b.event_pin_code or ''}".strip(" ,") or "Not provided",
            "google_maps_url": maps_url,
            "num_guests": b.num_guests or 0,
            "special_instructions": b.special_instructions or "None",
            "customer_requirements": b.customer_requirements or "None",
            "status": b.status.value if hasattr(b.status, 'value') else str(b.status),
            "total_amount": float(b.total_amount) if b.total_amount else 0.0,
            "created_at": b.created_at.isoformat() if b.created_at else None,
        })

    booking_stats = {
        "total": len(bookings_all),
        "total_bookings": len(bookings_all),
        "pending": sum(1 for b in bookings_all if str(b.status).lower() == "pending"),
        "pending_bookings": sum(1 for b in bookings_all if str(b.status).lower() == "pending"),
        "accepted": sum(1 for b in bookings_all if str(b.status).lower() in ("accepted", "confirmed")),
        "accepted_bookings": sum(1 for b in bookings_all if str(b.status).lower() == "accepted"),
        "confirmed_bookings": sum(1 for b in bookings_all if str(b.status).lower() == "confirmed"),
        "completed": sum(1 for b in bookings_all if str(b.status).lower() == "completed"),
        "completed_bookings": sum(1 for b in bookings_all if str(b.status).lower() == "completed"),
        "cancelled": sum(1 for b in bookings_all if str(b.status).lower() in ("cancelled", "rejected")),
        "cancelled_bookings": sum(1 for b in bookings_all if str(b.status).lower() in ("cancelled", "rejected")),
        "history": booking_history,
    }

    # 6. Personal Information
    personal_data = {
        "full_name": v.owner_name or (v.user.full_name if v.user else "Not provided"),
        "phone": v.user.phone if v.user else "Not provided",
        "phone_number": v.user.phone if v.user else "Not provided",
        "email": v.user.email if v.user else "Not provided",
        "avatar_url": v.user.avatar_url if v.user else None,
        "is_active": v.user.is_active if v.user else False,
        "is_verified": v.user.is_verified if v.user else False,
        "is_phone_verified": v.user.is_phone_verified if v.user else False,
        "is_email_verified": v.user.is_email_verified if v.user else False,
        "last_login": v.user.last_login.isoformat() if (v.user and v.user.last_login) else None,
        "created_at": v.user.created_at.isoformat() if (v.user and v.user.created_at) else None,
        "account_created_at": v.user.created_at.isoformat() if (v.user and v.user.created_at) else None,
        "account_status": "Active" if (v.user and v.user.is_active) else "Suspended",
        "suspension_reason": v.user.suspension_reason if v.user else None,
        "suspended_at": v.user.suspended_at.isoformat() if (v.user and v.user.suspended_at) else None,
        "address": v.address or "Not provided",
        "city": v.city or "Not provided",
        "state": v.state or "Not provided",
        "pin_code": v.pin_code or "Not provided",
    }

    # 7. Business Information
    business_data = {
        "business_name": v.business_name,
        "owner_name": v.owner_name or (v.user.full_name if v.user else "Not provided"),
        "slug": v.slug,
        "description": v.description or "No business description provided yet.",
        "experience_years": v.experience_years or 0,
        "starting_price": float(v.starting_price) if v.starting_price else 0.0,
        "address": v.address or "Not provided",
        "business_address": v.address or "Not provided",
        "city": v.city or "Not provided",
        "state": v.state or "Not provided",
        "pin_code": v.pin_code or "Not provided",
        "business_phone": v.user.phone if v.user else "",
        "business_email": v.user.email if v.user else "",
        "profile_image_url": v.profile_image_url,
        "cover_image_url": v.cover_image_url,
        "languages": v.languages or [],
        "event_types": v.event_types or [],
        "instant_booking_enabled": v.instant_booking_enabled,
        "whatsapp_visible": v.whatsapp_visible,
        "phone_visible": v.phone_visible,
        "service_areas": [
            {
                "id": str(sa.id),
                "city": sa.city,
                "state": sa.state,
                "locality": sa.locality,
                "radius_km": sa.radius_km,
            }
            for sa in (v.service_areas or [])
        ],
        "service_locations": [
            {
                "city": sa.city,
                "state": sa.state,
                "radius_km": sa.radius_km,
            }
            for sa in (v.service_areas or [])
        ],
        "packages": [
            {
                "id": str(p.id),
                "name": p.name,
                "description": p.description,
                "price": float(p.price),
                "duration_hours": p.duration_hours,
                "event_types": p.event_types or [],
                "includes_equipment": p.includes_equipment or [],
            }
            for p in (v.packages or [])
        ],
    }

    # 8. Equipment Inventory
    equipment_data = [
        {
            "id": str(e.id),
            "name": e.name,
            "brand": e.brand or "Standard Professional",
            "model": e.model or "",
            "quantity": e.quantity or 1,
            "rental_price": float(e.rental_price) if e.rental_price else 0.0,
            "specifications": e.specifications or {},
            "image_urls": e.image_urls or [],
            "is_available": e.is_available,
            "is_included": e.is_included,
        }
        for e in (v.equipment or [])
    ]

    # 9. Portfolio
    portfolio_data = [
        {
            "id": str(pf.id),
            "title": pf.title or "Event Showcase",
            "description": pf.description or "",
            "caption": pf.description or pf.title or "",
            "media_type": pf.media_type.value if hasattr(pf.media_type, 'value') else str(pf.media_type),
            "media_url": pf.url,
            "url": pf.url,
            "thumbnail_url": pf.thumbnail_url or pf.url,
            "event_type": pf.event_type or "Event",
            "event_date": str(pf.event_date) if pf.event_date else None,
        }
        for pf in (v.portfolio or [])
    ]

    # 10. Reviews & Ratings
    reviews_data = {
        "average_rating": float(v.average_rating or 0.0),
        "total_reviews": v.total_reviews or len(v.reviews or []),
        "items": [
            {
                "id": str(r.id),
                "customer_name": r.customer.full_name if r.customer else "Customer",
                "rating": r.rating,
                "comment": r.comment or "",
                "vendor_reply": r.vendor_reply or "",
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in (v.reviews or [])
        ],
    }

    # 11. Verification and Administration
    moderation_data = {
        "status": v.status.value if hasattr(v.status, 'value') else str(v.status),
        "approval_status": v.status.value if hasattr(v.status, 'value') else str(v.status),
        "is_verified": v.is_verified,
        "approved_at": v.approved_at.isoformat() if v.approved_at else None,
        "rejection_reason": v.rejection_reason or "",
        "admin_remarks": v.rejection_reason or "",
        "documents": [
            {
                "id": str(doc.id),
                "type": doc.document_type,
                "url": doc.document_url,
                "is_verified": doc.is_verified,
                "verified_at": doc.verified_at.isoformat() if doc.verified_at else None,
            }
            for doc in (v.documents or [])
        ],
        "audit_trail": [
            {
                "action": log.action,
                "details": log.details,
                "ip_address": log.ip_address,
                "created_at": log.created_at.isoformat() if log.created_at else None,
            }
            for log in audit_logs
        ],
    }

    return {
        "id": str(v.id),
        "user_id": str(v.user_id),
        "personal": personal_data,
        "personal_info": personal_data,
        "business": business_data,
        "business_info": business_data,
        "equipment": equipment_data,
        "equipment_inventory": equipment_data,
        "portfolio": portfolio_data,
        "bookings": booking_stats,
        "booking_stats": booking_stats,
        "booking_history": booking_history,
        "reviews": reviews_data,
        "moderation": moderation_data,
        "moderation_info": moderation_data,
    }


@router.post("/dj-owners/{vendor_id}/status")
async def update_dj_owner_status(
    vendor_id: str,
    data: StatusActionSchema,
    request: Request,
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Approve, reject, suspend, or reactivate a DJ Owner."""
    res = await db.execute(select(VendorProfile).where(VendorProfile.id == vendor_id))
    v = res.scalar_one_or_none()
    if not v:
        raise HTTPException(status_code=404, detail="DJ Owner not found")

    u_res = await db.execute(select(User).where(User.id == v.user_id))
    u = u_res.scalar_one_or_none()

    action = data.action.lower().strip()
    prev_status = str(v.status)

    if action == "approve":
        v.status = VendorStatus.approved
        v.is_verified = True
        v.approved_at = datetime.utcnow()
        if u:
            u.is_active = True
        msg = f"DJ Owner '{v.business_name}' approved successfully."
    elif action == "reject":
        v.status = VendorStatus.rejected
        v.rejection_reason = data.reason
        msg = f"DJ Owner '{v.business_name}' application rejected."
    elif action == "suspend":
        v.status = VendorStatus.suspended
        if u:
            u.is_active = False
            u.suspension_reason = data.reason
            u.suspended_at = datetime.utcnow()
            u.suspended_by = current_user.id
        msg = f"DJ Owner '{v.business_name}' and user account suspended."
    elif action == "reactivate":
        v.status = VendorStatus.approved
        if u:
            u.is_active = True
            u.suspension_reason = None
        msg = f"DJ Owner '{v.business_name}' reactivated successfully."
    else:
        raise HTTPException(status_code=400, detail="Invalid action. Use approve, reject, suspend, or reactivate.")

    log = AuditLog(
        id=uuid.uuid4(),
        user_id=current_user.id,
        action=f"DJ_OWNER_{action.upper()}",
        resource_type="vendor",
        resource_id=str(v.id),
        ip_address=request.client.host if request.client else None,
        details=f"Super Admin {current_user.phone} changed status of '{v.business_name}' from '{prev_status}' to '{v.status}'. Reason: {data.reason}",
    )
    db.add(log)
    await db.commit()

    return {"message": msg, "new_status": str(v.status)}


# ── PART 1: COMPLETE CUSTOMER DIRECTORY & PROFILE ─────────────────────────────

@router.get("/customers")
async def list_customers_directory(
    q: Optional[str] = Query(None, description="Search by name, phone, email, or user ID"),
    search: Optional[str] = Query(None, description="Alternative search parameter"),
    is_active: Optional[bool] = None,
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(15, ge=1, le=100),
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Complete directory of all registered Customers."""
    query = select(User).where(User.role == UserRole.customer)

    search_term = q or search
    active_filter = is_active
    if status and status.lower() != "all":
        if "active" in status.lower():
            active_filter = True
        elif "suspend" in status.lower():
            active_filter = False

    if search_term and search_term.strip():
        term = f"%{search_term.strip()}%"
        query = query.where(
            or_(
                User.full_name.ilike(term),
                User.phone.ilike(term),
                User.email.ilike(term),
            )
        )
    if active_filter is not None:
        query = query.where(User.is_active == active_filter)

    count_sub = query.subquery()
    total = (await db.execute(select(func.count()).select_from(count_sub))).scalar() or 0

    import math
    pages = math.ceil(total / limit) if limit > 0 else 1

    query = query.order_by(User.created_at.desc()).offset((page - 1) * limit).limit(limit)
    res = await db.execute(query)
    customers = res.scalars().all()

    return {
        "items": [
            {
                "id": str(u.id),
                "full_name": u.full_name,
                "phone": u.phone,
                "email": u.email or "Not provided",
                "is_active": u.is_active,
                "is_phone_verified": u.is_phone_verified,
                "is_email_verified": u.is_email_verified,
                "last_login": u.last_login.isoformat() if u.last_login else None,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in customers
        ],
        "total": total,
        "page": page,
        "pages": pages,
        "limit": limit,
    }


@router.get("/customers/{customer_id}")
async def get_complete_customer_profile(
    customer_id: str,
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Complete Customer profile: personal info, booking history, favorites, reviews."""
    query = (
        select(User)
        .options(
            selectinload(User.customer_bookings).selectinload(Booking.vendor),
            selectinload(User.favorites).selectinload(Favorite.vendor),
            selectinload(User.reviews).selectinload(Review.vendor),
        )
        .where(User.id == customer_id)
    )
    res = await db.execute(query)
    u = res.scalar_one_or_none()

    if not u:
        raise HTTPException(status_code=404, detail="Customer not found")

    bookings_all = u.customer_bookings or []

    return {
        "id": str(u.id),
        "personal_info": {
            "full_name": u.full_name,
            "phone": u.phone,
            "email": u.email or "Not provided",
            "is_active": u.is_active,
            "is_phone_verified": u.is_phone_verified,
            "is_email_verified": u.is_email_verified,
            "created_at": u.created_at.isoformat() if u.created_at else None,
            "last_login": u.last_login.isoformat() if u.last_login else None,
            "suspension_reason": u.suspension_reason,
        },
        "booking_activity": {
            "total_bookings": len(bookings_all),
            "upcoming": [
                {
                    "id": str(b.id),
                    "booking_number": b.booking_number,
                    "vendor_name": b.vendor.business_name if b.vendor else "DJ Vendor",
                    "event_type": b.event_type,
                    "event_date": str(b.event_date),
                    "event_city": b.event_city,
                    "total_amount": float(b.total_amount),
                    "status": b.status.value if hasattr(b.status, 'value') else str(b.status),
                }
                for b in bookings_all if str(b.status).lower() in ("pending", "accepted", "confirmed")
            ],
            "completed": [
                {
                    "id": str(b.id),
                    "booking_number": b.booking_number,
                    "vendor_name": b.vendor.business_name if b.vendor else "DJ Vendor",
                    "event_type": b.event_type,
                    "event_date": str(b.event_date),
                    "total_amount": float(b.total_amount),
                }
                for b in bookings_all if str(b.status).lower() == "completed"
            ],
            "cancelled": [
                {
                    "id": str(b.id),
                    "booking_number": b.booking_number,
                    "event_type": b.event_type,
                    "event_date": str(b.event_date),
                    "reason": b.cancellation_reason or "Cancelled",
                }
                for b in bookings_all if str(b.status).lower() in ("cancelled", "rejected")
            ],
        },
        "favorites": [
            {
                "id": str(f.id),
                "vendor_id": str(f.vendor_id),
                "business_name": f.vendor.business_name if f.vendor else "",
                "city": f.vendor.city if f.vendor else "",
            }
            for f in (u.favorites or [])
        ],
        "reviews": [
            {
                "id": str(r.id),
                "vendor_name": r.vendor.business_name if r.vendor else "",
                "rating": r.rating,
                "comment": r.comment or "",
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in (u.reviews or [])
        ],
    }


@router.post("/customers/{customer_id}/status")
async def update_customer_status(
    customer_id: str,
    data: StatusActionSchema,
    request: Request,
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Suspend or reactivate a Customer account."""
    res = await db.execute(select(User).where(User.id == customer_id))
    u = res.scalar_one_or_none()
    if not u:
        raise HTTPException(status_code=404, detail="Customer not found")

    action = data.action.lower().strip()
    if action == "suspend":
        u.is_active = False
        u.suspension_reason = data.reason
        u.suspended_at = datetime.utcnow()
        u.suspended_by = current_user.id
        msg = f"Customer {u.full_name} ({u.phone}) suspended."
    elif action == "reactivate":
        u.is_active = True
        u.suspension_reason = None
        msg = f"Customer {u.full_name} ({u.phone}) reactivated."
    else:
        raise HTTPException(status_code=400, detail="Invalid action. Use 'suspend' or 'reactivate'.")

    log = AuditLog(
        id=uuid.uuid4(),
        user_id=current_user.id,
        action=f"CUSTOMER_{action.upper()}",
        resource_type="user",
        resource_id=str(u.id),
        ip_address=request.client.host if request.client else None,
        details=f"Super Admin {current_user.phone} performed {action} on customer {u.phone}. Reason: {data.reason}",
    )
    db.add(log)
    await db.commit()

    return {"message": msg, "is_active": u.is_active}


# ── PART 2: ADMIN DIRECTORY, APPOINTMENT & PERMISSION CONTROL ─────────────────

@router.get("/admins")
async def list_administrators(
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """List all administrators (both regular ADMIN and SUPER_ADMIN)."""
    result = await db.execute(
        select(User)
        .where(User.role.in_([UserRole.admin, UserRole.super_admin]))
        .order_by(User.created_at.desc())
    )
    admins = result.scalars().all()

    return {
        "items": [
            {
                "id": str(u.id),
                "full_name": u.full_name,
                "phone": u.phone,
                "email": u.email,
                "role": u.role.value if hasattr(u.role, 'value') else str(u.role),
                "is_active": u.is_active,
                "is_verified": u.is_verified,
                "is_totp_enabled": bool(u.is_totp_enabled),
                "permissions": u.permissions or DEFAULT_ADMIN_PERMISSIONS,
                "appointed_at": u.appointed_at.isoformat() if u.appointed_at else None,
                "last_login": u.last_login.isoformat() if u.last_login else None,
                "created_at": u.created_at.isoformat() if u.created_at else None,
                "is_current_user": str(u.id) == str(current_user.id),
            }
            for u in admins
        ]
    }


@router.get("/admins/{admin_id}")
async def get_admin_detail(
    admin_id: str,
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Detailed profile of an Administrator including granular permissions and activity history."""
    res = await db.execute(select(User).where(User.id == admin_id))
    admin = res.scalar_one_or_none()

    if not admin:
        raise HTTPException(status_code=404, detail="Administrator not found")

    if admin.role not in (UserRole.admin, UserRole.super_admin):
        raise HTTPException(status_code=400, detail="Target user is not an administrator")

    # Fetch actions performed by this admin
    activity_res = await db.execute(
        select(AuditLog)
        .where(AuditLog.user_id == admin.id)
        .order_by(AuditLog.created_at.desc())
        .limit(30)
    )
    activity_logs = activity_res.scalars().all()

    # Fetch audit logs targeting this admin (e.g. promotions, permission changes)
    target_res = await db.execute(
        select(AuditLog)
        .where(AuditLog.resource_id == str(admin.id))
        .order_by(AuditLog.created_at.desc())
        .limit(20)
    )
    governance_logs = target_res.scalars().all()

    return {
        "id": str(admin.id),
        "full_name": admin.full_name,
        "phone": admin.phone,
        "email": admin.email or "Not provided",
        "role": admin.role.value if hasattr(admin.role, 'value') else str(admin.role),
        "is_active": admin.is_active,
        "is_totp_enabled": bool(admin.is_totp_enabled),
        "appointed_at": admin.appointed_at.isoformat() if admin.appointed_at else None,
        "last_login": admin.last_login.isoformat() if admin.last_login else None,
        "permissions": admin.permissions or DEFAULT_ADMIN_PERMISSIONS,
        "is_current_user": str(admin.id) == str(current_user.id),
        "activity_history": [
            {
                "id": str(a.id),
                "action": a.action,
                "details": a.details,
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
            for a in activity_logs
        ],
        "governance_history": [
            {
                "id": str(g.id),
                "action": g.action,
                "details": g.details,
                "created_at": g.created_at.isoformat() if g.created_at else None,
            }
            for g in governance_logs
        ],
    }


@router.post("/admins/promote")
async def promote_user_to_admin(
    data: PromoteAdminSchema,
    request: Request,
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Promote an existing customer or DJ owner to ADMIN with custom permissions."""
    result = await db.execute(select(User).where(User.id == data.user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.role == UserRole.super_admin:
        raise HTTPException(status_code=400, detail="User is already a Super Admin.")

    if user.role == UserRole.admin:
        raise HTTPException(status_code=400, detail="User is already an Administrator.")

    previous_role = user.role.value if hasattr(user.role, 'value') else str(user.role)
    user.role = UserRole.admin
    user.is_active = True
    user.appointed_by = current_user.id
    user.appointed_at = datetime.utcnow()
    user.permissions = data.permissions or DEFAULT_ADMIN_PERMISSIONS

    audit_entry = AuditLog(
        id=uuid.uuid4(),
        user_id=current_user.id,
        action="PROMO_USER_TO_ADMIN",
        resource_type="user",
        resource_id=str(user.id),
        ip_address=request.client.host if request.client else None,
        details=(
            f"Super Admin {current_user.phone} ({current_user.full_name}) appointed "
            f"{user.phone} ({user.full_name}) as Administrator with custom permissions."
        ),
    )
    db.add(audit_entry)
    await db.commit()

    return {
        "message": f"Successfully promoted {user.full_name} ({user.phone}) to Administrator.",
        "user_id": str(user.id),
        "previous_role": previous_role,
        "new_role": "admin",
    }


@router.post("/admins/invite")
async def invite_new_admin(
    data: InviteAdminSchema,
    request: Request,
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Create and provision a brand new Administrator directly with permissions."""
    existing_phone = (await db.execute(select(User).where(User.phone == data.phone))).scalar_one_or_none()
    if existing_phone:
        raise HTTPException(status_code=400, detail="A user with this phone number already exists. Use 'Promote' instead.")

    if data.email:
        existing_email = (await db.execute(select(User).where(User.email == data.email))).scalar_one_or_none()
        if existing_email:
            raise HTTPException(status_code=400, detail="A user with this email address already exists.")

    new_admin = User(
        id=uuid.uuid4(),
        phone=data.phone,
        full_name=data.full_name,
        email=data.email,
        password_hash=hash_password(data.password),
        role=UserRole.admin,
        is_active=True,
        is_verified=True,
        is_phone_verified=True,
        appointed_by=current_user.id,
        appointed_at=datetime.utcnow(),
        permissions=data.permissions or DEFAULT_ADMIN_PERMISSIONS,
    )
    db.add(new_admin)
    await db.flush()

    audit_entry = AuditLog(
        id=uuid.uuid4(),
        user_id=current_user.id,
        action="INVITE_NEW_ADMIN",
        resource_type="user",
        resource_id=str(new_admin.id),
        ip_address=request.client.host if request.client else None,
        details=f"Super Admin {current_user.phone} provisioned new Administrator {new_admin.phone} ({new_admin.full_name}).",
    )
    db.add(audit_entry)
    await db.commit()

    return {
        "message": f"New Administrator {new_admin.full_name} successfully provisioned.",
        "admin_id": str(new_admin.id),
        "phone": new_admin.phone,
    }


@router.put("/admins/{admin_id}/permissions")
async def update_admin_permissions(
    admin_id: str,
    data: UpdateAdminPermissionsSchema,
    request: Request,
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Super Admin: update individual granular permissions for an Administrator."""
    res = await db.execute(select(User).where(User.id == admin_id))
    admin = res.scalar_one_or_none()

    if not admin:
        raise HTTPException(status_code=404, detail="Administrator not found")

    if admin.role == UserRole.super_admin:
        raise HTTPException(status_code=400, detail="Super Admin automatically retains all permissions and cannot be restricted.")

    admin.permissions = data.permissions

    audit_entry = AuditLog(
        id=uuid.uuid4(),
        user_id=current_user.id,
        action="UPDATE_ADMIN_PERMISSIONS",
        resource_type="user",
        resource_id=str(admin.id),
        ip_address=request.client.host if request.client else None,
        details=f"Super Admin {current_user.phone} updated permissions for administrator {admin.phone} ({admin.full_name}).",
    )
    db.add(audit_entry)
    await db.commit()

    return {
        "message": f"Permissions updated successfully for {admin.full_name}.",
        "permissions": admin.permissions,
    }


@router.post("/admins/{admin_id}/status")
async def update_admin_status(
    admin_id: str,
    data: StatusActionSchema,
    request: Request,
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Change Admin Account Status: active, suspend, or revoke."""
    res = await db.execute(select(User).where(User.id == admin_id))
    admin = res.scalar_one_or_none()

    if not admin:
        raise HTTPException(status_code=404, detail="Administrator not found")

    # Anti-lockout Protection: Never suspend or revoke the last Super Admin
    if admin.role == UserRole.super_admin:
        super_count = (await db.execute(
            select(func.count(User.id)).where(User.role == UserRole.super_admin, User.is_active == True)
        )).scalar() or 0
        if super_count <= 1:
            raise HTTPException(
                status_code=400,
                detail="PROTECTION DENIED: Cannot suspend or revoke the last active Super Admin on the platform."
            )

    action = data.action.lower().strip()
    if action == "suspend":
        admin.is_active = False
        admin.suspension_reason = data.reason
        admin.suspended_at = datetime.utcnow()
        admin.suspended_by = current_user.id
        msg = f"Administrator {admin.full_name} suspended."
    elif action == "active" or action == "reactivate":
        admin.is_active = True
        admin.suspension_reason = None
        msg = f"Administrator {admin.full_name} reactivated."
    elif action == "revoke":
        admin.role = UserRole.customer
        admin.permissions = {}
        msg = f"Administrator privileges revoked for {admin.full_name}. Demoted to customer."
    else:
        raise HTTPException(status_code=400, detail="Invalid action. Use 'suspend', 'active', or 'revoke'.")

    audit_entry = AuditLog(
        id=uuid.uuid4(),
        user_id=current_user.id,
        action=f"ADMIN_{action.upper()}",
        resource_type="user",
        resource_id=str(admin.id),
        ip_address=request.client.host if request.client else None,
        details=f"Super Admin {current_user.phone} set status '{action}' on admin {admin.phone}. Reason: {data.reason}",
    )
    db.add(audit_entry)
    await db.commit()

    return {"message": msg, "role": str(admin.role), "is_active": admin.is_active}


# ── Search Users to Promote ───────────────────────────────────────────────────

@router.get("/users/search")
async def search_users_to_promote(
    q: str = Query(..., min_length=2, description="Search query by phone, name, or email"),
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Search registered users by phone, name, or email to promote to admin."""
    term = f"%{q.strip()}%"
    result = await db.execute(
        select(User)
        .where(
            or_(
                User.phone.ilike(term),
                User.full_name.ilike(term),
                User.email.ilike(term),
            )
        )
        .order_by(User.created_at.desc())
        .limit(10)
    )
    users = result.scalars().all()

    return {
        "items": [
            {
                "id": str(u.id),
                "full_name": u.full_name,
                "phone": u.phone,
                "email": u.email,
                "role": u.role.value if hasattr(u.role, 'value') else str(u.role),
                "is_active": u.is_active,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in users
        ]
    }


# ── Audit Logs ────────────────────────────────────────────────────────────────

@router.get("/audit-logs")
async def get_audit_logs(
    page: int = Query(1, ge=1),
    limit: int = Query(25, ge=1, le=100),
    current_user: User = Depends(get_current_super_admin),
    db: AsyncSession = Depends(get_db),
):
    """Retrieve immutable platform audit logs."""
    total = (await db.execute(select(func.count(AuditLog.id)))).scalar() or 0

    result = await db.execute(
        select(AuditLog)
        .order_by(AuditLog.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
    )
    logs = result.scalars().all()

    return {
        "items": [
            {
                "id": str(l.id),
                "action": l.action,
                "resource_type": l.resource_type,
                "resource_id": l.resource_id,
                "details": l.details,
                "ip_address": l.ip_address,
                "created_at": l.created_at.isoformat() if l.created_at else None,
            }
            for l in logs
        ],
        "total": total,
        "page": page,
        "limit": limit,
    }
