import uuid
import enum
from sqlalchemy import (
    Column, String, Boolean, DateTime, Enum, Text,
    ForeignKey, Integer, Numeric, func, Date, Time, Float
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.database import Base


class BookingStatus(str, enum.Enum):
    pending = "pending"
    accepted = "accepted"
    rejected = "rejected"
    confirmed = "confirmed"
    in_progress = "in_progress"
    completed = "completed"
    cancelled = "cancelled"
    disputed = "disputed"


class PaymentStatus(str, enum.Enum):
    pending = "pending"
    advance_paid = "advance_paid"
    fully_paid = "fully_paid"
    refunded = "refunded"
    partially_refunded = "partially_refunded"


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    booking_number = Column(String(20), unique=True, nullable=False, index=True)
    customer_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    vendor_id = Column(UUID(as_uuid=True), ForeignKey("vendor_profiles.id"), nullable=False)
    package_id = Column(UUID(as_uuid=True), ForeignKey("vendor_packages.id"), nullable=True)

    # Event Details
    event_type = Column(String(100), nullable=False)
    event_date = Column(Date, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    event_address = Column(Text, nullable=False)
    event_locality = Column(String(255), nullable=True)
    event_city = Column(String(100), nullable=False)
    event_state = Column(String(100), nullable=True)
    event_pin_code = Column(String(10), nullable=True)
    landmark = Column(String(255), nullable=True)
    venue_name = Column(String(255), nullable=True)
    venue_type = Column(String(100), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    num_guests = Column(Integer, nullable=True)
    special_instructions = Column(Text, nullable=True)
    customer_requirements = Column(Text, nullable=True)
    rejection_reason = Column(Text, nullable=True)

    # Financials
    total_amount = Column(Numeric(10, 2), nullable=False)
    advance_amount = Column(Numeric(10, 2), nullable=False)
    remaining_amount = Column(Numeric(10, 2), nullable=False)
    platform_commission = Column(Numeric(10, 2), default=0)
    vendor_payable = Column(Numeric(10, 2), default=0)
    travel_charges = Column(Numeric(10, 2), default=0)
    equipment_charges = Column(Numeric(10, 2), default=0)

    # Status
    status = Column(Enum(BookingStatus), default=BookingStatus.pending, index=True)
    payment_status = Column(Enum(PaymentStatus), default=PaymentStatus.pending)

    # Cancellation
    cancellation_reason = Column(Text, nullable=True)
    cancelled_by_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    cancelled_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    customer = relationship("User", foreign_keys=[customer_id], back_populates="customer_bookings")
    vendor = relationship("VendorProfile", foreign_keys=[vendor_id], back_populates="bookings")
    package = relationship("VendorPackage")
    equipment_selections = relationship("BookingEquipment", back_populates="booking", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="booking")
    status_history = relationship("BookingStatusHistory", back_populates="booking", cascade="all, delete-orphan")
    conversation = relationship("Conversation", back_populates="booking", uselist=False)
    review = relationship("Review", back_populates="booking", uselist=False)
    refunds = relationship("Refund", back_populates="booking")


class BookingEquipment(Base):
    __tablename__ = "booking_equipment"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    booking_id = Column(UUID(as_uuid=True), ForeignKey("bookings.id", ondelete="CASCADE"))
    equipment_id = Column(UUID(as_uuid=True), ForeignKey("vendor_equipment.id"), nullable=True)
    equipment_name = Column(String(255), nullable=False)
    quantity = Column(Integer, default=1)
    price = Column(Numeric(10, 2), default=0)

    booking = relationship("Booking", back_populates="equipment_selections")


class BookingLock(Base):
    __tablename__ = "booking_locks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    vendor_id = Column(UUID(as_uuid=True), ForeignKey("vendor_profiles.id", ondelete="CASCADE"))
    customer_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    event_date = Column(Date, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class BookingStatusHistory(Base):
    __tablename__ = "booking_status_history"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    booking_id = Column(UUID(as_uuid=True), ForeignKey("bookings.id", ondelete="CASCADE"))
    old_status = Column(String(50), nullable=True)
    new_status = Column(String(50), nullable=False)
    changed_by_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    reason = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    booking = relationship("Booking", back_populates="status_history")


class CancellationPolicy(Base):
    __tablename__ = "cancellation_policies"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    vendor_id = Column(UUID(as_uuid=True), ForeignKey("vendor_profiles.id", ondelete="CASCADE"), nullable=True)
    hours_before = Column(Integer, nullable=False)  # cancellation N hours before event
    refund_percentage = Column(Numeric(5, 2), nullable=False)
    description = Column(Text, nullable=True)

    vendor = relationship("VendorProfile")

