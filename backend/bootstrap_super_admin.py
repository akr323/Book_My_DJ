"""
DJ WALE - One-Time Super Admin Bootstrap CLI
Securely provisions or promotes the platform owner (SUPER_ADMIN).
Prevents repeated bootstrap once a super_admin exists.
"""

import sys
import os
import argparse
import getpass
import uuid
import asyncio

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import select, func
from app.database import AsyncSessionLocal
from app.models.user import User, UserRole
from app.models.chat import AuditLog
from app.utils.security import hash_password


async def check_existing_super_admin(session):
    result = await session.execute(
        select(User).where(User.role == UserRole.super_admin, User.is_active == True)
    )
    return result.scalars().all()


async def bootstrap(phone=None, full_name=None, email=None, password=None, promote_phone=None, auto_confirm=False):
    async with AsyncSessionLocal() as session:
        existing = await check_existing_super_admin(session)
        if existing:
            print("\n" + "=" * 65)
            print("[SECURITY ALERT] A Super Admin already exists on this platform!")
            print(f"   Existing Super Admin count: {len(existing)}")
            print("   Repeated bootstrap is permanently blocked to prevent unauthorized takeover.")
            print("   If you need to manage administrators, log in as the existing Super Admin.")
            print("=" * 65 + "\n")
            sys.exit(1)

        # Mode A: Promote existing user
        if promote_phone:
            result = await session.execute(select(User).where(User.phone == promote_phone))
            user = result.scalar_one_or_none()
            if not user:
                print(f"\n❌ User with phone '{promote_phone}' was not found in the database.\n")
                sys.exit(1)

            print("\n" + "=" * 55)
            print("  DJ WALE – SUPER ADMIN BOOTSTRAP: PROMOTION")
            print("=" * 55)
            print(f"  User ID:      {user.id}")
            print(f"  Full Name:    {user.full_name}")
            print(f"  Phone:        {user.phone}")
            print(f"  Current Role: {user.role.value if hasattr(user.role, 'value') else str(user.role)}")
            print("=" * 55)

            if not auto_confirm:
                confirm = input("\nAre you sure you want to promote this user to SUPER_ADMIN? (yes/no): ").strip().lower()
                if confirm not in ("yes", "y"):
                    print("Operation cancelled. No changes made.")
                    sys.exit(0)

            previous_role = user.role.value if hasattr(user.role, 'value') else str(user.role)
            user.role = UserRole.super_admin
            user.is_active = True

            # Record in immutable AuditLog
            log = AuditLog(
                id=uuid.uuid4(),
                user_id=user.id,
                action="BOOTSTRAP_SUPER_ADMIN",
                resource_type="user",
                resource_id=str(user.id),
                details=f"User {user.phone} ({user.full_name}) promoted from {previous_role} to super_admin via initial CLI bootstrap.",
            )
            session.add(log)
            await session.commit()

            print("\n" + "=" * 55)
            print("[SUCCESS] SUPER ADMIN ASSIGNED SUCCESSFULLY!")
            print("=" * 55)
            print(f"  Owner Phone: {user.phone}")
            print(f"  Role:        SUPER_ADMIN")
            print("  You can now log in at: http://localhost:3000/login")
            print("  Super Admin Dashboard: http://localhost:3000/super-admin/dashboard")
            print("=" * 55 + "\n")
            return

        # Mode B: Create new Super Admin account
        print("\n" + "=" * 55)
        print("  DJ WALE - INITIAL SUPER ADMIN PROVISIONING")
        print("=" * 55)

        if not phone:
            phone = os.getenv("SUPER_ADMIN_PHONE") or input("Enter Super Admin Phone (e.g. +919876543210): ").strip()
        if not full_name:
            full_name = os.getenv("SUPER_ADMIN_NAME") or input("Enter Full Name: ").strip()
        if not email:
            email = os.getenv("SUPER_ADMIN_EMAIL") or input("Enter Email (optional, press Enter to skip): ").strip() or None
        if not password:
            env_pwd = os.getenv("SUPER_ADMIN_PASSWORD")
            if env_pwd:
                password = env_pwd
            else:
                while True:
                    p1 = getpass.getpass("Enter Super Admin Password (min 8 chars): ").strip()
                    if len(p1) < 8:
                        print("Password must be at least 8 characters!")
                        continue
                    p2 = getpass.getpass("Confirm Super Admin Password: ").strip()
                    if p1 != p2:
                        print("Passwords do not match. Try again.")
                        continue
                    password = p1
                    break

        # Check if phone already registered
        res = await session.execute(select(User).where(User.phone == phone))
        if res.scalar_one_or_none():
            print(f"\n❌ Phone '{phone}' already registered. Use --promote-phone to promote an existing account.")
            sys.exit(1)

        new_user = User(
            id=uuid.uuid4(),
            phone=phone,
            email=email,
            full_name=full_name,
            password_hash=hash_password(password),
            role=UserRole.super_admin,
            is_active=True,
            is_verified=True,
            is_phone_verified=True,
        )
        session.add(new_user)
        await session.flush()

        log = AuditLog(
            id=uuid.uuid4(),
            user_id=new_user.id,
            action="BOOTSTRAP_SUPER_ADMIN",
            resource_type="user",
            resource_id=str(new_user.id),
            details=f"New super_admin {new_user.phone} ({new_user.full_name}) created via initial CLI bootstrap.",
        )
        session.add(log)
        await session.commit()

        print("\n" + "=" * 55)
        print("✅ SUCCESS: NEW SUPER ADMIN ACCOUNT CREATED!")
        print("=" * 55)
        print(f"  Owner Phone: {new_user.phone}")
        print(f"  Owner Name:  {new_user.full_name}")
        print(f"  Role:        SUPER_ADMIN")
        print("  You can now log in at: http://localhost:3000/login")
        print("  Super Admin Dashboard: http://localhost:3000/super-admin/dashboard")
        print("=" * 55 + "\n")


def main():
    parser = argparse.ArgumentParser(description="DJ Wale Super Admin Bootstrap")
    parser.add_argument("--promote-phone", help="Phone number of existing registered user to promote as Super Admin")
    parser.add_argument("--phone", help="Phone number for new Super Admin")
    parser.add_argument("--name", help="Full name for new Super Admin")
    parser.add_argument("--email", help="Email for new Super Admin")
    parser.add_argument("--yes", "-y", action="store_true", help="Auto-confirm promotion without interactive prompt")
    args = parser.parse_args()

    asyncio.run(
        bootstrap(
            phone=args.phone,
            full_name=args.name,
            email=args.email,
            promote_phone=args.promote_phone,
            auto_confirm=args.yes,
        )
    )


if __name__ == "__main__":
    main()

