from fastapi import APIRouter, Depends, HTTPException, status, Request, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timedelta, timezone
import hashlib
import secrets
import uuid

from app.database import get_db
from app.models.user import User, UserRole, EmailVerification
from app.models.vendor import VendorProfile
from app.models.chat import AuditLog
from app.schemas.auth import (
    UserRegisterSchema, UserLoginSchema, OTPSendSchema,
    OTPVerifySchema, TokenSchema, TokenRefreshSchema,
    PasswordResetRequestSchema, PasswordResetSchema, UserResponseSchema,
    LoginResponseSchema, MFAVerifyTOTPSchema,
    OTPLoginSendSchema, OTPLoginVerifySchema,
    RegisterOTPSendSchema, EmailOTPSendSchema, EmailOTPVerifySchema,
)
from app.utils.email import send_otp_email
from app.utils.security import (
    hash_password, verify_password, create_access_token,
    create_refresh_token, decode_token, generate_otp, generate_slug,
    create_mfa_token, generate_totp_secret, get_totp_uri,
    verify_totp_code, generate_totp_qr_data_url
)
from app.middleware.auth import get_current_user
from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

# In-memory OTP store (use Redis in production)
_otp_store: dict = {}


def _hash_email_otp(email: str, otp: str) -> str:
    """Compute keyed SHA-256 digest for pre-registration email OTP verification."""
    raw = f"{email.strip().lower()}:{otp.strip()}:{settings.SECRET_KEY}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def _phone_variants(phone: str) -> list[str]:
    clean = phone.strip()
    digits = "".join(filter(str.isdigit, clean))
    last10 = digits[-10:] if len(digits) >= 10 else digits
    return list(set([clean, digits, last10, f"+91{last10}"]))


@router.post("/register/send-otp")
async def send_register_email_otp(data: RegisterOTPSendSchema, db: AsyncSession = Depends(get_db)):
    """Validate uniqueness and send an email OTP before creating a user account."""
    email_clean = data.email.strip().lower()
    existing_email = await db.execute(select(User).where(func.lower(User.email) == email_clean))
    if existing_email.scalars().first():
        raise HTTPException(status_code=400, detail="Email already registered. Please log in instead.")

    if data.phone:
        existing_phone = await db.execute(select(User).where(User.phone.in_(_phone_variants(data.phone))))
        if existing_phone.scalars().first():
            raise HTTPException(status_code=400, detail="Phone number already registered. Please log in instead.")

    otp = generate_otp()
    otp_hash = _hash_email_otp(email_clean, otp)
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)

    existing_verif = await db.execute(
        select(EmailVerification).where(func.lower(EmailVerification.email) == email_clean)
    )
    verification = existing_verif.scalars().first()
    if verification:
        verification.email = email_clean
        verification.otp_hash = otp_hash
        verification.attempts = 0
        verification.expires_at = expires_at
    else:
        verification = EmailVerification(
            id=uuid.uuid4(),
            email=email_clean,
            otp_hash=otp_hash,
            attempts=0,
            expires_at=expires_at,
        )
        db.add(verification)
    await db.commit()

    try:
        sent_via_smtp = await send_otp_email(email_clean, otp, purpose="verify")
    except Exception as exc:
        await db.delete(verification)
        await db.commit()
        print(f"[Register Email OTP Error] Failed sending to {email_clean}: {exc}")
        raise HTTPException(
            status_code=502,
            detail="Unable to send OTP email right now. Please check email settings or try again.",
        )

    resp = {"message": f"Verification OTP sent to {email_clean}"}
    if settings.ENVIRONMENT == "development" and not sent_via_smtp:
        resp["debug_otp"] = otp
    return resp


@router.post("/register", response_model=LoginResponseSchema, status_code=status.HTTP_201_CREATED)
async def register(data: UserRegisterSchema, db: AsyncSession = Depends(get_db)):
    email_clean = data.email.strip().lower()
    phone_clean = data.phone.strip()

    # Check if phone exists
    result = await db.execute(select(User).where(User.phone.in_(_phone_variants(phone_clean))))
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="Phone number already registered")

    # Check email uniqueness
    result = await db.execute(select(User).where(func.lower(User.email) == email_clean))
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="Email already registered")

    # Require pre-registration email OTP verification before creating user
    verif_result = await db.execute(
        select(EmailVerification).where(func.lower(EmailVerification.email) == email_clean)
    )
    verification = verif_result.scalars().first()
    if not verification:
        raise HTTPException(
            status_code=400,
            detail="Email OTP not found or expired. Please request a new verification OTP.",
        )

    if datetime.now(timezone.utc) > verification.expires_at:
        await db.delete(verification)
        await db.commit()
        raise HTTPException(status_code=400, detail="OTP expired. Please request a new verification OTP.")

    if verification.attempts >= 5:
        await db.delete(verification)
        await db.commit()
        raise HTTPException(status_code=400, detail="Too many incorrect OTP attempts. Request a new OTP.")

    expected_hash = _hash_email_otp(email_clean, data.otp)
    if not secrets.compare_digest(verification.otp_hash, expected_hash):
        verification.attempts += 1
        await db.commit()
        raise HTTPException(status_code=400, detail="Incorrect OTP. Please try again.")

    # OTP verified — create user account now
    await db.delete(verification)

    user = User(
        id=uuid.uuid4(),
        phone=phone_clean,
        email=email_clean,
        full_name=data.full_name.strip(),
        password_hash=hash_password(data.password),
        role=data.role,
        is_active=True,
        is_email_verified=True,
        is_verified=True,
        last_login=datetime.now(timezone.utc),
    )
    db.add(user)
    await db.flush()

    # If registering as vendor, create pending vendor profile placeholder
    if data.role == UserRole.vendor:
        slug = generate_slug(data.full_name, str(user.id)[:8])
        vendor = VendorProfile(
            id=uuid.uuid4(),
            user_id=user.id,
            business_name=data.full_name,
            slug=slug,
            owner_name=data.full_name,
            city="",
            state="",
            status="pending",
        )
        db.add(vendor)

    await db.commit()
    await db.refresh(user)

    role_value = user.role.value if hasattr(user.role, "value") else str(user.role)
    token_data = {"sub": str(user.id), "role": role_value}
    return LoginResponseSchema(
        access_token=create_access_token(token_data),
        refresh_token=create_refresh_token(token_data),
        user=UserResponseSchema.from_orm(user),
    )


@router.post("/login", response_model=LoginResponseSchema)
async def login(data: UserLoginSchema, request: Request, db: AsyncSession = Depends(get_db)):
    identifier = data.phone.strip()
    if "@" in identifier:
        result = await db.execute(select(User).where(func.lower(User.email) == identifier.lower()))
    else:
        digits = "".join(filter(str.isdigit, identifier))
        last10 = digits[-10:] if len(digits) >= 10 else digits
        phone_variants = list(set([identifier, digits, last10, f"+91{last10}"]))
        result = await db.execute(select(User).where(User.phone.in_(phone_variants)))
    user = result.scalars().first()

    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid phone or password")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account suspended. Contact support.")

    # SUPER ADMIN: Enforce Google Authenticator (TOTP)
    if user.role == UserRole.super_admin:
        # Check if TOTP is already configured
        if user.is_totp_enabled and user.totp_secret:
            temp_token = create_mfa_token({
                "sub": str(user.id),
                "role": user.role.value,
                "purpose": "mfa_login"
            })
            return LoginResponseSchema(
                mfa_required=True,
                mfa_type="totp",
                mfa_setup_required=False,
                temp_token=temp_token,
            )
        else:
            # First-time Super Admin TOTP Setup: Generate secret and QR code
            secret = user.totp_secret or generate_totp_secret()
            user.totp_secret = secret
            await db.commit()

            totp_uri = get_totp_uri(secret, user.phone, issuer="DJ Wale Platform")
            qr_code_data_url = generate_totp_qr_data_url(totp_uri)
            temp_token = create_mfa_token({
                "sub": str(user.id),
                "role": user.role.value,
                "purpose": "mfa_setup"
            })

            return LoginResponseSchema(
                mfa_required=True,
                mfa_type="totp",
                mfa_setup_required=True,
                temp_token=temp_token,
                totp_secret=secret,
                totp_uri=totp_uri,
                qr_code_url=qr_code_data_url,
            )

    # Standard customer / vendor / admin login
    user.last_login = datetime.utcnow()
    await db.commit()

    token_data = {"sub": str(user.id), "role": user.role.value if hasattr(user.role, 'value') else str(user.role)}
    return LoginResponseSchema(
        access_token=create_access_token(token_data),
        refresh_token=create_refresh_token(token_data),
        user=UserResponseSchema.from_orm(user),
    )


@router.post("/mfa/verify-totp", response_model=LoginResponseSchema)
async def verify_mfa_totp(data: MFAVerifyTOTPSchema, request: Request, db: AsyncSession = Depends(get_db)):
    """Verify 6-digit Google Authenticator TOTP for Super Admin login."""
    payload = decode_token(data.temp_token)
    if not payload or payload.get("type") != "mfa_pending":
        raise HTTPException(status_code=401, detail="MFA verification session expired or invalid. Please log in again.")

    user_id = payload.get("sub")
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive")

    if not user.totp_secret:
        raise HTTPException(status_code=400, detail="TOTP secret not initialized. Please log in again.")

    # Verify 6-digit code against Google Authenticator
    is_valid = verify_totp_code(user.totp_secret, data.code)
    if not is_valid:
        # Record failed attempt in audit log
        failed_log = AuditLog(
            id=uuid.uuid4(),
            user_id=user.id,
            action="MFA_TOTP_FAILED",
            resource_type="auth",
            resource_id=str(user.id),
            ip_address=request.client.host if request.client else None,
            details=f"Invalid Google Authenticator code attempt for Super Admin {user.phone}",
        )
        db.add(failed_log)
        await db.commit()
        raise HTTPException(status_code=400, detail="Invalid 6-digit Authenticator code. Check your device clock.")

    # Mark TOTP as permanently enabled on first successful verification
    is_first_setup = not user.is_totp_enabled
    if is_first_setup:
        user.is_totp_enabled = True

    user.last_login = datetime.utcnow()

    # Record successful login in audit log
    success_log = AuditLog(
        id=uuid.uuid4(),
        user_id=user.id,
        action="MFA_TOTP_SUCCESS" if not is_first_setup else "MFA_TOTP_SETUP_COMPLETE",
        resource_type="auth",
        resource_id=str(user.id),
        ip_address=request.client.host if request.client else None,
        details=f"Super Admin {user.phone} successfully authenticated via Google Authenticator.",
    )
    db.add(success_log)
    await db.commit()

    token_data = {"sub": str(user.id), "role": user.role.value if hasattr(user.role, 'value') else str(user.role)}
    return LoginResponseSchema(
        access_token=create_access_token(token_data),
        refresh_token=create_refresh_token(token_data),
        user=UserResponseSchema.from_orm(user),
    )


@router.post("/email-otp/send")
async def send_email_otp(data: EmailOTPSendSchema, db: AsyncSession = Depends(get_db)):
    """Send 6-digit verification OTP to registered user's email address."""
    email_clean = data.email.strip().lower()
    result = await db.execute(select(User).where(func.lower(User.email) == email_clean))
    user = result.scalars().first()

    if not user:
        raise HTTPException(status_code=404, detail="Email address is not registered. Please sign up.")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account suspended. Contact support.")

    if user.role == UserRole.super_admin:
        raise HTTPException(
            status_code=403,
            detail="Super Admin must use password and Google Authenticator login.",
        )

    otp = generate_otp()
    user.otp_code = otp
    user.otp_expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
    await db.commit()

    try:
        sent_via_smtp = await send_otp_email(email_clean, otp, purpose=data.purpose)
    except Exception as exc:
        user.otp_code = None
        user.otp_expires_at = None
        await db.commit()
        print(f"[Email OTP Error] Failed sending to {email_clean}: {exc}")
        raise HTTPException(
            status_code=502,
            detail="Unable to send OTP email right now. Please check email settings or try again.",
        )

    resp = {
        "message": f"Verification OTP sent to {email_clean}",
        "role": user.role.value if hasattr(user.role, "value") else str(user.role),
    }
    if settings.ENVIRONMENT == "development" and not sent_via_smtp:
        resp["debug_otp"] = otp

    return resp


@router.post("/email-otp/verify", response_model=LoginResponseSchema)
async def verify_email_otp(data: EmailOTPVerifySchema, db: AsyncSession = Depends(get_db)):
    """Verify email OTP and authenticate Customer, DJ Business Owner, or Admin."""
    email_clean = data.email.strip().lower()
    result = await db.execute(select(User).where(func.lower(User.email) == email_clean))
    user = result.scalars().first()

    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive")

    if user.role == UserRole.super_admin:
        raise HTTPException(
            status_code=403,
            detail="Super Admin must use password and Google Authenticator login.",
        )

    if not user.otp_code or not user.otp_expires_at:
        raise HTTPException(status_code=400, detail="OTP not found or expired. Request a new one.")

    expires_at = (
        user.otp_expires_at
        if user.otp_expires_at.tzinfo is not None
        else user.otp_expires_at.replace(tzinfo=timezone.utc)
    )
    if datetime.now(timezone.utc) > expires_at:
        user.otp_code = None
        user.otp_expires_at = None
        await db.commit()
        raise HTTPException(status_code=400, detail="OTP expired. Request a new one.")

    if not secrets.compare_digest(user.otp_code, data.otp.strip()):
        raise HTTPException(status_code=400, detail="Incorrect OTP. Please try again.")

    user.otp_code = None
    user.otp_expires_at = None
    user.is_email_verified = True
    user.is_verified = True
    user.last_login = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(user)

    role_value = user.role.value if hasattr(user.role, "value") else str(user.role)
    token_data = {"sub": str(user.id), "role": role_value}
    return LoginResponseSchema(
        access_token=create_access_token(token_data),
        refresh_token=create_refresh_token(token_data),
        user=UserResponseSchema.from_orm(user),
    )


@router.post("/login-otp/send")
async def send_login_otp(data: OTPLoginSendSchema, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    """Send login OTP specifically for Customer or DJ Business Owner."""
    result = await db.execute(select(User).where(User.phone == data.phone))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=404, detail="Phone number is not registered. Please sign up.")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account suspended. Contact support.")

    # Super Admin cannot bypass TOTP using regular SMS OTP
    if user.role == UserRole.super_admin:
        raise HTTPException(status_code=403, detail="Super Admin must use password and Google Authenticator login.")

    otp = generate_otp()
    expires_at = datetime.utcnow() + timedelta(minutes=10)
    _otp_store[f"login:{data.phone}"] = {"otp": otp, "expires_at": expires_at, "user_id": str(user.id)}

    background_tasks.add_task(_send_sms_otp, data.phone, otp)

    resp = {
        "message": f"Verification OTP sent to {data.phone}",
        "role": user.role.value if hasattr(user.role, 'value') else str(user.role),
    }
    if settings.ENVIRONMENT == "development":
        resp["debug_otp"] = otp

    return resp


@router.post("/login-otp/verify", response_model=LoginResponseSchema)
async def verify_login_otp(data: OTPLoginVerifySchema, db: AsyncSession = Depends(get_db)):
    """Verify phone OTP and authenticate Customer or DJ Business Owner."""
    key = f"login:{data.phone}"
    stored = _otp_store.get(key)
    if not stored:
        raise HTTPException(status_code=400, detail="OTP not found or expired. Request a new one.")

    if datetime.utcnow() > stored["expires_at"]:
        _otp_store.pop(key, None)
        raise HTTPException(status_code=400, detail="OTP expired. Request a new one.")

    if stored["otp"] != data.otp.strip():
        raise HTTPException(status_code=400, detail="Incorrect OTP. Please try again.")

    # Successful verification
    _otp_store.pop(key, None)
    result = await db.execute(select(User).where(User.phone == data.phone))
    user = result.scalar_one_or_none()

    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive")

    user.last_login = datetime.utcnow()
    user.is_phone_verified = True
    await db.commit()

    token_data = {"sub": str(user.id), "role": user.role.value if hasattr(user.role, 'value') else str(user.role)}
    return LoginResponseSchema(
        access_token=create_access_token(token_data),
        refresh_token=create_refresh_token(token_data),
        user=UserResponseSchema.from_orm(user),
    )


@router.post("/send-otp")
async def send_otp(data: OTPSendSchema, background_tasks: BackgroundTasks):
    otp = generate_otp()
    expires_at = datetime.utcnow() + timedelta(minutes=10)
    _otp_store[data.phone] = {"otp": otp, "expires_at": expires_at}

    # In production: send via SMS provider
    background_tasks.add_task(_send_sms_otp, data.phone, otp)

    # During development, return OTP in response (REMOVE IN PRODUCTION)
    response = {"message": "OTP sent successfully"}
    if settings.ENVIRONMENT == "development":
        response["debug_otp"] = otp  # type: ignore

    return response


async def _send_sms_otp(phone: str, otp: str):
    """Send OTP via SMS - integrate with SMS provider."""
    # TODO: Integrate with Fast2SMS, MSG91, or Twilio
    print(f"[SMS] Sending OTP {otp} to {phone}")


@router.post("/verify-otp")
async def verify_otp(data: OTPVerifySchema, db: AsyncSession = Depends(get_db)):
    stored = _otp_store.get(data.phone)
    if not stored:
        raise HTTPException(status_code=400, detail="OTP not found. Request a new one.")

    if datetime.utcnow() > stored["expires_at"]:
        _otp_store.pop(data.phone, None)
        raise HTTPException(status_code=400, detail="OTP expired. Request a new one.")

    if stored["otp"] != data.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    _otp_store.pop(data.phone, None)

    # Mark user phone as verified
    result = await db.execute(select(User).where(User.phone == data.phone))
    user = result.scalar_one_or_none()
    if user:
        user.is_phone_verified = True
        user.is_verified = True
        await db.commit()

    return {"message": "Phone verified successfully", "verified": True}


@router.post("/refresh", response_model=TokenSchema)
async def refresh_token(data: TokenRefreshSchema, db: AsyncSession = Depends(get_db)):
    payload = decode_token(data.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user_id = payload.get("sub")
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found")

    token_data = {"sub": str(user.id), "role": user.role}
    return TokenSchema(
        access_token=create_access_token(token_data),
        refresh_token=create_refresh_token(token_data),
    )


@router.get("/me", response_model=UserResponseSchema)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/logout")
async def logout():
    # JWT stateless - client deletes tokens. For production use Redis blacklist.
    return {"message": "Logged out successfully"}

