from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func, update
from datetime import datetime
import uuid

from app.database import get_db
from app.models.review import Review, Favorite
from app.models.booking import Booking, BookingStatus
from app.models.vendor import VendorProfile
from app.models.user import User
from app.middleware.auth import get_current_user, get_current_customer

router = APIRouter(tags=["Reviews & Favorites"])


# ── Reviews ───────────────────────────────────────────────────────────────────

@router.get("/api/reviews/vendor/{vendor_id}")
async def get_vendor_reviews(
    vendor_id: str,
    page: int = 1,
    limit: int = 10,
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(Review)
        .options(selectinload(Review.customer))
        .where(and_(Review.vendor_id == vendor_id, Review.is_approved == True))
        .order_by(Review.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
    )
    reviews = result.scalars().all()

    return {
        "items": [
            {
                "id": str(r.id),
                "customer_name": r.customer.full_name if r.customer else "Anonymous",
                "rating": r.rating,
                "comment": r.comment,
                "vendor_reply": r.vendor_reply,
                "created_at": str(r.created_at),
            }
            for r in reviews
        ]
    }


@router.post("/api/reviews", status_code=201)
async def submit_review(
    booking_id: str,
    rating: int,
    comment: str = "",
    current_user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    if rating < 1 or rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    # Check booking exists and is completed
    booking_result = await db.execute(
        select(Booking).where(
            and_(
                Booking.id == booking_id,
                Booking.customer_id == current_user.id,
                Booking.status == BookingStatus.completed,
            )
        )
    )
    booking = booking_result.scalar_one_or_none()
    if not booking:
        raise HTTPException(status_code=400, detail="Booking not found or not completed")

    # Check no existing review
    existing = await db.execute(select(Review).where(Review.booking_id == booking_id))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Review already submitted for this booking")

    review = Review(
        id=uuid.uuid4(),
        booking_id=booking_id,
        customer_id=current_user.id,
        vendor_id=booking.vendor_id,
        rating=rating,
        comment=comment,
        is_approved=True,
    )
    db.add(review)

    # Update vendor average rating
    vp_result = await db.execute(select(VendorProfile).where(VendorProfile.id == booking.vendor_id))
    vendor = vp_result.scalar_one_or_none()
    if vendor:
        new_total = (vendor.total_reviews or 0) + 1
        new_avg = (
            (vendor.average_rating or 0) * (vendor.total_reviews or 0) + rating
        ) / new_total
        vendor.average_rating = round(new_avg, 2)
        vendor.total_reviews = new_total

    await db.commit()
    return {"message": "Review submitted successfully"}


@router.put("/api/reviews/{review_id}/reply")
async def reply_to_review(
    review_id: str,
    reply: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    from app.models.user import UserRole
    result = await db.execute(select(Review).where(Review.id == review_id))
    review = result.scalar_one_or_none()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")

    if current_user.role == UserRole.vendor:
        vp = await db.execute(select(VendorProfile).where(VendorProfile.user_id == current_user.id))
        vendor = vp.scalar_one_or_none()
        if not vendor or str(review.vendor_id) != str(vendor.id):
            raise HTTPException(status_code=403, detail="Not your review")
    elif current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Access denied")

    review.vendor_reply = reply
    review.vendor_replied_at = datetime.utcnow()
    await db.commit()
    return {"message": "Reply posted"}


# ── Favorites ─────────────────────────────────────────────────────────────────

@router.get("/api/customer/favorites")
async def get_favorites(
    current_user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(Favorite)
        .options(selectinload(Favorite.vendor))
        .where(Favorite.customer_id == current_user.id)
        .order_by(Favorite.created_at.desc())
    )
    favs = result.scalars().all()
    return {
        "items": [
            {
                "id": str(f.id),
                "vendor_id": str(f.vendor_id),
                "business_name": f.vendor.business_name if f.vendor else "",
                "city": f.vendor.city if f.vendor else "",
                "average_rating": f.vendor.average_rating if f.vendor else 0,
                "profile_image_url": f.vendor.profile_image_url if f.vendor else None,
                "starting_price": float(f.vendor.starting_price) if f.vendor and f.vendor.starting_price else None,
            }
            for f in favs
        ]
    }


@router.post("/api/customer/favorites/{vendor_id}", status_code=201)
async def add_favorite(
    vendor_id: str,
    current_user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    existing = await db.execute(
        select(Favorite).where(
            and_(Favorite.customer_id == current_user.id, Favorite.vendor_id == vendor_id)
        )
    )
    if existing.scalar_one_or_none():
        return {"message": "Already in favorites"}

    fav = Favorite(id=uuid.uuid4(), customer_id=current_user.id, vendor_id=vendor_id)
    db.add(fav)
    await db.commit()
    return {"message": "Added to favorites"}


@router.delete("/api/customer/favorites/{vendor_id}")
async def remove_favorite(
    vendor_id: str,
    current_user: User = Depends(get_current_customer),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Favorite).where(
            and_(Favorite.customer_id == current_user.id, Favorite.vendor_id == vendor_id)
        )
    )
    fav = result.scalar_one_or_none()
    if fav:
        await db.delete(fav)
        await db.commit()
    return {"message": "Removed from favorites"}

