import pytest
from app.utils.security import hash_password, verify_password, create_access_token, decode_token, generate_booking_number, generate_slug

def test_password_hashing():
    pwd = "secretpassword123"
    hashed = hash_password(pwd)
    assert verify_password(pwd, hashed) is True
    assert verify_password("wrongpassword", hashed) is False

def test_jwt_token_creation_and_decoding():
    data = {"sub": "user-uuid-123", "role": "customer"}
    token = create_access_token(data)
    payload = decode_token(token)
    assert payload is not None
    assert payload["sub"] == "user-uuid-123"
    assert payload["role"] == "customer"

def test_booking_number_format():
    num1 = generate_booking_number()
    num2 = generate_booking_number()
    assert num1.startswith("DJW-")
    assert num2.startswith("DJW-")
    assert num1 != num2

def test_slug_generation():
    slug1 = generate_slug("DJ Rockers Sound & Lights")
    assert slug1 == "dj-rockers-sound-lights"
    slug2 = generate_slug("DJ Rohan", "1234")
    assert slug2 == "dj-rohan-1234"

