from urllib.parse import parse_qs, urlencode, urlparse, urlunparse
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.config import settings

# Normalize PostgreSQL URL for asyncpg compatibility (e.g., Neon, Supabase, Render, Railway)
db_url = settings.DATABASE_URL
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql+asyncpg://", 1)
elif db_url.startswith("postgresql://") and not db_url.startswith("postgresql+asyncpg://"):
    db_url = db_url.replace("postgresql://", "postgresql+asyncpg://", 1)

# Parse query parameters so sslmode / pgbouncer flags work cleanly with asyncpg
parsed = urlparse(db_url)
query_params = parse_qs(parsed.query, keep_blank_values=True)
connect_args = {}

sslmode = query_params.pop("sslmode", [None])[0]
pgbouncer = query_params.pop("pgbouncer", [None])[0]
hostname = (parsed.hostname or "").lower()

if sslmode in {"require", "verify-ca", "verify-full"} or "supabase.co" in hostname or "supabase.com" in hostname:
    connect_args["ssl"] = "require"

# Transaction pooler (port 6543 / PgBouncer / Supavisor) does not support asyncpg prepared statement caching
if parsed.port == 6543 or (pgbouncer and pgbouncer.lower() == "true"):
    connect_args["statement_cache_size"] = 0

clean_query = urlencode(query_params, doseq=True)
db_url = urlunparse(parsed._replace(query=clean_query))

engine = create_async_engine(
    db_url,
    echo=settings.DEBUG,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
    connect_args=connect_args,
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncSession:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def create_tables():
    """Create all tables on startup (development only)."""
    async with engine.begin() as conn:
        from app.models import user, vendor, booking, payment, chat, review  # noqa
        await conn.run_sync(Base.metadata.create_all)

