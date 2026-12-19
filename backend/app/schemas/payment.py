from pydantic import BaseModel, Field
from typing import Optional
from decimal import Decimal


class CreateOrderSchema(BaseModel):
    booking_id: str
    payment_type: str = "advance"  # advance or remaining


class VerifyPaymentSchema(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    booking_id: str


class PaymentResponseSchema(BaseModel):
    id: str
    booking_id: str
    amount: Decimal
    currency: str
    payment_type: str
    status: str
    razorpay_order_id: Optional[str]
    razorpay_payment_id: Optional[str]
    created_at: str

    class Config:
        from_attributes = True


class RefundRequestSchema(BaseModel):
    booking_id: str
    refund_amount: Decimal = Field(..., gt=0)
    reason: str = Field(..., min_length=5)

