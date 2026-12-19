from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, and_, func, cast, Float
from sqlalchemy.orm import selectinload
from typing import Optional, List
import math

from app.database import get_db
from app.models.vendor import VendorProfile, VendorServiceArea, VendorStatus
from app.models.user import User
from app.schemas.vendor import VendorCardSchema, VendorDetailSchema

router = APIRouter(prefix="/api/djs", tags=["DJ Discovery"])


def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in km between two coordinates."""
    R = 6371
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


@router.get("/featured", summary="Get the featured DJ for the homepage")
async def get_featured_dj(db: AsyncSession = Depends(get_db)):
    from app.models.payment import PlatformSetting
    import uuid

    # 1. Check Super Admin manual override
    setting_res = await db.execute(select(PlatformSetting).where(PlatformSetting.key == "featured_vendor_id"))
    setting = setting_res.scalar_one_or_none()

    selected_vendor = None
    is_manual = False

    if setting and setting.value:
        try:
            v_uuid = uuid.UUID(setting.value.strip())
            override_res = await db.execute(
                select(VendorProfile)
                .options(selectinload(VendorProfile.portfolio))
                .where(and_(VendorProfile.id == v_uuid, VendorProfile.status == VendorStatus.approved))
            )
            selected_vendor = override_res.scalar_one_or_none()
            if selected_vendor:
                is_manual = True
        except ValueError:
            pass

    # 2. Automatic selection if no override
    if not selected_vendor:
        auto_res = await db.execute(
            select(VendorProfile)
            .options(selectinload(VendorProfile.portfolio))
            .where(VendorProfile.status == VendorStatus.approved)
        )
        vendors = auto_res.scalars().all()
        if vendors:
            def rank_score(v: VendorProfile):
                bookings = v.total_bookings or 0
                rating = v.average_rating or 0.0
                reviews = v.total_reviews or 0
                verified_bonus = 10.0 if v.is_verified else 0.0
                return (bookings * 2.0) + (rating * math.log(1 + reviews)) + verified_bonus

            selected_vendor = max(vendors, key=rank_score)

    if not selected_vendor:
        return {"has_featured": False, "dj": None}

    showreel_url = None
    if selected_vendor.portfolio:
        for item in selected_vendor.portfolio:
            if getattr(item, 'media_type', None) == 'video' or 'showreel' in (item.title or '').lower():
                showreel_url = item.url
                break
        if not showreel_url and selected_vendor.portfolio:
            showreel_url = selected_vendor.portfolio[0].url

    specialties = selected_vendor.event_types or ["Wedding", "Sangeet", "Corporate"]

    return {
        "has_featured": True,
        "is_manual_override": is_manual,
        "dj": {
            "id": str(selected_vendor.id),
            "business_name": selected_vendor.business_name,
            "owner_name": selected_vendor.owner_name,
            "slug": selected_vendor.slug,
            "city": selected_vendor.city,
            "state": selected_vendor.state,
            "profile_image_url": selected_vendor.profile_image_url,
            "cover_image_url": selected_vendor.cover_image_url,
            "average_rating": selected_vendor.average_rating or 4.9,
            "total_reviews": selected_vendor.total_reviews or 0,
            "total_bookings": selected_vendor.total_bookings or 0,
            "is_verified": selected_vendor.is_verified,
            "specialties": specialties[:3] if len(specialties) >= 3 else specialties,
            "starting_price": float(selected_vendor.starting_price) if selected_vendor.starting_price else None,
            "showreel_url": showreel_url,
        }
    }


@router.get("", summary="List all approved DJs with filters")
async def list_djs(
    city: Optional[str] = None,
    state: Optional[str] = None,
    pin_code: Optional[str] = None,
    event_type: Optional[str] = None,
    price_min: Optional[float] = None,
    price_max: Optional[float] = None,
    min_rating: Optional[float] = None,
    verified: Optional[bool] = None,
    instant_booking: Optional[bool] = None,
    sort: str = Query("recommended"),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    query = (
        select(VendorProfile)
        .options(selectinload(VendorProfile.service_areas))
        .where(VendorProfile.status == VendorStatus.approved)
    )

    if city:
        query = query.where(
            or_(
                VendorProfile.city.ilike(f"%{city}%"),
                VendorProfile.id.in_(
                    select(VendorServiceArea.vendor_id).where(
                        VendorServiceArea.city.ilike(f"%{city}%")
                    )
                )
            )
        )
    if state:
        query = query.where(VendorProfile.state.ilike(f"%{state}%"))
    if pin_code:
        query = query.where(
            or_(
                VendorProfile.pin_code == pin_code,
                VendorProfile.id.in_(
                    select(VendorServiceArea.vendor_id).where(
                        VendorServiceArea.pin_code == pin_code
                    )
                )
            )
        )
    if event_type:
        query = query.where(VendorProfile.event_types.contains([event_type]))
    if price_min is not None:
        query = query.where(VendorProfile.starting_price >= price_min)
    if price_max is not None:
        query = query.where(VendorProfile.starting_price <= price_max)
    if min_rating is not None:
        query = query.where(VendorProfile.average_rating >= min_rating)
    if verified is not None:
        query = query.where(VendorProfile.is_verified == verified)
    if instant_booking is not None:
        query = query.where(VendorProfile.instant_booking_enabled == instant_booking)

    # Sorting
    if sort == "price_asc":
        query = query.order_by(VendorProfile.starting_price.asc().nullslast())
    elif sort == "price_desc":
        query = query.order_by(VendorProfile.starting_price.desc().nullslast())
    elif sort == "rating":
        query = query.order_by(VendorProfile.average_rating.desc())
    elif sort == "popular":
        query = query.order_by(VendorProfile.total_bookings.desc())
    else:
        query = query.order_by(VendorProfile.is_verified.desc(), VendorProfile.average_rating.desc())

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Pagination
    query = query.offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    vendors = result.scalars().all()

    return {
        "items": [_vendor_to_card(v) for v in vendors],
        "total": total,
        "page": page,
        "limit": limit,
        "pages": math.ceil(total / limit),
    }


@router.get("/nearby", summary="Find DJs near a location")
async def find_nearby_djs(
    lat: float = Query(..., description="Customer latitude"),
    lon: float = Query(..., description="Customer longitude"),
    radius_km: float = Query(30.0, ge=1, le=200),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(VendorProfile)
        .options(selectinload(VendorProfile.service_areas))
        .where(VendorProfile.status == VendorStatus.approved)
    )
    vendors = result.scalars().all()

    nearby = []
    for vendor in vendors:
        distance = None
        if vendor.latitude and vendor.longitude:
            distance = haversine(lat, lon, vendor.latitude, vendor.longitude)
            if distance <= radius_km:
                nearby.append((vendor, distance))
                continue
        # Also check service areas
        for area in vendor.service_areas:
            if area.latitude and area.longitude:
                d = haversine(lat, lon, area.latitude, area.longitude)
                if d <= (area.radius_km or radius_km):
                    nearby.append((vendor, d))
                    break

    nearby.sort(key=lambda x: x[1])
    total = len(nearby)
    paginated = nearby[(page - 1) * limit: page * limit]

    return {
        "items": [{"distance_km": round(d, 1), **_vendor_to_card(v)} for v, d in paginated],
        "total": total,
        "page": page,
        "limit": limit,
    }


@router.get("/search", summary="Full-text search DJs")
async def search_djs(
    q: str = Query(..., min_length=2),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    query = (
        select(VendorProfile)
        .where(VendorProfile.status == VendorStatus.approved)
        .where(
            or_(
                VendorProfile.business_name.ilike(f"%{q}%"),
                VendorProfile.city.ilike(f"%{q}%"),
                VendorProfile.state.ilike(f"%{q}%"),
                VendorProfile.description.ilike(f"%{q}%"),
            )
        )
        .order_by(VendorProfile.average_rating.desc())
        .offset((page - 1) * limit)
        .limit(limit)
    )
    result = await db.execute(query)
    vendors = result.scalars().all()
    return {"items": [_vendor_to_card(v) for v in vendors], "query": q}


@router.get("/{slug}", summary="Get DJ public profile by slug")
async def get_dj_profile(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(VendorProfile)
        .options(
            selectinload(VendorProfile.service_areas),
            selectinload(VendorProfile.equipment),
            selectinload(VendorProfile.packages),
            selectinload(VendorProfile.portfolio),
            selectinload(VendorProfile.user),
        )
        .where(VendorProfile.slug == slug)
        .where(VendorProfile.status == VendorStatus.approved)
    )
    vendor = result.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="DJ not found")

    return _vendor_to_detail(vendor)


@router.get("/{vendor_id}/availability", summary="Get DJ availability for a month")
async def get_availability(vendor_id: str, year: int, month: int, db: AsyncSession = Depends(get_db)):
    from app.models.vendor import VendorAvailability
    from app.models.booking import Booking, BookingStatus
    from datetime import date
    import calendar

    result = await db.execute(
        select(VendorAvailability).where(
            and_(
                VendorAvailability.vendor_id == vendor_id,
                func.extract("year", VendorAvailability.date) == year,
                func.extract("month", VendorAvailability.date) == month,
            )
        )
    )
    availability_records = result.scalars().all()

    # Get confirmed bookings for month
    booking_result = await db.execute(
        select(Booking.event_date).where(
            and_(
                Booking.vendor_id == vendor_id,
                func.extract("year", Booking.event_date) == year,
                func.extract("month", Booking.event_date) == month,
                Booking.status.in_([BookingStatus.confirmed, BookingStatus.in_progress]),
            )
        )
    )
    booked_dates = {r[0] for r in booking_result.all()}

    days_in_month = calendar.monthrange(year, month)[1]
    calendar_data = []
    for day in range(1, days_in_month + 1):
        d = date(year, month, day)
        is_booked = d in booked_dates
        avail_record = next((a for a in availability_records if a.date == d), None)
        calendar_data.append({
            "date": d.isoformat(),
            "is_available": not is_booked and (avail_record.is_available if avail_record else True),
            "is_booked": is_booked,
        })

    return {"year": year, "month": month, "calendar": calendar_data}


def _vendor_to_card(v: VendorProfile) -> dict:
    return {
        "id": str(v.id),
        "business_name": v.business_name,
        "slug": v.slug,
        "owner_name": v.owner_name,
        "city": v.city,
        "state": v.state,
        "average_rating": v.average_rating or 0.0,
        "total_reviews": v.total_reviews or 0,
        "starting_price": float(v.starting_price) if v.starting_price else None,
        "experience_years": v.experience_years or 0,
        "profile_image_url": v.profile_image_url,
        "cover_image_url": v.cover_image_url,
        "is_verified": v.is_verified,
        "instant_booking_enabled": v.instant_booking_enabled,
        "event_types": v.event_types or [],
    }


def _vendor_to_detail(v: VendorProfile) -> dict:
    base = _vendor_to_card(v)
    base.update({
        "description": v.description,
        "address": v.address if v.phone_visible else None,
        "pin_code": v.pin_code,
        "phone": v.user.phone if v.phone_visible else None,
        "whatsapp_visible": v.whatsapp_visible,
        "languages": v.languages or [],
        "total_bookings": v.total_bookings or 0,
        "service_areas": [
            {"city": a.city, "state": a.state, "locality": a.locality, "pin_code": a.pin_code}
            for a in v.service_areas
        ],
        "equipment": [
            {
                "id": str(e.id),
                "name": e.name,
                "brand": e.brand,
                "model": e.model,
                "quantity": e.quantity,
                "is_included": e.is_included,
                "rental_price": float(e.rental_price) if e.rental_price else None,
                "image_urls": e.image_urls or [],
                "specifications": e.specifications or {},
            }
            for e in v.equipment if e.is_available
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
                "travel_charges": float(p.travel_charges) if p.travel_charges else 0,
            }
            for p in v.packages if p.is_active
        ],
        "portfolio": [
            {
                "id": str(p.id),
                "title": p.title,
                "media_type": p.media_type,
                "url": p.url,
                "thumbnail_url": p.thumbnail_url,
                "event_type": p.event_type,
            }
            for p in v.portfolio
        ],
    })
    return base

