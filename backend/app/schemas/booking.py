from pydantic import BaseModel, Field
from typing import Optional, List
from decimal import Decimal
from datetime import date, time
from uuid import UUID


class AvailabilityCheckSchema(BaseModel):
    vendor_id: str
    event_date: date
    start_time: time
    end_time: time


class BookingEquipmentSchema(BaseModel):
    equipment_id: Optional[str] = None
    equipment_name: str
    quantity: int = 1
    price: Decimal = 0


class BookingCreateSchema(BaseModel):
    vendor_id: str
    event_type: str = Field(..., min_length=2)
    event_date: date
    start_time: time
    end_time: time
    event_address: str = Field(..., min_length=5)
    event_locality: Optional[str] = None
    event_city: str
    event_state: Optional[str] = None
    event_pin_code: Optional[str] = None
    landmark: Optional[str] = None
    venue_name: Optional[str] = None
    venue_type: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    num_guests: Optional[int] = None
    package_id: Optional[str] = None
    equipment_selections: List[BookingEquipmentSchema] = []
    special_instructions: Optional[str] = None
    customer_requirements: Optional[str] = None


class BookingCancelSchema(BaseModel):
    reason: str = Field(..., min_length=5)


class BookingRejectSchema(BaseModel):
    reason: str = Field(..., min_length=3)


class BookingStatusUpdateSchema(BaseModel):
    status: str
    reason: Optional[str] = None


class BookingResponseSchema(BaseModel):
    id: str
    booking_number: str
    event_type: str
    event_date: date
    start_time: time
    end_time: time
    event_address: str
    event_city: str
    num_guests: Optional[int]
    total_amount: Decimal
    advance_amount: Decimal
    remaining_amount: Decimal
    status: str
    payment_status: str
    created_at: str

    class Config:
        from_attributes = True

