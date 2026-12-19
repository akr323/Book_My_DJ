# DJ Wale – Complete AI Project Handoff & Technical Architecture Context

> **Audience:** Senior Software Engineers, Systems Architects, and Autonomous AI Coding Agents.  
> **Purpose:** Comprehensive source of truth detailing the architecture, database schema, APIs, frontend pages, business rules, design system, and operational commands for the **DJ Wale** marketplace.  
> **Rule for AI Agents:** Read this document first before inspecting or modifying code. Do NOT perform unnecessary full-codebase scans.

---

## 1. Project Overview and Purpose

**DJ Wale** is a full-stack, pan-India B2B/B2C marketplace platform connecting event organizers, couples, festival planners, and party hosts with verified professional DJs, sound engineers, lighting technicians, and audio-visual equipment vendors.

### Core Value Propositions:
- **For Customers:** Discover verified local DJs with transparent pricing, side-by-side audio/visual equipment comparison, real-time availability check, 20% advance booking lock, and in-app messaging.
- **For DJ Owners / Vendors:** Complete operations dashboard to manage equipment inventories, service packages, calendar availability, booking requests, financial statements, customer contact tools (Call, WhatsApp, Email), and turn-by-turn venue navigation.
- **For Platform Admins:** Role-based operations for vendor KYC approval/rejection, booking mediation, commission monitoring, and dispute resolution.
- **For Super Admins (Platform Owners):** Total control over the platform, complete searchable directories of DJ Owners and Customers, admin promotion and suspension, a 19-point granular permission matrix, platform-wide financial audit logs, and mandatory Google Authenticator TOTP 2FA.

---

## 2. Complete Technology Stack

| Layer | Technologies & Libraries | Version / Details |
|---|---|---|
| **Frontend Framework** | Next.js (App Router, Turbopack) | `16.4.4` |
| **UI Library** | React, React DOM | `19.3.0` |
| **Language (Frontend)** | TypeScript | `^5.0.0` |
| **Styling & Design System** | Tailwind CSS (v4), `@tailwindcss/postcss` | `^4.3.3` (Spotify Dark Aesthetic) |
| **Icons** | Lucide React | `^1.66.0` |
| **Client State Management** | Zustand (Persistent local storage) | `^5.0.16` |
| **Class Utilities** | `clsx`, `tailwind-merge` | `^2.1.1`, `^3.7.0` |
| **Backend Framework** | Python FastAPI, Starlette | `3.11`, FastAPI `^0.110.0` |
| **ASGI Web Server** | Uvicorn (Workers, AsyncIO) | `^0.28.0` |
| **Database & ORM** | PostgreSQL 16, SQLAlchemy 2.0 (AsyncIO), AsyncPG | `postgresql:16`, `asyncpg ^0.29.0` |
| **Cache & Real-time PubSub** | Redis 7, `redis-py` (AsyncIO) | `redis:7-alpine`, `redis ^5.0.3` |
| **Authentication & Crypto** | PyJWT, Passlib (Bcrypt), PyOTP, Cryptography | JWT HS256, TOTP RFC 6238 |
| **Data Validation** | Pydantic v2, `pydantic-settings` | `^2.6.0` |
| **Payment Gateway** | Razorpay Python SDK | `^1.4.1` |
| **Containerization** | Docker, Docker Compose (Multi-stage builds) | Engine `24+`, Compose `v2` |

---

## 3. System Architecture & Container Topology

The application is deployed as a set of coordinated containerized services connected via an internal bridge network (`djwale-network`):

```
                                  [ Browser / Client ]
                                           │
                        HTTP :3000         │        HTTP :8000 (Optional direct)
                                           ▼
                    ┌──────────────────────────────────────────────┐
                    │       djwale-frontend (Next.js 16)           │
                    │  - Server-Side Rendering & Turbopack         │
                    │  - Internal Reverse Proxy (/api, /media)     │
                    └──────────────────────┬───────────────────────┘
                                           │ Internal Network
                                           ▼ (http://backend:8000)
                    ┌──────────────────────────────────────────────┐
                    │        djwale-backend (FastAPI / ASGI)       │
                    │  - REST API & WebSocket Server               │
                    │  - Authentication, RBAC, TOTP MFA            │
                    │  - Business Logic & Geo-Distance Calculation │
                    └──────────────┬────────────────┬──────────────┘
                                   │                │
                        AsyncPG    │                │ Redis Async
                                   ▼                ▼
                    ┌────────────────────┐   ┌─────────────────────┐
                    │     djwale-db      │   │     djwale-redis    │
                    │   PostgreSQL 16    │   │       Redis 7       │
                    │ (Volume: pgdata)   │   │ (PubSub & Caching)  │
                    └────────────────────┘   └─────────────────────┘
```

### Next.js Internal Reverse Proxy (Zero-CORS Architecture)
To eliminate CORS preflight overhead, Windows IPv6/IPv4 `::1` vs `127.0.0.1` conflicts, and firewall blocks:
- `frontend/next.config.ts` includes native `rewrites()`:
  - `/api/:path*` ➔ `http://backend:8000/api/:path*`
  - `/media/:path*` ➔ `http://backend:8000/media/:path*`
- `frontend/src/lib/api.ts` makes browser calls using relative paths (`/api/...`), ensuring requests are same-origin. Direct calls to port 8000 remain supported for automated testing and tools.

---

## 4. Frontend Architecture & Folder Structure

```
frontend/
├── Dockerfile                   # Multi-stage production build (node:20-alpine)
├── next.config.ts               # Next.js config with internal reverse proxy rewrites
├── package.json                 # Dependencies (React 19, Next 16, Tailwind 4, Zustand)
├── tsconfig.json                # TypeScript compiler config with path aliases (@/*)
├── public/                      # Static assets, logos, and illustrations
└── src/
    ├── app/                     # Next.js App Router (File-system based routes)
    │   ├── layout.tsx           # Global root layout (Font, Theme, Navbar, Footer)
    │   ├── globals.css          # Tailwind CSS v4 variables & custom scrollbars
    │   ├── page.tsx             # Public Landing / Home Page
    │   ├── explore/
    │   │   ├── page.tsx         # DJ Discovery page with filters & geo-search
    │   │   └── [city]/page.tsx  # City-specific landing (SEO-optimized)
    │   ├── dj/[slug]/page.tsx   # Public DJ Profile (Gear, packages, calendar)
    │   ├── compare/page.tsx     # Side-by-side DJ equipment comparison matrix
    │   ├── booking/checkout/page.tsx # 3-step checkout with 20% advance & date lock
    │   ├── login/page.tsx       # Phone + password login & TOTP MFA modal
    │   ├── register/page.tsx    # Customer registration with OTP verification
    │   ├── vendor/register/page.tsx # Vendor onboarding application
    │   ├── (customer)/          # Customer Protected Route Group
    │   │   └── customer/
    │   │       ├── dashboard/page.tsx   # Customer overview & metrics
    │   │       ├── bookings/page.tsx    # Booking history & cancellation modal
    │   │       ├── favorites/page.tsx   # Shortlisted DJs wishlist
    │   │       └── messages/page.tsx    # Real-time WebSocket messaging interface
    │   ├── (vendor)/            # DJ Owner Protected Route Group
    │   │   └── vendor/
    │   │       ├── dashboard/page.tsx   # Vendor metrics & quick actions
    │   │       ├── bookings/page.tsx    # Bookings list with status tabs
    │   │       ├── bookings/[id]/page.tsx # Booking dossier, customer contact, Google Maps
    │   │       ├── equipment/page.tsx   # Equipment inventory CRUD
    │   │       ├── packages/page.tsx    # Package pricing & gear bundler CRUD
    │   │       ├── availability/page.tsx# Monthly availability calendar toggle
    │   │       ├── earnings/page.tsx    # Financial payouts & commission statements
    │   │       └── media-studio/page.tsx# Photo & video gallery upload studio
    │   ├── (admin)/             # Admin & Super Admin Protected Route Group
    │   │   ├── admin/
    │   │   │   ├── dashboard/page.tsx   # Admin operational dashboard
    │   │   │   ├── vendors/page.tsx     # Vendor moderation queue
    │   │   │   ├── bookings/page.tsx    # Platform booking oversight
    │   │   │   └── commissions/page.tsx # Platform commission rate control
    │   │   └── super-admin/
    │   │       ├── dashboard/page.tsx   # Super Admin command center (Clickable metrics)
    │   │       ├── dj-owners/page.tsx   # Complete DJ Owner searchable directory
    │   │       ├── dj-owners/[id]/page.tsx # 7-Section DJ Owner master dossier
    │   │       ├── customers/page.tsx   # Complete Customer searchable directory
    │   │       ├── customers/[id]/page.tsx # Customer master dossier & status control
    │   │       ├── admin-management/page.tsx # Promote, invite, and audit admins
    │   │       └── admins/[id]/page.tsx # 19-point granular permissions matrix
    │   └── (informational)/     # Public Informational Pages
    │       ├── about/page.tsx
    │       ├── become-a-partner/page.tsx
    │       ├── contact/page.tsx
    │       ├── faq/page.tsx
    │       ├── how-it-works/page.tsx
    │       ├── terms/page.tsx
    │       └── privacy-policy/page.tsx
    ├── components/
    │   ├── common/
    │   │   ├── Navbar.tsx       # Universal responsive navbar with role switcher
    │   │   ├── Footer.tsx       # Universal footer with language selector
    │   │   └── SearchBar.tsx    # Smart city, date, and genre search bar
    │   ├── dj/
    │   │   └── DJCard.tsx       # Reusable DJ preview card with price & badges
    │   └── homepage/
    │       └── HomePage.tsx     # Interactive hero, featured DJs, categories
    ├── lib/
    │   └── api.ts               # Universal typed API client, headers & error handlers
    ├── store/
    │   └── index.ts             # Zustand store (Auth, Tokens, Language, Cart)
    ├── i18n/
    │   └── translations.json    # Trilingual strings (English `en`, Hindi `hi`, Odia `or`)
    └── types/
        └── index.ts             # TypeScript interfaces for models and API responses
```

---

## 5. Backend Architecture & Folder Structure

```
backend/
├── Dockerfile                   # Multi-stage production build (python:3.11-slim)
├── requirements.txt             # Python dependencies
├── seed_data.py                 # Idempotent DB seeder (4 vendors, admin, equipment)
├── app/
│   ├── main.py                  # FastAPI application entry, CORS & lifespan hooks
│   ├── config.py                # Pydantic Settings class loading .env
│   ├── database.py              # Async engine, AsyncSessionLocal, create_tables()
│   ├── middleware/
│   │   └── auth.py              # Auth dependencies (get_current_user, get_current_admin)
│   ├── models/                  # SQLAlchemy ORM declarative models
│   │   ├── __init__.py          # Export all models and Base
│   │   ├── user.py              # User, UserRole (customer, vendor, admin, super_admin)
│   │   ├── vendor.py            # VendorProfile, ServiceArea, Equipment, Packages, Portfolio
│   │   ├── booking.py           # Booking, BookingEquipment, BookingLock, StatusHistory
│   │   ├── payment.py           # Payment, CommissionTransaction, Refund, PlatformSetting
│   │   ├── chat.py              # Conversation, Message, Notification, AuditLog
│   │   └── review.py            # Review, Favorite
│   ├── schemas/                 # Pydantic v2 request & response schemas
│   │   ├── auth.py              # Login, Register, Token, TOTP schemas
│   │   ├── vendor.py            # Vendor profile, equipment, package schemas
│   │   ├── booking.py           # Booking create, lock, status update schemas
│   │   └── payment.py           # Order creation, verification schemas
│   ├── routers/                 # FastAPI API route controllers
│   │   ├── auth.py              # Registration, Login, TOTP MFA, Profile
│   │   ├── djs.py               # Public DJ search, geo-distance, details, compare
│   │   ├── bookings.py          # Lock slots, checkout, accept/reject, cancel
│   │   ├── payments.py          # Razorpay order create, verify, webhook
│   │   ├── chat.py              # Conversations, messages, WebSocket endpoint
│   │   ├── vendor.py            # DJ Owner equipment, packages, availability CRUD
│   │   ├── media.py             # Photo and video gallery upload & delete
│   │   ├── reviews.py           # Customer reviews & favorites toggle
│   │   ├── admin.py             # Basic admin vendor review & commissions
│   │   └── super_admin.py       # Master directories, dossiers, permissions matrix
│   └── utils/
│       └── security.py          # Bcrypt hashing, JWT generation, TOTP validation
└── tests/                       # Pytest test suite
    ├── test_auth.py             # JWT token and password hash tests
    └── test_bookings.py         # Haversine distance, commission math, lock tests
```

---

## 6. Database Schema & Relationships

PostgreSQL 16 relational database with UUID primary keys across all main entities.

```mermaid
erDiagram
    users ||--o| vendor_profiles : "owns (1:1)"
    users ||--o{ bookings : "customer creates (1:N)"
    users ||--o{ reviews : "writes (1:N)"
    users ||--o{ favorites : "shortlists (1:N)"
    users ||--o{ notifications : "receives (1:N)"
    users ||--o{ audit_logs : "triggers (1:N)"

    vendor_profiles ||--o{ vendor_service_areas : "services (1:N)"
    vendor_profiles ||--o{ vendor_equipment : "owns inventory (1:N)"
    vendor_profiles ||--o{ vendor_packages : "offers (1:N)"
    vendor_profiles ||--o{ vendor_portfolio : "displays (1:N)"
    vendor_profiles ||--o{ vendor_availability : "schedules (1:N)"
    vendor_profiles ||--o{ vendor_documents : "verifies KYC (1:N)"
    vendor_profiles ||--o{ bookings : "booked for (1:N)"
    vendor_profiles ||--o{ reviews : "rated by (1:N)"
    vendor_profiles ||--o{ conversations : "chats in (1:N)"

    bookings ||--o{ booking_equipment : "contains extra gear (1:N)"
    bookings ||--o{ booking_status_history : "tracks transitions (1:N)"
    bookings ||--o{ payments : "paid via (1:N)"
    bookings ||--o| commission_transactions : "generates fee (1:1)"
    bookings ||--o| reviews : "reviewed in (1:1)"

    conversations ||--o{ messages : "contains (1:N)"
```

### Table Definitions & Key Columns:

1. **`users`**:
   - `id` (UUID PK), `phone` (VARCHAR UNIQUE NOT NULL), `email` (VARCHAR UNIQUE), `password_hash` (VARCHAR), `full_name` (VARCHAR), `role` (ENUM: `customer`, `vendor`, `admin`, `super_admin`).
   - `is_active` (BOOL), `is_verified` (BOOL), `is_phone_verified` (BOOL), `is_email_verified` (BOOL).
   - `totp_secret` (VARCHAR), `is_totp_enabled` (BOOL).
   - `permissions` (JSONB): Dynamic granular permissions dictionary for admin users.
   - `appointed_by` (UUID FK), `appointed_at` (TIMESTAMP), `suspension_reason` (TEXT), `suspended_at` (TIMESTAMP), `suspended_by` (UUID FK).
   - `last_login` (TIMESTAMP), `created_at`, `updated_at`.

2. **`vendor_profiles`**:
   - `id` (UUID PK), `user_id` (UUID FK UNIQUE -> `users.id`), `business_name` (VARCHAR), `slug` (VARCHAR UNIQUE INDEX), `owner_name` (VARCHAR), `description` (TEXT), `experience_years` (INT).
   - `profile_image_url`, `cover_image_url`, `city`, `state`, `address`, `pin_code`, `latitude` (FLOAT), `longitude` (FLOAT).
   - `status` (ENUM: `pending`, `approved`, `rejected`, `suspended`).
   - `is_verified` (BOOL), `average_rating` (FLOAT), `total_reviews` (INT), `total_bookings` (INT), `starting_price` (NUMERIC).
   - `instant_booking_enabled` (BOOL), `whatsapp_visible` (BOOL), `phone_visible` (BOOL).
   - `languages` (JSONB list), `event_types` (JSONB list), `rejection_reason` (TEXT), `approved_at`.

3. **`vendor_equipment`**:
   - `id` (UUID PK), `vendor_id` (UUID FK -> `vendor_profiles.id`), `category_id` (UUID FK -> `equipment_categories.id`), `name` (VARCHAR), `brand` (VARCHAR), `model` (VARCHAR), `quantity` (INT), `specs` (JSONB), `condition` (VARCHAR), `is_available` (BOOL).

4. **`vendor_packages`**:
   - `id` (UUID PK), `vendor_id` (UUID FK), `name` (VARCHAR), `description` (TEXT), `duration_hours` (INT), `price` (NUMERIC), `included_equipment` (JSONB), `is_active` (BOOL).

5. **`vendor_portfolio`**:
   - `id` (UUID PK), `vendor_id` (UUID FK), `media_url` (VARCHAR), `media_type` (ENUM: `image`, `video`), `title` (VARCHAR), `description` (TEXT), `event_type` (VARCHAR), `sort_order` (INT).

6. **`vendor_availability`**:
   - `id` (UUID PK), `vendor_id` (UUID FK), `date` (DATE), `is_available` (BOOL), `start_time`, `end_time`, `reason`.

7. **`bookings`**:
   - `id` (UUID PK), `booking_reference` (VARCHAR UNIQUE, format: `DJW-YYYYMMDD-XXXX`), `customer_id` (UUID FK -> `users.id`), `vendor_id` (UUID FK -> `vendor_profiles.id`), `package_id` (UUID FK -> `vendor_packages.id`).
   - `event_date` (DATE NOT NULL), `start_time` (TIME), `end_time` (TIME).
   - `venue_name`, `venue_address`, `venue_city`, `venue_state`, `venue_pincode`, `venue_latitude`, `venue_longitude`.
   - `event_type` (VARCHAR), `guest_count` (INT), `special_requests` (TEXT).
   - `total_amount` (NUMERIC), `advance_amount` (NUMERIC 20%), `balance_amount` (NUMERIC 80%), `commission_amount` (NUMERIC), `vendor_amount` (NUMERIC).
   - `status` (ENUM: `pending`, `accepted`, `confirmed`, `in_progress`, `completed`, `cancelled`, `rejected`).
   - `payment_status` (ENUM: `unpaid`, `advance_paid`, `fully_paid`, `refunded`).
   - `cancellation_reason`, `cancelled_by`, `cancelled_at`.

8. **`booking_locks`**:
   - `id` (UUID PK), `vendor_id` (UUID FK), `locked_date` (DATE), `customer_id` (UUID FK), `expires_at` (TIMESTAMP). Prevents race conditions during active checkouts.

9. **`payments` & `commission_transactions`**:
   - `payments`: `booking_id`, `user_id`, `amount`, `currency`, `gateway` (`razorpay`), `gateway_order_id`, `gateway_payment_id`, `gateway_signature`, `status`.
   - `commission_transactions`: `booking_id`, `vendor_id`, `booking_total`, `commission_percentage`, `commission_amount`, `vendor_payout_amount`, `status`.

10. **`conversations`, `messages`, `notifications`, `audit_logs`**:
    - Complete support for in-app customer-vendor conversations, notifications, and system audit logging.

---

## 7. Complete API Reference

All routes are mounted with `/api` prefix in FastAPI:

### 7.1 Authentication & Profile (`/api/auth`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register customer (triggers OTP simulation) |
| `POST` | `/api/auth/verify-otp` | Public | Verify OTP and activate customer |
| `POST` | `/api/auth/login` | Public | Phone + password login (returns JWT tokens) |
| `POST` | `/api/auth/refresh` | Public | Refresh expired access token |
| `POST` | `/api/auth/logout` | User | Invalidate session |
| `GET` | `/api/auth/me` | User | Get current logged in user & role |
| `POST` | `/api/auth/vendor-register` | Public | Register new vendor profile |
| `POST` | `/api/auth/totp/setup` | Super Admin | Generate QR URI & TOTP secret for MFA |
| `POST` | `/api/auth/totp/verify` | Super Admin | Verify 6-digit TOTP code and enable MFA |
| `POST` | `/api/auth/totp/login` | Public | Validate TOTP token during MFA login |

### 7.2 DJ Discovery & Public Catalog (`/api/djs`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/djs` | Public | Search DJs by city, state, price, rating, geo-distance (Haversine) |
| `GET` | `/api/djs/featured` | Public | Get featured DJs for homepage |
| `GET` | `/api/djs/top-rated` | Public | Get top rated DJs |
| `GET` | `/api/djs/cities` | Public | List of active cities with DJ counts |
| `GET` | `/api/djs/{slug}` | Public | Complete public DJ profile (gear, packages, gallery, reviews) |
| `GET` | `/api/djs/{slug}/availability` | Public | Fetch month availability for calendar |
| `POST` | `/api/djs/compare` | Public | Side-by-side comparison for up to 4 DJ IDs |

### 7.3 Bookings & Checkout (`/api/bookings`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/bookings/lock` | Customer | Lock date slot for 10 minutes during checkout |
| `POST` | `/api/bookings` | Customer | Create booking from locked slot |
| `GET` | `/api/bookings/{id}` | User | Fetch booking details (Customer or Vendor IDOR protected) |
| `GET` | `/api/bookings/customer` | Customer | Customer's booking history |
| `POST` | `/api/bookings/{id}/cancel` | Customer | Cancel booking (checks cancellation policy) |
| `GET` | `/api/bookings/vendor` | Vendor | Vendor's incoming bookings list (status filter) |
| `POST` | `/api/bookings/{id}/accept` | Vendor | Vendor accepts pending booking |
| `POST` | `/api/bookings/{id}/reject` | Vendor | Vendor rejects pending booking with mandatory reason |

### 7.4 Payments (`/api/payments`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/payments/create-order` | Customer | Initialize Razorpay order for 20% advance |
| `POST` | `/api/payments/verify` | Customer | Verify Razorpay HMAC SHA256 signature and confirm booking |
| `POST` | `/api/payments/webhook` | Public | Razorpay server-to-server webhook callback |

### 7.5 DJ Vendor Management (`/api/vendor`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/vendor/profile` | Vendor | Fetch own vendor business profile |
| `PUT` | `/api/vendor/profile` | Vendor | Update business profile, address, bio |
| `GET/POST` | `/api/vendor/equipment` | Vendor | List / Add equipment inventory |
| `PUT/DELETE` | `/api/vendor/equipment/{id}` | Vendor | Edit / Remove equipment item |
| `GET/POST` | `/api/vendor/packages` | Vendor | List / Create package bundles |
| `PUT/DELETE` | `/api/vendor/packages/{id}` | Vendor | Edit / Delete service package |
| `GET/POST` | `/api/vendor/availability` | Vendor | List / Update availability dates |
| `GET` | `/api/vendor/earnings` | Vendor | Vendor payout records, commission deductions |

### 7.6 Media Studio (`/api/vendor/media`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/vendor/media/profile-photo` | Vendor | Upload profile avatar |
| `POST` | `/api/vendor/media/cover-photo` | Vendor | Upload profile cover banner |
| `DELETE` | `/api/vendor/media/cover-photo` | Vendor | Remove cover photo |
| `POST` | `/api/vendor/media/logo` | Vendor | Upload business brand logo |
| `GET/POST` | `/api/vendor/media/gallery` | Vendor | Fetch gallery items / Upload image or video |
| `PUT/DELETE` | `/api/vendor/media/gallery/{id}` | Vendor | Update metadata / Delete gallery item |

### 7.7 Super Admin Command Center (`/api/super-admin`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/super-admin/stats` | Super Admin | Operational analytics (GMV, commission, counts) |
| `GET` | `/api/super-admin/dj-owners` | Super Admin | Complete searchable DJ Owner directory |
| `GET` | `/api/super-admin/dj-owners/{id}` | Super Admin / Admin | Complete 7-section DJ Owner master dossier |
| `POST` | `/api/super-admin/dj-owners/{id}/status` | Super Admin / Admin | Approve, reject, suspend, or reactivate DJ Owner |
| `GET` | `/api/super-admin/customers` | Super Admin | Complete searchable Customer directory |
| `GET` | `/api/super-admin/customers/{id}` | Super Admin / Admin | Complete Customer dossier with booking history |
| `POST` | `/api/super-admin/customers/{id}/status` | Super Admin / Admin | Suspend or reactivate customer account |
| `GET` | `/api/super-admin/admins` | Super Admin | List all platform administrators |
| `GET` | `/api/super-admin/admins/{id}` | Super Admin | Admin detail with 19 permissions |
| `POST` | `/api/super-admin/admins/promote` | Super Admin | Promote existing user to administrator |
| `POST` | `/api/super-admin/admins/invite` | Super Admin | Provision new administrator account directly |
| `PUT` | `/api/super-admin/admins/{id}/permissions` | Super Admin | Save 19 granular permission toggles |
| `POST` | `/api/super-admin/admins/{id}/status` | Super Admin | Suspend, reactivate, or demote (revoke) admin |
| `GET` | `/api/super-admin/users/search` | Super Admin | Fast lookup for admin promotion modal |
| `GET` | `/api/super-admin/audit-logs` | Super Admin | Paginated platform security audit logs |

### 7.8 Regular Admin & Operations (`/api/admin`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/admin/dashboard` | Admin | Quick overview metrics |
| `GET` | `/api/admin/vendors` | Admin | Vendor moderation queue (`pending`, `approved`, etc.) |
| `POST` | `/api/admin/vendors/{id}/approve` | Admin | Approve vendor |
| `POST` | `/api/admin/vendors/{id}/reject` | Admin | Reject vendor with justification note |
| `POST` | `/api/admin/vendors/{id}/suspend` | Admin | Suspend vendor with justification note |
| `GET` | `/api/admin/bookings` | Admin | Oversight of all platform bookings |
| `GET` | `/api/admin/commissions` | Admin | Platform commission transactions log |
| `PUT` | `/api/admin/commissions/rate` | Admin | Update global commission percentage |

### 7.9 Chat & Messaging (`/api/chat` & `/api/ws`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/conversations` | User | List conversations for user |
| `POST` | `/api/conversations` | User | Start or retrieve conversation |
| `GET` | `/api/conversations/{id}/messages` | User | Get paginated message history |
| `POST` | `/api/conversations/{id}/messages` | User | Send a message via REST |
| `WS` | `/api/ws/chat/{conversation_id}` | Token | Real-time bi-directional chat socket |

---

## 8. Authentication, Authorization & Roles

### User Roles:
1. `customer`: Regular customer. Can browse, compare, book, pay, chat, and review.
2. `vendor`: DJ Owner / sound vendor. Can manage profile, gear, packages, availability, media, and accept/reject bookings.
3. `admin`: Platform operational administrator. Has granular permissions defined in `permissions` JSONB.
4. `super_admin`: Platform owner. Total access to all directories, dossiers, financial settings, and administrator management.

### Super Admin Granular Permission Matrix (19 Toggles):
For regular `admin` accounts, the Super Admin can toggle individual capabilities:
- **DJ Owners Management (5):** `view_dj_owners`, `approve_dj_owners`, `reject_dj_owners`, `suspend_dj_owners`, `edit_dj_owners`
- **Customer Management (3):** `view_customers`, `suspend_customers`, `edit_customers`
- **Bookings Management (4):** `view_bookings`, `cancel_bookings`, `reassign_bookings`, `modify_bookings`
- **Financials & Revenue (4):** `view_financials`, `process_refunds`, `manage_commissions`, `payout_vendors`
- **Content & System Settings (3):** `manage_reviews`, `manage_categories`, `system_settings`

### Security Safeguards:
- **Last Super Admin Lockout Prevention:** The system checks `func.count(User.id).where(User.role == 'super_admin')`. A Super Admin can never be demoted, revoked, or suspended if they are the only remaining Super Admin.
- **IDOR Protection:** Vendors can only access their own bookings, profile, equipment, packages, and gallery. Customers can only view their own bookings and conversations.
- **Two-Factor Authentication (MFA):** Super Admin accounts support TOTP authentication via Google Authenticator.

---

## 9. Important Business Rules & Logic

1. **Advance Payment & Settlement Formula:**
   - **Total Booking Amount:** $\text{Package Price} + \sum \text{Extra Equipment Charges} + \text{Travel Fees}$
   - **Advance Payment Required (20%):** $\text{Total Amount} \times 0.20$ (paid online via Razorpay to confirm slot).
   - **Remaining Balance (80%):** $\text{Total Amount} \times 0.80$ (collected directly on event day by DJ Owner).
   - **Platform Commission (10%):** $\text{Total Amount} \times 0.10$ (deducted from advance or settled via platform ledger).
   - **Vendor Net Earnings:** $\text{Total Amount} - \text{Platform Commission}$.

2. **10-Minute Checkout Slot Lock (`BookingLock`):**
   When a customer clicks "Proceed to Checkout" for a date, an atomic lock is inserted into `booking_locks` for `BOOKING_LOCK_MINUTES` (default: 10 mins). Other customers attempting to book that date receive a notification that the slot is temporarily locked. If payment is completed, the booking is confirmed; if payment fails or expires, the lock is freed automatically.

3. **Haversine Formula for Geo-Search:**
   DJ discovery uses the Haversine spherical trigonometric formula on `latitude` and `longitude` to calculate straight-line distance in kilometers from the customer's searched city or geolocation.

4. **Turn-by-Turn Google Maps Navigation:**
   In the DJ Owner Booking Dossier (`/vendor/bookings/[id]`), the address coordinates dynamically generate an external navigation URL:
   `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
   If coordinates are missing, it falls back to a query search using venue name, address, and city.

---

## 10. Design System & Theme Specifications

The entire platform follows a **Spotify-inspired Dark Aesthetic**. All legacy purple styling has been completely eliminated.

| Element | Hex Code / Tailwind Class | Visual Purpose |
|---|---|---|
| **Deep Dark Base** | `#07090C` | Root page background |
| **Card / Surface Main** | `#101214` | Inner layouts and secondary cards |
| **Card / Surface Elevated** | `#171B20` | Primary interactive cards, tables, modals |
| **Borders & Dividers** | `#292F35` | Subtle, clean border separation |
| **Accent / Highlight** | `#1ED760` | Primary CTAs, active status, verification badges |
| **Accent Hover** | `#1ED760/90` or `#1ab652` | Button hover states |
| **Primary Typography** | `#FFFFFF` (`text-white`) | Headlines, titles, active labels |
| **Muted Typography** | `#A1A1AA` (`text-[#A1A1AA]`) | Descriptions, subtitles, timestamps |
| **Danger / Suspended** | `#EF4444` (`text-rose-500`) | Error alerts, rejected/suspended badges |
| **Warning / Pending** | `#F59E0B` (`text-amber-500`) | Pending approval states |

---

## 11. Environment Variables Reference

*(Documented for configuration purposes only — never commit secrets.)*

### Backend (`backend/.env` or Docker Compose environment):
| Variable | Default Value | Description |
|---|---|---|
| `APP_NAME` | `DJ Wale` | Application branding |
| `ENVIRONMENT` | `development` | Runtime environment (`development` / `production`) |
| `BACKEND_URL` | `http://localhost:8000` | Backend public URL |
| `FRONTEND_URL` | `http://localhost:3000` | Frontend URL for CORS configuration |
| `DEBUG` | `True` | FastAPI debug mode |
| `DATABASE_URL` | `postgresql+asyncpg://...` | Async SQLAlchemy PostgreSQL connection string |
| `REDIS_URL` | `redis://redis:6379/0` | Redis caching and PubSub connection string |
| `SECRET_KEY` | *(Random 32-byte string)* | Cryptographic key for JWT and session signing |
| `ALGORITHM` | `HS256` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30` | Access token lifespan |
| `REFRESH_TOKEN_EXPIRE_DAYS` | `7` | Refresh token lifespan |
| `COMMISSION_RATE` | `10.0` | Default platform commission percentage |
| `ADVANCE_PERCENTAGE` | `20.0` | Default booking advance percentage |
| `BOOKING_LOCK_MINUTES` | `10` | Booking checkout lock timeout |
| `MEDIA_DIR` | `/app/media` | Mounted directory for photo and video storage |
| `RAZORPAY_KEY_ID` | `""` | Razorpay API key ID |
| `RAZORPAY_KEY_SECRET` | `""` | Razorpay API secret key |
| `GOOGLE_MAPS_API_KEY` | `""` | Optional Google Maps JavaScript SDK key |

### Frontend (`frontend/.env` or Docker Compose args):
| Variable | Default Value | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Public API URL (blank in browser to use same-origin proxy) |
| `INTERNAL_API_URL` | `http://backend:8000` | Docker internal API target for SSR and rewrites |
| `PORT` | `3000` | Frontend port |

---

## 12. Local Development & Deployment Instructions

### Method A: Docker Compose (Recommended)
1. **Prerequisites:** Docker Desktop installed and running.
2. **Start All Services:**
   ```bash
   docker compose up -d
   ```
3. **Verify Container Health:**
   ```bash
   docker ps
   ```
   All four containers (`djwale-frontend`, `djwale-backend`, `djwale-db`, `djwale-redis`) should report `Up` and `(healthy)`.
4. **Seed Database (if fresh installation):**
   ```bash
   docker exec -it djwale-backend python seed_data.py
   ```
5. **Access Application:**
   - Frontend: `http://localhost:3000`
   - Backend OpenAPI Docs: `http://localhost:8000/docs`

### Method B: Manual Local Setup (Without Docker)
1. **PostgreSQL & Redis:** Ensure PostgreSQL 16 is listening on port `5432` and Redis on port `6379`.
2. **Backend:**
   ```bash
   cd backend
   python -m venv venv
   # Windows: .\venv\Scripts\activate | Unix: source venv/bin/activate
   pip install -r requirements.txt
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
3. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## 13. Current Implementation Status & Verification

As of **November 2026**:
- **Database Status:** 100% healthy, verified 8 registered users, 4 DJ vendors, 5 bookings, 11 equipment items in PostgreSQL `djwale` database.
- **Frontend Build:** Next.js 16.4.4 Turbopack production build compiles with **zero errors across all 39 static and dynamic routes**.
- **Backend API:** All 10 routers mounted, OpenAPI schema valid, and unit tests passing.
- **Reverse Proxy:** Next.js rewrites active and verified; client-side requests execute same-origin with zero CORS errors.

---

## 14. Known Limitations & Technical Debt

1. **SMS Gateway:** Phone OTP generation in `backend/app/routers/auth.py` is simulated/logged for development. A real SMS provider (Twilio or MSG91) needs to be plugged into `send_sms_otp()` for live SMS dispatch.
2. **Razorpay Live Mode:** Payment flow has full signature verification logic implemented, but uses test credentials until production merchant onboarding.
3. **Automated Cron for Slot Lock Expiration:** `cleanup_expired_locks()` runs as an async task on backend startup. In large-scale multi-instance deployments, an external Celery or Redis TTL key expiration listener is recommended.

---

# INSTRUCTIONS FOR THE NEXT AI CODING AGENT

> [!IMPORTANT]
> Follow these instructions strictly when continuing development on this project.

1. **Read `PROJECT_CONTEXT.md` first:** Understand the system architecture, database models, and existing API contracts before writing code.
2. **Read `TASKS.md`:** Check the task board to identify what is completed, in progress, or pending before beginning any work.
3. **Read `CHANGELOG.md`:** Review recent architectural changes and bug fixes to prevent regression.
4. **Do NOT rebuild existing features:** This is an existing, functional application. Extend existing components and endpoints rather than creating duplicate files.
5. **Do NOT change the technology stack:** Maintain Next.js 16 App Router, FastAPI AsyncIO, SQLAlchemy 2.0, PostgreSQL 16, and the Spotify Dark Theme (`#1ED760`, `#07090C`, `#101214`, `#171B20`, `#292F35`). Never re-introduce purple styles.
6. **Identify relevant files before modifying:** Search the existing route and model files documented above.
7. **Preserve database records:** Never drop database tables, wipe database volumes, or reset existing seed users without explicit user consent.
8. **Test API connectivity via same-origin proxy:** Always maintain the Next.js rewrite configuration in `frontend/next.config.ts` so that browser requests stay same-origin and avoid CORS issues.
9. **Update documentation:** Whenever you complete a feature or make architectural changes, immediately update `PROJECT_CONTEXT.md`, `TASKS.md`, and `CHANGELOG.md`.
10. **Trust the code over docs if there is a conflict:** If code and documentation ever disagree, verify the live code behavior first, then update the documentation.

