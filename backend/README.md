# DJ Wale Backend

FastAPI backend for the DJ Wale Pan-India DJ Booking Marketplace.

## Quick Start

```bash
cd backend

# 1. Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Mac/Linux

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment
copy .env.example .env
# Edit .env with your credentials

# 4. Start PostgreSQL and Redis locally (or use Docker)
# docker-compose up -d

# 5. Run the server
uvicorn app.main:app --reload --port 8000
```

## API Documentation
Visit http://localhost:8000/docs for interactive Swagger UI.

## Environment Variables
See `.env.example` for all required variables.

## Database
Uses PostgreSQL with async SQLAlchemy.
Tables are auto-created on startup in development mode.
Use Alembic for production migrations.

## Key Integrations
- **Razorpay**: Payment processing (test mode supported)
- **Cloudinary**: Media uploads
- **Google Maps**: Location services
- **Firebase**: Push notifications

