import bcrypt
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional
import secrets
import hashlib
import hmac
from app.config import settings


def hash_password(password: str) -> str:
    pwd_bytes = password.encode("utf-8")
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(
            plain_password.encode("utf-8"),
            hashed_password.encode("utf-8")
        )
    except Exception:
        return False


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire, "type": "access"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None


def generate_otp() -> str:
    """Generate a 6-digit OTP."""
    return str(secrets.randbelow(900000) + 100000)


def generate_booking_number() -> str:
    """Generate unique booking number like DJW-2024-XXXXXX."""
    from datetime import date
    suffix = secrets.token_hex(3).upper()
    return f"DJW-{date.today().year}-{suffix}"


def verify_razorpay_signature(order_id: str, payment_id: str, signature: str) -> bool:
    """Verify Razorpay payment signature."""
    message = f"{order_id}|{payment_id}"
    expected = hmac.new(
        settings.RAZORPAY_KEY_SECRET.encode(),
        message.encode(),
        hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


def verify_webhook_signature(payload: bytes, signature: str) -> bool:
    """Verify Razorpay webhook signature."""
    expected = hmac.new(
        settings.RAZORPAY_KEY_SECRET.encode(),
        payload,
        hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


def create_mfa_token(data: dict) -> str:
    """Create short-lived (5 min) token during MFA challenge."""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=5)
    to_encode.update({"exp": expire, "type": "mfa_pending"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def generate_totp_secret() -> str:
    """Generate a base32 TOTP secret for Google Authenticator."""
    import pyotp
    return pyotp.random_base32()


def get_totp_uri(secret: str, phone: str, issuer: str = "DJ Wale Platform") -> str:
    """Generate otpauth:// URI for QR Code scanning."""
    import pyotp
    totp = pyotp.TOTP(secret)
    return totp.provisioning_uri(name=phone, issuer_name=issuer)


def verify_totp_code(secret: str, code: str) -> bool:
    """Verify 6-digit TOTP code with 1 time-step drift allowance."""
    import pyotp
    if not secret or not code:
        return False
    totp = pyotp.TOTP(secret)
    return bool(totp.verify(code.strip(), valid_window=1))


def generate_totp_qr_data_url(totp_uri: str) -> str:
    """Generate SVG data URI of the QR code without needing PIL/Pillow."""
    import qrcode
    import qrcode.image.svg
    import urllib.parse

    factory = qrcode.image.svg.SvgPathImage
    img = qrcode.make(totp_uri, image_factory=factory)
    svg_bytes = img.to_string()
    svg_str = svg_bytes.decode("utf-8") if isinstance(svg_bytes, bytes) else str(svg_bytes)
    encoded = urllib.parse.quote(svg_str)
    return f"data:image/svg+xml;utf8,{encoded}"


def generate_slug(name: str, suffix: str = "") -> str:
    """Generate URL-friendly slug from business name."""
    import re
    slug = name.lower().strip()
    slug = re.sub(r'[^\w\s-]', '', slug)
    slug = re.sub(r'[\s_-]+', '-', slug)
    slug = slug.strip('-')
    if suffix:
        slug = f"{slug}-{suffix}"
    return slug

