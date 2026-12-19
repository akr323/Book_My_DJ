from pydantic import BaseModel, EmailStr, validator, Field
from typing import Optional, Union
from uuid import UUID
from app.models.user import UserRole


class UserRegisterSchema(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    phone: str = Field(..., pattern=r"^\+?[1-9]\d{9,14}$")
    email: EmailStr
    password: str = Field(..., min_length=8)
    role: UserRole = UserRole.customer
    otp: str = Field(..., min_length=4, max_length=6)

    @validator("role")
    def validate_public_role(cls, v):
        if v not in (UserRole.customer, UserRole.vendor):
            raise ValueError("Public registration is only permitted for customer or vendor roles.")
        return v

    @validator("password")
    def password_strength(cls, v):
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v


class UserLoginSchema(BaseModel):
    phone: str
    password: str


class OTPSendSchema(BaseModel):
    phone: str


class OTPVerifySchema(BaseModel):
    phone: str
    otp: str


class TokenSchema(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UserResponseSchema(BaseModel):
    id: Union[UUID, str]
    full_name: str
    phone: str
    email: Optional[str] = None
    role: str
    is_active: bool
    is_verified: bool
    avatar_url: Optional[str] = None

    class Config:
        from_attributes = True


class LoginResponseSchema(BaseModel):
    access_token: Optional[str] = None
    refresh_token: Optional[str] = None
    token_type: str = "bearer"
    mfa_required: bool = False
    mfa_type: Optional[str] = None
    mfa_setup_required: bool = False
    temp_token: Optional[str] = None
    totp_secret: Optional[str] = None
    totp_uri: Optional[str] = None
    qr_code_url: Optional[str] = None
    user: Optional[UserResponseSchema] = None


class MFAVerifyTOTPSchema(BaseModel):
    temp_token: str
    code: str = Field(..., min_length=6, max_length=6)


class OTPLoginSendSchema(BaseModel):
    phone: str = Field(..., pattern=r"^\+?[1-9]\d{9,14}$")


class OTPLoginVerifySchema(BaseModel):
    phone: str = Field(..., pattern=r"^\+?[1-9]\d{9,14}$")
    otp: str = Field(..., min_length=4, max_length=6)


class RegisterOTPSendSchema(BaseModel):
    email: EmailStr
    phone: Optional[str] = Field(default=None, pattern=r"^\+?[1-9]\d{9,14}$")


class EmailOTPSendSchema(BaseModel):
    email: EmailStr
    purpose: str = Field(default="login", pattern=r"^(login|verify)$")


class EmailOTPVerifySchema(BaseModel):
    email: EmailStr
    otp: str = Field(..., min_length=4, max_length=6)


class TokenRefreshSchema(BaseModel):
    refresh_token: str


class PasswordResetRequestSchema(BaseModel):
    phone: str


class PasswordResetSchema(BaseModel):
    phone: str
    otp: str
    new_password: str = Field(..., min_length=8)

