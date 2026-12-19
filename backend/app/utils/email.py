import asyncio
from email.message import EmailMessage
import smtplib
import ssl
import httpx
from app.config import settings


def _send_smtp_sync(to_email: str, subject: str, text_body: str, html_body: str) -> None:
    """Send an email synchronously via configured SMTP server (e.g. Gmail App Password)."""
    from_email = settings.EMAILS_FROM_EMAIL or settings.SMTP_USER
    from_name = settings.EMAILS_FROM_NAME or settings.APP_NAME

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = f"{from_name} <{from_email}>" if from_name else from_email
    msg["To"] = to_email
    msg.set_content(text_body)
    msg.add_alternative(html_body, subtype="html")

    context = ssl.create_default_context()
    if settings.SMTP_PORT == 465:
        with smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15, context=context) as server:
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
    else:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
            server.ehlo()
            server.starttls(context=context)
            server.ehlo()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)


async def _send_via_brevo_api(
    api_key: str,
    from_email: str,
    from_name: str,
    to_email: str,
    subject: str,
    text_body: str,
    html_body: str,
) -> None:
    """Send transactional email via Brevo HTTPS REST API (port 443)."""
    payload = {
        "sender": {"name": from_name or "Book My DJ", "email": from_email},
        "to": [{"email": to_email}],
        "subject": subject,
        "textContent": text_body,
        "htmlContent": html_body,
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.post(
            "https://api.brevo.com/v3/smtp/email",
            headers={
                "api-key": api_key,
                "accept": "application/json",
                "content-type": "application/json",
            },
            json=payload,
        )
    if response.status_code >= 400:
        raise RuntimeError(f"Brevo API error {response.status_code}: {response.text}")


async def send_otp_email(to_email: str, otp: str, purpose: str = "login") -> bool:
    """Send a 6-digit verification OTP to the user's email address.

    Prefers Brevo HTTPS API when BREVO_API_KEY is set, falling back to SMTP.
    Returns True when sent via a provider, or False when running locally without email config.
    Raises RuntimeError if unconfigured in production or delivery fails.
    """
    action_label = "Email Verification" if purpose == "verify" else "Login Verification"
    subject = f"{otp} is your {settings.APP_NAME} {action_label} Code"

    text_body = (
        f"Hello,\n\n"
        f"Your {settings.APP_NAME} {action_label.lower()} code is: {otp}\n\n"
        f"This code expires in 10 minutes. Do not share it with anyone.\n"
    )
    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #111318; color: #ffffff; border-radius: 16px;">
      <h2 style="margin: 0 0 12px; color: #F72568;">{settings.APP_NAME}</h2>
      <p style="margin: 0 0 16px; color: #D1D5DB; font-size: 14px;">
        Use the 6-digit code below to complete your {action_label.lower()}:
      </p>
      <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 16px; background: #171A22; border: 1px solid #30323B; border-radius: 12px; color: #ffffff;">
        {otp}
      </div>
      <p style="margin: 16px 0 0; color: #9CA3AF; font-size: 12px;">
        This OTP expires in 10 minutes. If you did not request this code, you can ignore this email.
      </p>
    </div>
    """

    brevo_key = (settings.BREVO_API_KEY or "").strip()
    smtp_user = (settings.SMTP_USER or "").strip()
    smtp_password = (settings.SMTP_PASSWORD or "").strip()
    from_email = (settings.EMAILS_FROM_EMAIL or smtp_user).strip()
    from_name = (settings.EMAILS_FROM_NAME or settings.APP_NAME).strip()

    if brevo_key:
        await _send_via_brevo_api(brevo_key, from_email, from_name, to_email, subject, text_body, html_body)
        return True

    if smtp_user and smtp_password:
        await asyncio.to_thread(_send_smtp_sync, to_email, subject, text_body, html_body)
        return True

    if settings.ENVIRONMENT == "development":
        print(f"[EMAIL DEV] OTP for {to_email} ({purpose}): {otp}")
        return False

    raise RuntimeError("BREVO_API_KEY or SMTP credentials are not configured on the server.")
