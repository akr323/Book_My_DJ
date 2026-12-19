from pydantic import BaseModel, Field, validator
from typing import Optional, List, Any
from decimal import Decimal
from datetime import date, time
from uuid import UUID
import enum


class VendorRegisterSchema(BaseModel):
    business_name: str = Field(..., min_length=2, max_length=255)
    owner_name: str = Field(..., min_length=2, max_length=255)
    description: Optional[str] = None
    experience_years: int = Field(0, ge=0, le=50)
    city: str = Field(..., min_length=2)
    state: str = Field(..., min_length=2)
    address: Optional[str] = None
    pin_code: Optional[str] = None
    event_types: List[str] = []
    languages: List[str] = ["Hindi", "English"]


class ServiceAreaSchema(BaseModel):
    state: Optional[str] = None
    city: Optional[str] = None
    locality: Optional[str] = None
    pin_code: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    radius_km: float = 20.0


class EquipmentCreateSchema(BaseModel):
    category_id: Optional[str] = None
    name: str = Field(..., min_length=2)
    brand: Optional[str] = None
    model: Optional[str] = None
    specifications: dict = {}
    quantity: int = Field(1, ge=1)
    rental_price: Optional[Decimal] = None
    is_included: bool = True
    is_available: bool = True


class EquipmentUpdateSchema(BaseModel):
    name: Optional[str] = None
    brand: Optional[str] = None
    model: Optional[str] = None
    specifications: Optional[dict] = None
    quantity: Optional[int] = None
    rental_price: Optional[Decimal] = None
    is_included: Optional[bool] = None
    is_available: Optional[bool] = None


class PackageCreateSchema(BaseModel):
    name: str = Field(..., min_length=2)
    description: Optional[str] = None
    event_types: List[str] = []
    price: Decimal = Field(..., gt=0)
    duration_hours: int = Field(4, ge=1)
    includes_equipment: List[str] = []
    travel_charges: Decimal = 0
    is_active: bool = True


class PortfolioCreateSchema(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    media_type: str = "photo"
    url: str
    thumbnail_url: Optional[str] = None
    event_type: Optional[str] = None
    event_date: Optional[date] = None


class AvailabilitySetSchema(BaseModel):
    dates: List[date]
    is_available: bool = True
    start_time: Optional[time] = None
    end_time: Optional[time] = None
    notes: Optional[str] = None


class VendorProfileUpdateSchema(BaseModel):
    business_name: Optional[str] = None
    owner_name: Optional[str] = None
    description: Optional[str] = None
    experience_years: Optional[int] = None
    city: Optional[str] = None
    state: Optional[str] = None
    address: Optional[str] = None
    pin_code: Optional[str] = None
    starting_price: Optional[Decimal] = None
    instant_booking_enabled: Optional[bool] = None
    whatsapp_visible: Optional[bool] = None
    phone_visible: Optional[bool] = None
    languages: Optional[List[str]] = None
    event_types: Optional[List[str]] = None


class VendorCardSchema(BaseModel):
    id: str
    business_name: str
    slug: str
    owner_name: str
    city: str
    state: str
    average_rating: float
    total_reviews: int
    starting_price: Optional[Decimal]
    experience_years: int
    profile_image_url: Optional[str]
    cover_image_url: Optional[str]
    is_verified: bool
    instant_booking_enabled: bool

    class Config:
        from_attributes = True


class VendorDetailSchema(VendorCardSchema):
    description: Optional[str]
    phone_visible: bool
    whatsapp_visible: bool
    languages: List[str]
    event_types: List[str]
    total_bookings: int
    service_areas: List[Any] = []
    equipment: List[Any] = []
    packages: List[Any] = []
    portfolio: List[Any] = []

    class Config:
        from_attributes = True

