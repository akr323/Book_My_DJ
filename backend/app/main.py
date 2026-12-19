from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncio

from app.config import settings
from app.database import create_tables
from app.routers import auth, djs, bookings, payments, chat, admin, vendor, reviews, super_admin, media


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await create_tables()
    await seed_equipment_categories()
    asyncio.create_task(cleanup_expired_locks())
    yield
    # Shutdown (cleanup if needed)


app = FastAPI(
    title="DJ Wale API",
    description="Pan-India DJ Booking Marketplace API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS Configuration
cors_origins = [o.strip() for o in settings.FRONTEND_URL.split(",") if o.strip()]
for origin in [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://localhost:8000",
]:
    if origin not in cors_origins:
        cors_origins.append(origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_origin_regex=r"^https?:\/\/(localhost|127\.0\.0\.1)(:[0-9]+)?$|^https:\/\/.*\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=86400,
)

# Routers
app.include_router(auth.router)
app.include_router(djs.router)
app.include_router(bookings.router)
app.include_router(payments.router)
app.include_router(chat.router)
app.include_router(admin.router)
app.include_router(super_admin.router)
app.include_router(vendor.router)
app.include_router(reviews.router)
app.include_router(media.router)

# Serve uploaded media files
from fastapi.staticfiles import StaticFiles
from pathlib import Path
import os
_media_dir = Path(os.environ.get("MEDIA_DIR", "/app/media"))
_media_dir.mkdir(parents=True, exist_ok=True)
app.mount("/media", StaticFiles(directory=str(_media_dir), html=False), name="media")


@app.get("/", tags=["Health"])
async def root():
    return {
        "app": "DJ Wale API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "ok"}


async def cleanup_expired_locks():
    """Background task: clean up expired booking locks every 60 seconds."""
    from app.database import AsyncSessionLocal
    from app.models.booking import BookingLock
    from sqlalchemy import update
    from datetime import datetime

    while True:
        await asyncio.sleep(60)
        try:
            async with AsyncSessionLocal() as db:
                await db.execute(
                    update(BookingLock)
                    .where(
                        BookingLock.expires_at < datetime.utcnow(),
                        BookingLock.is_active == True,
                    )
                    .values(is_active=False)
                )
                await db.commit()
        except Exception as e:
            print(f"[Lock Cleanup Error]: {e}")


async def seed_equipment_categories():
    """Seed default equipment categories on startup."""
    from app.database import AsyncSessionLocal
    from app.models.vendor import EquipmentCategory
    from sqlalchemy import select
    import uuid

    categories = [
        {"name": "DJ Sound System", "slug": "dj-sound-system", "icon": "🔊", "sort_order": 1},
        {"name": "Speakers", "slug": "speakers", "icon": "📢", "sort_order": 2},
        {"name": "Amplifiers", "slug": "amplifiers", "icon": "🔌", "sort_order": 3},
        {"name": "DJ Console", "slug": "dj-console", "icon": "🎛️", "sort_order": 4},
        {"name": "Laser Lights", "slug": "laser-lights", "icon": "💫", "sort_order": 5},
        {"name": "LED Wall", "slug": "led-wall", "icon": "📺", "sort_order": 6},
        {"name": "Smoke Machine", "slug": "smoke-machine", "icon": "💨", "sort_order": 7},
        {"name": "Generator", "slug": "generator", "icon": "⚡", "sort_order": 8},
        {"name": "Moving Head Lights", "slug": "moving-head-lights", "icon": "🔦", "sort_order": 9},
        {"name": "Dance Floor", "slug": "dance-floor", "icon": "💃", "sort_order": 10},
        {"name": "DJ Van / Vehicle", "slug": "dj-van", "icon": "🚐", "sort_order": 11},
        {"name": "Truss & Stage Setup", "slug": "truss-stage", "icon": "🎪", "sort_order": 12},
    ]

    async with AsyncSessionLocal() as db:
        for cat in categories:
            existing = await db.execute(
                select(EquipmentCategory).where(EquipmentCategory.slug == cat["slug"])
            )
            if not existing.scalar_one_or_none():
                db.add(EquipmentCategory(id=uuid.uuid4(), **cat))
        await db.commit()

