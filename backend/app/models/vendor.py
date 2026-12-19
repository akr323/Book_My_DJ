import uuid
import enum
from sqlalchemy import (
    Column, String, Boolean, DateTime, Enum, Text,
    ForeignKey, Float, Integer, Numeric, func, JSON, Date, Time
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.database import Base


class VendorStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"
    suspended = "suspended"


class VendorProfile(Base):
    __tablename__ = "vendor_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    business_name = Column(String(255), nullable=False)
    slug = Column(String(300), unique=True, nullable=False, index=True)
    owner_name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    experience_years = Column(Integer, default=0)
    profile_image_url = Column(String(500), nullable=True)
    cover_image_url = Column(String(500), nullable=True)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    address = Column(Text, nullable=True)
    pin_code = Column(String(10), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    status = Column(Enum(VendorStatus), default=VendorStatus.pending)
    is_verified = Column(Boolean, default=False)
    average_rating = Column(Float, default=0.0)
    total_reviews = Column(Integer, default=0)
    total_bookings = Column(Integer, default=0)
    starting_price = Column(Numeric(10, 2), nullable=True)
    instant_booking_enabled = Column(Boolean, default=True)
    whatsapp_visible = Column(Boolean, default=False)
    phone_visible = Column(Boolean, default=True)
    languages = Column(JSONB, default=list)
    event_types = Column(JSONB, default=list)
    rejection_reason = Column(Text, nullable=True)
    approved_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="vendor_profile")
    service_areas = relationship("VendorServiceArea", back_populates="vendor", cascade="all, delete-orphan")
    equipment = relationship("VendorEquipment", back_populates="vendor", cascade="all, delete-orphan")
    packages = relationship("VendorPackage", back_populates="vendor", cascade="all, delete-orphan")
    portfolio = relationship("VendorPortfolio", back_populates="vendor", cascade="all, delete-orphan")
    availability = relationship("VendorAvailability", back_populates="vendor", cascade="all, delete-orphan")
    bookings = relationship("Booking", foreign_keys="Booking.vendor_id", back_populates="vendor")
    conversations = relationship("Conversation", foreign_keys="Conversation.vendor_id", back_populates="vendor")
    reviews = relationship("Review", foreign_keys="Review.vendor_id", back_populates="vendor")
    favorites = relationship("Favorite", back_populates="vendor")
    documents = relationship("VendorDocument", back_populates="vendor", cascade="all, delete-orphan")


class VendorServiceArea(Base):
    __tablename__ = "vendor_service_areas"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    vendor_id = Column(UUID(as_uuid=True), ForeignKey("vendor_profiles.id", ondelete="CASCADE"))
    state = Column(String(100), nullable=True)
    city = Column(String(100), nullable=True)
    locality = Column(String(200), nullable=True)
    pin_code = Column(String(10), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    radius_km = Column(Float, default=20.0)

    vendor = relationship("VendorProfile", back_populates="service_areas")


class EquipmentCategory(Base):
    __tablename__ = "equipment_categories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    slug = Column(String(100), unique=True, nullable=False)
    icon = Column(String(50), nullable=True)
    description = Column(Text, nullable=True)
    sort_order = Column(Integer, default=0)

    equipment = relationship("VendorEquipment", back_populates="category")


class VendorEquipment(Base):
    __tablename__ = "vendor_equipment"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    vendor_id = Column(UUID(as_uuid=True), ForeignKey("vendor_profiles.id", ondelete="CASCADE"))
    category_id = Column(UUID(as_uuid=True), ForeignKey("equipment_categories.id"), nullable=True)
    name = Column(String(255), nullable=False)
    brand = Column(String(100), nullable=True)
    model = Column(String(100), nullable=True)
    specifications = Column(JSONB, default=dict)
    quantity = Column(Integer, default=1)
    image_urls = Column(JSONB, default=list)
    rental_price = Column(Numeric(10, 2), nullable=True)
    is_included = Column(Boolean, default=True)
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    vendor = relationship("VendorProfile", back_populates="equipment")
    category = relationship("EquipmentCategory", back_populates="equipment")


class VendorPackage(Base):
    __tablename__ = "vendor_packages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    vendor_id = Column(UUID(as_uuid=True), ForeignKey("vendor_profiles.id", ondelete="CASCADE"))
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    event_types = Column(JSONB, default=list)
    price = Column(Numeric(10, 2), nullable=False)
    duration_hours = Column(Integer, default=4)
    includes_equipment = Column(JSONB, default=list)
    travel_charges = Column(Numeric(10, 2), default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    vendor = relationship("VendorProfile", back_populates="packages")


class MediaType(str, enum.Enum):
    photo = "photo"
    video = "video"


class VendorPortfolio(Base):
    __tablename__ = "vendor_portfolio"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    vendor_id = Column(UUID(as_uuid=True), ForeignKey("vendor_profiles.id", ondelete="CASCADE"))
    title = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    media_type = Column(Enum(MediaType), default=MediaType.photo)
    url = Column(String(500), nullable=False)
    thumbnail_url = Column(String(500), nullable=True)
    event_type = Column(String(100), nullable=True)
    event_date = Column(Date, nullable=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    vendor = relationship("VendorProfile", back_populates="portfolio")


class VendorAvailability(Base):
    __tablename__ = "vendor_availability"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    vendor_id = Column(UUID(as_uuid=True), ForeignKey("vendor_profiles.id", ondelete="CASCADE"))
    date = Column(Date, nullable=False)
    is_available = Column(Boolean, default=True)
    start_time = Column(Time, nullable=True)
    end_time = Column(Time, nullable=True)
    notes = Column(String(255), nullable=True)

    vendor = relationship("VendorProfile", back_populates="availability")


class VendorDocument(Base):
    __tablename__ = "vendor_documents"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    vendor_id = Column(UUID(as_uuid=True), ForeignKey("vendor_profiles.id", ondelete="CASCADE"))
    document_type = Column(String(50), nullable=False)  # aadhaar, pan, gst
    document_url = Column(String(500), nullable=False)
    is_verified = Column(Boolean, default=False)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    vendor = relationship("VendorProfile", back_populates="documents")

