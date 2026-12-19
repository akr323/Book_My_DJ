# 🎧 DJ Wale – Pan-India DJ Booking Marketplace

[![Next.js](https://img.shields.io/badge/Next.js-16.4.4-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis)](https://redis.io/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?logo=tailwindcss)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)](https://www.docker.com/)

**DJ Wale** is an Indian B2B/B2C marketplace connecting event organizers, wedding planners, festival directors, and party hosts with verified professional DJs, sound engineers, lighting technicians, and sound equipment vendors across India.

---

## 🚀 Key Platform Features

- **Public Marketplace & DJ Discovery:**
  - Fast search with Haversine spherical geo-distance calculation.
  - Interactive DJ profiles showcasing equipment inventory (brand, model, wattage), service packages, photo/video portfolios, and real-time availability calendars.
  - Side-by-side equipment comparison matrix for up to 4 DJs.
- **Transactional Booking & Payment:**
  - 10-minute temporary slot lock during checkout to prevent double-booking.
  - Razorpay payment gateway integration with 20% advance booking lock and 80% on-site event balance.
- **DJ Owner Operations Portal:**
  - Inventory management (sound systems, mixers, lasers, fog machines).
  - Service packages, calendar availability, and financial earnings statements.
  - Booking management with customer contact triggers (**Call**, **WhatsApp**, **Email**) and turn-by-turn **Google Maps navigation** to event venues.
- **Super Admin & Admin Operations:**
  - Complete searchable directories and multi-section dossiers for DJ Owners and Customers.
  - Administrator promotion with a **19-point granular permission matrix**.
  - Mandatory Google Authenticator TOTP multi-factor authentication for Super Admin.
  - Platform-wide financial reporting, commission adjustments, and security audit logs.
- **Visual Design:**
  - Premium **Spotify Dark Theme** (`#07090C` background, `#101214` / `#171B20` surfaces, `#292F35` subtle borders, `#1ED760` electric green accents).
  - Trilingual localization: English (`en`), Hindi (`hi`), and Odia (`or`).

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, Lucide React, Zustand |
| **Backend** | Python 3.11, FastAPI, SQLAlchemy 2.0 (AsyncIO), AsyncPG, Pydantic v2, Uvicorn |
| **Database** | PostgreSQL 16 (Relational DB with UUID primary keys) |
| **Cache & Real-time** | Redis 7 (PubSub & Caching) |
| **Authentication** | PyJWT, Passlib (Bcrypt), PyOTP (Google Authenticator TOTP) |
| **Payments** | Razorpay Python SDK |
| **Deployment** | Docker & Docker Compose (Multi-stage builds) |

---

## 📦 Quick Start with Docker Compose (Recommended)

The easiest way to run the entire DJ Wale platform locally is with Docker Compose.

### 1. Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.
- Git.

### 2. Clone and Launch
```bash
# Clone the repository
git clone <repository-url>
cd "Book MY DJ"

# Launch all services in background
docker compose up -d
```

### 3. Verify Running Services
```bash
docker ps
```
You should see all 4 containers healthy:
- `djwale-frontend`: `http://localhost:3000`
- `djwale-backend`: `http://localhost:8000` (API Docs: `http://localhost:8000/docs`)
- `djwale-db`: PostgreSQL 16 on port `5432`
- `djwale-redis`: Redis 7 on port `6379`

### 4. Seed Database (Initial Setup)
If running against a clean database, seed realistic Indian DJ profiles and initial admin accounts:
```bash
docker exec -it djwale-backend python seed_data.py
```

---

## 💻 Manual Local Development Setup (Without Docker)

### 1. Prerequisites
- Python 3.11+
- Node.js 20+ and npm
- PostgreSQL 16 running on `localhost:5432` with a database named `djwale`
- Redis running on `localhost:6379`

### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start backend server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
API documentation will be available at `http://localhost:8000/docs`.

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Next.js development server
npm run dev
```
The frontend will be available at `http://localhost:3000`.

---

## ⚙️ Environment Variables Configuration

### Backend Configuration (`backend/.env` or Docker Compose environment):
| Variable | Description | Default |
|---|---|---|
| `ENVIRONMENT` | Runtime environment (`development` / `production`) | `development` |
| `BACKEND_URL` | Public backend address | `http://localhost:8000` |
| `FRONTEND_URL` | Allowed frontend origin for CORS | `http://localhost:3000` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql+asyncpg://postgres:password@db:5432/djwale` |
| `REDIS_URL` | Redis connection string | `redis://redis:6379/0` |
| `SECRET_KEY` | Cryptographic secret for JWT signing | *(32-byte secret)* |
| `COMMISSION_RATE` | Platform commission percentage | `10.0` |
| `ADVANCE_PERCENTAGE` | Advance percentage required for booking | `20.0` |
| `BOOKING_LOCK_MINUTES`| Checkout slot lock duration | `10` |
| `MEDIA_DIR` | Local directory for media storage | `/app/media` |
| `RAZORPAY_KEY_ID` | Razorpay API key ID | `""` |
| `RAZORPAY_KEY_SECRET` | Razorpay API secret key | `""` |

### Frontend Configuration (`frontend/.env`):
| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Public API endpoint for browser calls | `http://localhost:8000` |
| `INTERNAL_API_URL` | Internal backend address for Next.js SSR & proxy rewrites | `http://backend:8000` |
| `PORT` | Next.js server port | `3000` |

---

## 🏗️ Architecture & Zero-CORS Proxy

The frontend uses Next.js internal rewrites in `next.config.ts`:
```typescript
async rewrites() {
  const backendUrl = process.env.INTERNAL_API_URL || 'http://backend:8000';
  return [
    { source: '/api/:path*', destination: `${backendUrl}/api/:path*` },
    { source: '/media/:path*', destination: `${backendUrl}/media/:path*` },
  ];
}
```
Client-side browser requests target same-origin relative paths (`/api/...`), eliminating cross-origin preflight requests (CORS) and port conflict issues.

---

## 🧪 Running Tests

### Backend Unit Tests:
```bash
docker exec -it djwale-backend pytest tests/ -v
```

### Frontend Typecheck & Build Verification:
```bash
cd frontend
npm run build
```

---

## 📖 Complete Documentation Links

For full architectural deep-dives, database ER diagrams, API schemas, and guidelines for AI coding agents:
- [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) – Complete architecture, schema, APIs, and guidelines for AI agents.
- [CHANGELOG.md](CHANGELOG.md) – Complete chronological history of updates, refactoring, and bug fixes.
- [TASKS.md](TASKS.md) – Current status of completed, in-progress, and planned roadmap items.

