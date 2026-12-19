"""
Seed script for DJ Wale Marketplace
Populates initial verified DJ vendors, equipment, packages, and portfolio items across India.
"""
import asyncio
import uuid
from decimal import Decimal
from datetime import date, time
from app.database import AsyncSessionLocal, create_tables
from app.models.user import User, UserRole
from app.models.vendor import (
    VendorProfile, VendorStatus, VendorEquipment, VendorPackage,
    VendorPortfolio, VendorServiceArea, MediaType
)
from app.utils.security import hash_password, generate_slug

SAMPLE_VENDORS = [
    {
        "full_name": "Rohan Jena",
        "phone": "+919876543210",
        "email": "rohan.jena@djwale.com",
        "business_name": "DJ Rohan Sound & Bass",
        "city": "Bhubaneswar",
        "state": "Odisha",
        "address": "Saheed Nagar, Near Durga Mandap",
        "pin_code": "751007",
        "latitude": 20.2961,
        "longitude": 85.8245,
        "experience_years": 8,
        "starting_price": Decimal("18000.00"),
        "average_rating": 4.9,
        "total_reviews": 42,
        "total_bookings": 68,
        "is_verified": True,
        "description": "Premium wedding & festival DJ sound setup specializing in Odia, Hindi Bollywood, and EDM bass. Equipped with JBL SRX line arrays, Martin moving heads, and Pioneer CDJ consoles.",
        "event_types": ["Wedding", "Reception", "Birthday Party", "College Fest", "Religious Events"],
        "languages": ["Odia", "Hindi", "English"],
        "equipment": [
            {"name": "JBL SRX828SP Dual 18-inch Subwoofers", "brand": "JBL", "model": "SRX828SP", "quantity": 4, "is_included": True},
            {"name": "JBL VRX932LAP Line Array Tops", "brand": "JBL", "model": "VRX932LAP", "quantity": 6, "is_included": True},
            {"name": "Pioneer DJ CDJ-3000 & DJM-900NXS2", "brand": "Pioneer", "model": "CDJ-3000", "quantity": 1, "is_included": True},
            {"name": "Sharpy 7R 230W Beam Moving Heads", "brand": "Clay Paky", "model": "Sharpy 7R", "quantity": 8, "is_included": True},
            {"name": "P3.91 Outdoor LED Video Wall (12x8 ft)", "brand": "Absen", "model": "P3.91", "quantity": 1, "is_included": False, "rental_price": Decimal("12000.00")},
            {"name": "Antari Z-1500 II Heavy Fog Machine", "brand": "Antari", "model": "Z-1500", "quantity": 2, "is_included": False, "rental_price": Decimal("2500.00")},
        ],
        "packages": [
            {"name": "Silver Wedding Sound", "price": Decimal("18000.00"), "duration_hours": 4, "description": "2x JBL Subwoofers, 4x Line array tops, basic LED washes, DJ mixing console.", "travel_charges": Decimal("0")},
            {"name": "Gold Royal Barat & Stage Setup", "price": Decimal("35000.00"), "duration_hours": 6, "description": "4x Subwoofers, 6x Array tops, 8x Moving heads, fog effects, custom Bollywood & Odia music set.", "travel_charges": Decimal("1500.00")},
        ],
        "portfolio": [
            {"title": "Royal Palace Wedding Reception", "media_type": MediaType.photo, "url": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80", "event_type": "Wedding"},
            {"title": "Bhubaneswar College Fest EDM Night", "media_type": MediaType.photo, "url": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80", "event_type": "College Fest"},
        ],
    },
    {
        "full_name": "Amitabh Roy",
        "phone": "+919812345678",
        "email": "amitabh@djwale.com",
        "business_name": "Roy Sonic Beats & LED Wall",
        "city": "Kolkata",
        "state": "West Bengal",
        "address": "Salt Lake Sector V",
        "pin_code": "700091",
        "latitude": 22.5726,
        "longitude": 88.3639,
        "experience_years": 10,
        "starting_price": Decimal("22000.00"),
        "average_rating": 4.8,
        "total_reviews": 56,
        "total_bookings": 92,
        "is_verified": True,
        "description": "Kolkata's most booked corporate & wedding entertainment company. High fidelity RCF active sound systems, lasers, and stage trussing.",
        "event_types": ["Wedding", "Corporate Event", "Private Parties", "Anniversary"],
        "languages": ["Bengali", "Hindi", "English"],
        "equipment": [
            {"name": "RCF HDL 20-A Active Line Array", "brand": "RCF", "model": "HDL 20-A", "quantity": 8, "is_included": True},
            {"name": "RCF SUB 8006-AS Dual 18-inch Sub", "brand": "RCF", "model": "SUB 8006-AS", "quantity": 4, "is_included": True},
            {"name": "Pioneer XDJ-XZ All-in-One Console", "brand": "Pioneer", "model": "XDJ-XZ", "quantity": 1, "is_included": True},
        ],
        "packages": [
            {"name": "Corporate Gala Dinner Rig", "price": Decimal("22000.00"), "duration_hours": 4, "description": "High speech clarity acoustic tops, subtle ambient lighting, cordless mic setups.", "travel_charges": Decimal("0")},
            {"name": "Grand Sangeet & Barat Celebration", "price": Decimal("42000.00"), "duration_hours": 6, "description": "Full festival line array rig, 12x moving lights, CO2 blasters.", "travel_charges": Decimal("2000.00")},
        ],
        "portfolio": [
            {"title": "Salt Lake Corporate Summit Gala", "media_type": MediaType.photo, "url": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80", "event_type": "Corporate Event"},
        ],
    },
    {
        "full_name": "Vikram Malhotra",
        "phone": "+919911223344",
        "email": "vikram@djwale.com",
        "business_name": "Malhotra Wedding DJ & Visuals",
        "city": "Delhi",
        "state": "Delhi",
        "address": "Connaught Place",
        "pin_code": "110001",
        "latitude": 28.6139,
        "longitude": 77.2090,
        "experience_years": 12,
        "starting_price": Decimal("28000.00"),
        "average_rating": 5.0,
        "total_reviews": 84,
        "total_bookings": 140,
        "is_verified": True,
        "description": "Celebrity wedding DJ setup in Delhi NCR. Unmatched sound clarity, Punjabi dhol synchronization, massive LED walls, and cold pyrotechnics.",
        "event_types": ["Wedding", "Reception", "Engagement", "Birthday Party"],
        "languages": ["Punjabi", "Hindi", "English"],
        "equipment": [
            {"name": "d&b audiotechnik V-Series Array", "brand": "d&b", "model": "V8", "quantity": 6, "is_included": True},
            {"name": "Pioneer DDJ-FLX10 4-Channel Controller", "brand": "Pioneer", "model": "DDJ-FLX10", "quantity": 1, "is_included": True},
        ],
        "packages": [
            {"name": "Delhi High-Voltage Barat", "price": Decimal("28000.00"), "duration_hours": 4, "description": "Heavy bass mobile trolley sound with battery backup.", "travel_charges": Decimal("0")},
            {"name": "Luxury Destination Wedding", "price": Decimal("65000.00"), "duration_hours": 8, "description": "Complete arena setup, P2.5 HD LED Wall, 16 moving heads, pyro spark machines.", "travel_charges": Decimal("5000.00")},
        ],
        "portfolio": [
            {"title": "Grand Farmhouse Wedding Night", "media_type": MediaType.photo, "url": "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80", "event_type": "Wedding"},
        ],
    },
]

async def seed():
    print("[Seed] Initializing tables...")
    await create_tables()

    async with AsyncSessionLocal() as db:
        # Create Admin Account if not exists
        from sqlalchemy import select
        admin_q = await db.execute(select(User).where(User.phone == "+919999999999"))
        if not admin_q.scalar_one_or_none():
            admin_user = User(
                id=uuid.uuid4(),
                full_name="Platform Administrator",
                phone="+919999999999",
                email="admin@djwale.com",
                password_hash=hash_password("admin12345"),
                role=UserRole.admin,
                is_active=True,
                is_verified=True,
                is_phone_verified=True,
            )
            db.add(admin_user)
            print("[Seed] Created default admin: +919999999999 / admin12345")

        for vdata in SAMPLE_VENDORS:
            user_check = await db.execute(select(User).where(User.phone == vdata["phone"]))
            if user_check.scalar_one_or_none():
                continue

            # Create User
            vendor_user = User(
                id=uuid.uuid4(),
                full_name=vdata["full_name"],
                phone=vdata["phone"],
                email=vdata["email"],
                password_hash=hash_password("vendor12345"),
                role=UserRole.vendor,
                is_active=True,
                is_verified=True,
                is_phone_verified=True,
            )
            db.add(vendor_user)
            await db.flush()

            # Create Profile
            slug = generate_slug(vdata["business_name"])
            profile = VendorProfile(
                id=uuid.uuid4(),
                user_id=vendor_user.id,
                business_name=vdata["business_name"],
                slug=slug,
                owner_name=vdata["full_name"],
                description=vdata["description"],
                experience_years=vdata["experience_years"],
                city=vdata["city"],
                state=vdata["state"],
                address=vdata["address"],
                pin_code=vdata["pin_code"],
                latitude=vdata["latitude"],
                longitude=vdata["longitude"],
                status=VendorStatus.approved,
                is_verified=vdata["is_verified"],
                average_rating=vdata["average_rating"],
                total_reviews=vdata["total_reviews"],
                total_bookings=vdata["total_bookings"],
                starting_price=vdata["starting_price"],
                instant_booking_enabled=True,
                phone_visible=True,
                whatsapp_visible=True,
                languages=vdata["languages"],
                event_types=vdata["event_types"],
            )
            db.add(profile)
            await db.flush()

            # Service Area
            area = VendorServiceArea(
                id=uuid.uuid4(),
                vendor_id=profile.id,
                city=vdata["city"],
                state=vdata["state"],
                pin_code=vdata["pin_code"],
                latitude=vdata["latitude"],
                longitude=vdata["longitude"],
                radius_km=40.0,
            )
            db.add(area)

            # Equipment
            for eq in vdata["equipment"]:
                item = VendorEquipment(
                    id=uuid.uuid4(),
                    vendor_id=profile.id,
                    name=eq["name"],
                    brand=eq.get("brand"),
                    model=eq.get("model"),
                    quantity=eq["quantity"],
                    is_included=eq["is_included"],
                    rental_price=eq.get("rental_price"),
                    is_available=True,
                )
                db.add(item)

            # Packages
            for pkg in vdata["packages"]:
                p = VendorPackage(
                    id=uuid.uuid4(),
                    vendor_id=profile.id,
                    name=pkg["name"],
                    description=pkg["description"],
                    price=pkg["price"],
                    duration_hours=pkg["duration_hours"],
                    travel_charges=pkg["travel_charges"],
                    is_active=True,
                )
                db.add(p)

            # Portfolio
            for port in vdata["portfolio"]:
                pf = VendorPortfolio(
                    id=uuid.uuid4(),
                    vendor_id=profile.id,
                    title=port["title"],
                    media_type=port["media_type"],
                    url=port["url"],
                    event_type=port["event_type"],
                )
                db.add(pf)

            print(f"[Seed] Created verified DJ: {vdata['business_name']} ({vdata['city']})")

        await db.commit()
    print("[Seed] Seeding completed successfully!")

if __name__ == "__main__":
    asyncio.run(seed())

