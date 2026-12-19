from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from typing import Optional, List
import uuid

from app.database import get_db
from app.models.vendor import (
    VendorProfile, VendorEquipment, VendorPackage,
    VendorPortfolio, VendorAvailability, VendorServiceArea, VendorStatus
)
from app.models.user import User
from app.schemas.vendor import (
    VendorRegisterSchema, VendorProfileUpdateSchema,
    EquipmentCreateSchema, EquipmentUpdateSchema,
    PackageCreateSchema, PortfolioCreateSchema,
    AvailabilitySetSchema, ServiceAreaSchema
)
from app.middleware.auth import get_current_vendor, get_current_user
from app.utils.security import generate_slug
from app.config import settings

router = APIRouter(tags=["Vendor"])


# ── Vendor Profile ────────────────────────────────────────────────────────────

@router.post("/api/vendor/setup", status_code=201)
async def setup_vendor_profile(
    data: VendorRegisterSchema,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    """Complete vendor profile setup after registration."""
    result = await db.execute(
        select(VendorProfile).where(VendorProfile.user_id == current_user.id)
    )
    vendor = result.scalar_one_or_none()

    base_slug = generate_slug(data.business_name)
    # Ensure slug uniqueness
    slug = base_slug
    counter = 1
    while True:
        existing = await db.execute(select(VendorProfile).where(VendorProfile.slug == slug))
        if not existing.scalar_one_or_none():
            break
        slug = f"{base_slug}-{counter}"
        counter += 1

    if vendor:
        vendor.business_name = data.business_name
        vendor.slug = slug
        vendor.owner_name = data.owner_name
        vendor.description = data.description
        vendor.experience_years = data.experience_years
        vendor.city = data.city
        vendor.state = data.state
        vendor.address = data.address
        vendor.pin_code = data.pin_code
        vendor.event_types = data.event_types
        vendor.languages = data.languages
    else:
        vendor = VendorProfile(
            id=uuid.uuid4(),
            user_id=current_user.id,
            business_name=data.business_name,
            slug=slug,
            owner_name=data.owner_name,
            description=data.description,
            experience_years=data.experience_years,
            city=data.city,
            state=data.state,
            address=data.address,
            pin_code=data.pin_code,
            event_types=data.event_types,
            languages=data.languages,
            status=VendorStatus.pending,
        )
        db.add(vendor)

    await db.commit()
    return {"message": "Profile submitted for approval", "slug": slug, "status": "pending"}


@router.get("/api/vendor/profile")
async def get_vendor_profile(
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(VendorProfile)
        .options(
            selectinload(VendorProfile.service_areas),
            selectinload(VendorProfile.equipment),
            selectinload(VendorProfile.packages),
        )
        .where(VendorProfile.user_id == current_user.id)
    )
    vendor = result.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found. Please complete setup.")
    return {
        "id": str(vendor.id),
        "business_name": vendor.business_name,
        "slug": vendor.slug,
        "owner_name": vendor.owner_name,
        "description": vendor.description,
        "experience_years": vendor.experience_years,
        "city": vendor.city,
        "state": vendor.state,
        "address": vendor.address,
        "pin_code": vendor.pin_code,
        "profile_image_url": vendor.profile_image_url,
        "cover_image_url": vendor.cover_image_url,
        "starting_price": float(vendor.starting_price) if vendor.starting_price else None,
        "status": vendor.status,
        "is_verified": vendor.is_verified,
        "average_rating": vendor.average_rating,
        "total_reviews": vendor.total_reviews,
        "total_bookings": vendor.total_bookings,
        "instant_booking_enabled": vendor.instant_booking_enabled,
        "phone_visible": vendor.phone_visible,
        "whatsapp_visible": vendor.whatsapp_visible,
        "languages": vendor.languages or [],
        "event_types": vendor.event_types or [],
        "service_areas": [
            {"id": str(a.id), "city": a.city, "state": a.state,
             "locality": a.locality, "pin_code": a.pin_code, "radius_km": a.radius_km}
            for a in vendor.service_areas
        ],
    }


@router.put("/api/vendor/profile")
async def update_vendor_profile(
    data: VendorProfileUpdateSchema,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(VendorProfile).where(VendorProfile.user_id == current_user.id)
    )
    vendor = result.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Profile not found")

    for field, value in data.dict(exclude_none=True).items():
        setattr(vendor, field, value)

    await db.commit()
    return {"message": "Profile updated successfully"}


# ── Service Areas ─────────────────────────────────────────────────────────────

@router.post("/api/vendor/service-areas", status_code=201)
async def add_service_area(
    data: ServiceAreaSchema,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    area = VendorServiceArea(id=uuid.uuid4(), vendor_id=vendor.id, **data.dict())
    db.add(area)
    await db.commit()
    return {"id": str(area.id), "message": "Service area added"}


@router.delete("/api/vendor/service-areas/{area_id}")
async def delete_service_area(
    area_id: str,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    result = await db.execute(
        select(VendorServiceArea).where(
            and_(VendorServiceArea.id == area_id, VendorServiceArea.vendor_id == vendor.id)
        )
    )
    area = result.scalar_one_or_none()
    if not area:
        raise HTTPException(status_code=404, detail="Service area not found")

    await db.delete(area)
    await db.commit()
    return {"message": "Service area removed"}


# ── Equipment ─────────────────────────────────────────────────────────────────

@router.get("/api/vendor/equipment")
async def get_my_equipment(
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy.orm import selectinload
    vp = await db.execute(
        select(VendorProfile)
        .options(selectinload(VendorProfile.equipment))
        .where(VendorProfile.user_id == current_user.id)
    )
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    return {
        "items": [
            {
                "id": str(e.id),
                "name": e.name,
                "brand": e.brand,
                "model": e.model,
                "quantity": e.quantity,
                "rental_price": float(e.rental_price) if e.rental_price else None,
                "is_included": e.is_included,
                "is_available": e.is_available,
                "image_urls": e.image_urls or [],
                "specifications": e.specifications or {},
                "category_id": str(e.category_id) if e.category_id else None,
            }
            for e in vendor.equipment
        ]
    }


@router.post("/api/vendor/equipment", status_code=201)
async def add_equipment(
    data: EquipmentCreateSchema,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    eq = VendorEquipment(id=uuid.uuid4(), vendor_id=vendor.id, **data.dict())
    db.add(eq)
    await db.commit()
    return {"id": str(eq.id), "message": "Equipment added"}


@router.put("/api/vendor/equipment/{eq_id}")
async def update_equipment(
    eq_id: str,
    data: EquipmentUpdateSchema,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    result = await db.execute(
        select(VendorEquipment).where(
            and_(VendorEquipment.id == eq_id, VendorEquipment.vendor_id == vendor.id)
        )
    )
    eq = result.scalar_one_or_none()
    if not eq:
        raise HTTPException(status_code=404, detail="Equipment not found")

    for field, value in data.dict(exclude_none=True).items():
        setattr(eq, field, value)

    await db.commit()
    return {"message": "Equipment updated"}


@router.delete("/api/vendor/equipment/{eq_id}")
async def delete_equipment(
    eq_id: str,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    result = await db.execute(
        select(VendorEquipment).where(
            and_(VendorEquipment.id == eq_id, VendorEquipment.vendor_id == vendor.id)
        )
    )
    eq = result.scalar_one_or_none()
    if not eq:
        raise HTTPException(status_code=404, detail="Equipment not found")

    await db.delete(eq)
    await db.commit()
    return {"message": "Equipment deleted"}


# ── Packages ──────────────────────────────────────────────────────────────────

@router.get("/api/vendor/packages")
async def get_packages(
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy.orm import selectinload
    vp = await db.execute(
        select(VendorProfile)
        .options(selectinload(VendorProfile.packages))
        .where(VendorProfile.user_id == current_user.id)
    )
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    return {
        "items": [
            {
                "id": str(p.id),
                "name": p.name,
                "description": p.description,
                "price": float(p.price),
                "duration_hours": p.duration_hours,
                "event_types": p.event_types or [],
                "includes_equipment": p.includes_equipment or [],
                "travel_charges": float(p.travel_charges) if p.travel_charges else 0,
                "is_active": p.is_active,
            }
            for p in vendor.packages
        ]
    }


@router.post("/api/vendor/packages", status_code=201)
async def add_package(
    data: PackageCreateSchema,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    pkg = VendorPackage(id=uuid.uuid4(), vendor_id=vendor.id, **data.dict())
    db.add(pkg)
    await db.commit()
    return {"id": str(pkg.id), "message": "Package created"}


@router.delete("/api/vendor/packages/{pkg_id}")
async def delete_package(
    pkg_id: str,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    result = await db.execute(
        select(VendorPackage).where(
            and_(VendorPackage.id == pkg_id, VendorPackage.vendor_id == vendor.id)
        )
    )
    pkg = result.scalar_one_or_none()
    if not pkg:
        raise HTTPException(status_code=404, detail="Package not found")

    await db.delete(pkg)
    await db.commit()
    return {"message": "Package deleted"}


# ── Portfolio ─────────────────────────────────────────────────────────────────

@router.post("/api/vendor/portfolio", status_code=201)
async def add_portfolio_item(
    data: PortfolioCreateSchema,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    item = VendorPortfolio(id=uuid.uuid4(), vendor_id=vendor.id, **data.dict())
    db.add(item)
    await db.commit()
    return {"id": str(item.id), "message": "Portfolio item added"}


@router.delete("/api/vendor/portfolio/{item_id}")
async def delete_portfolio_item(
    item_id: str,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    result = await db.execute(
        select(VendorPortfolio).where(
            and_(VendorPortfolio.id == item_id, VendorPortfolio.vendor_id == vendor.id)
        )
    )
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Portfolio item not found")

    await db.delete(item)
    await db.commit()
    return {"message": "Portfolio item deleted"}


# ── Availability ──────────────────────────────────────────────────────────────

@router.put("/api/vendor/availability")
async def set_availability(
    data: AvailabilitySetSchema,
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    for d in data.dates:
        existing = await db.execute(
            select(VendorAvailability).where(
                and_(VendorAvailability.vendor_id == vendor.id, VendorAvailability.date == d)
            )
        )
        avail = existing.scalar_one_or_none()
        if avail:
            avail.is_available = data.is_available
            avail.start_time = data.start_time
            avail.end_time = data.end_time
            avail.notes = data.notes
        else:
            avail = VendorAvailability(
                id=uuid.uuid4(),
                vendor_id=vendor.id,
                date=d,
                is_available=data.is_available,
                start_time=data.start_time,
                end_time=data.end_time,
                notes=data.notes,
            )
            db.add(avail)

    await db.commit()
    return {"message": f"Availability updated for {len(data.dates)} date(s)"}


# ── Earnings ──────────────────────────────────────────────────────────────────

@router.get("/api/vendor/earnings")
async def get_earnings(
    current_user: User = Depends(get_current_vendor),
    db: AsyncSession = Depends(get_db),
):
    from app.models.payment import CommissionTransaction
    from app.models.booking import Booking, BookingStatus

    vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
    vendor = vp.scalar_one_or_none()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")

    from sqlalchemy import func as sqlfunc
    totals = await db.execute(
        select(
            sqlfunc.sum(CommissionTransaction.gross_amount).label("total_gross"),
            sqlfunc.sum(CommissionTransaction.commission_amount).label("total_commission"),
            sqlfunc.sum(CommissionTransaction.vendor_amount).label("total_vendor"),
        )
        .join(Booking, CommissionTransaction.booking_id == Booking.id)
        .where(Booking.vendor_id == vendor.id)
    )
    row = totals.first()

    completed = await db.execute(
        select(sqlfunc.count()).select_from(
            select(Booking).where(
                and_(
                    Booking.vendor_id == vendor.id,
                    Booking.status == BookingStatus.completed,
                )
            ).subquery()
        )
    )

    return {
        "total_gross_revenue": float(row.total_gross or 0),
        "total_platform_commission": float(row.total_commission or 0),
        "total_vendor_earnings": float(row.total_vendor or 0),
        "completed_bookings": completed.scalar() or 0,
        "pending_direct_payments": float(vendor.total_bookings or 0),
    }

