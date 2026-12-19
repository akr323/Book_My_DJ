# DJ Wale – Project Changelog & Development History

All notable changes, architectural milestones, database schema evolutions, and bug fixes for the **DJ Wale** marketplace project are documented in this file.

---

## [Current Milestone: Complete Booking Details Modal & Role-Based Access] - 2026-11-07

### Added
- **Interactive Booking Details Window (`/admin/bookings`)**:
  - Implemented an inspection drawer/modal dialog triggered by clicking any booking row, booking number `#DJW-...`, or "View" button on `/admin/bookings`.
  - Comprehensive details displayed:
    - **Who Booked**: Customer full name, phone number (with copy and click-to-call link), email (with mailto:), and customer city.
    - **Venue & Event Address**: Venue name & type, complete street address, locality, landmark, city, state, PIN code, and direct **Open in Google Maps** navigation button.
    - **Payment Details & How Much Was Paid**: Total contract price, advance amount (20%), remaining balance due at venue (80%), platform commission, payment status badge, and verified transaction history table with Payment ID, payment method, status, and timestamps.
    - **Booked Rig & Hardware Package**: Selected package name, description, included equipment items, and additional hardware gear addons with quantities and itemized pricing.
    - **Status Lifecycle & Audit Trail**: Full status transitions history with timestamps, along with cancellation and rejection reasons if applicable.
- **Dedicated Admin Booking Detail API**:
  - Added `@router.get("/api/admin/bookings/{booking_id}")` with eager loading of `Booking.customer`, `Booking.vendor`, `Booking.package`, `Booking.equipment_selections`, `Booking.payments`, and `Booking.status_history`.
  - Added `adminApi.bookingDetail(id, token)` to frontend client library `frontend/src/lib/api.ts`.
- **Role-Based Access Control**:
  - Super Admin, Admin, and DJ Owners (Vendors) have authorized access to view booking details.
  - Standard Customers ("users") are strictly denied access to admin bookings and other users' bookings (403 Forbidden).

### Changed
- Refactored `backend/app/routers/admin.py` and `backend/app/routers/bookings.py` to support authorized DJ owners and admins viewing booking details without 403 blocks.
- Cleaned and updated `frontend/src/app/(vendor)/vendor/bookings/[id]/page.tsx` to match the solid dark theme (`#090D16`, `#151D2B`, `#263247`, `#0084FF`).

---

## [Milestone: Production Redesign & Network Optimization] - 2026-11-06

### Added
- **Next.js Internal Reverse Proxy Rewrites**: Added async rewrites in `frontend/next.config.ts` mapping `/api/:path*` and `/media/:path*` to `http://backend:8000`. This completely eliminates cross-origin preflight requests (CORS) and Windows IPv6 `::1` vs IPv4 `127.0.0.1` conflicts.
- **Fail-Safe API Client**: Implemented dual-mode fallback in `frontend/src/lib/api.ts` that tries relative same-origin paths first and automatically attempts port 8000 fallback upon connection error.
- **Turn-by-Turn Google Maps Integration**: Added dynamic direction URLs in `/vendor/bookings/[id]` opening Google Maps navigation directly to the customer's event venue.

### Changed
- **Spotify Dark Aesthetic Complete Redesign**:
  - Overhauled entire application UI to a Spotify-inspired theme: `#07090C` (deep black background), `#101214` / `#171B20` (dark cards), `#292F35` (subtle borders), and `#1ED760` (electric green accents).
  - Completely purged all legacy purple Tailwind utility classes (`bg-purple-*`, `text-purple-*`, gradients) across all 39 frontend routes.
- **DJ Owner & Customer Directory Query Optimization**: Normalized backend search query parameters in `backend/app/routers/super_admin.py` to seamlessly accept `q` / `search`, `status` / `approval_status`, and `is_active` / `account_status`.

### Fixed
- **SQLAlchemy Duplicate Join Collision**: Fixed `InvalidRequestError: Table 'users' is already present in FROM clause` in `backend/app/routers/super_admin.py` by adding `joined_user` guard flags.
- **"Failed to fetch" Browser Rejection**: Resolved the browser network error caused by cross-origin port mismatch by routing all client-side calls through Next.js proxy rewrites.
- **TypeScript Next.js Build Mismatch**:
  - Fixed argument order in `frontend/src/app/(admin)/admin/vendors/page.tsx` (`adminApi.vendors(token, status)`).
  - Added missing `bookings()` helper to `vendorApi` in `frontend/src/lib/api.ts`.

---

## [Milestone: Super Admin & DJ Owner Booking Dossier System] - 2026-11-04

### Added
- **Super Admin Clickable Dashboard**: Made all summary counters on `/super-admin/dashboard` clickable links leading to dedicated management directories.
- **Complete DJ Owner Directory (`/super-admin/dj-owners`)**:
  - Search by business name, owner name, phone, email, or UUID.
  - Filtering by city, state, approval status (`pending`, `approved`, `rejected`), and account status (`active`, `suspended`).
  - Pagination and instant refresh.
- **7-Section DJ Owner Master Dossier (`/super-admin/dj-owners/[id]`)**:
  1. Personal & Account Information (Full name, phone, email, registration date, TOTP status).
  2. Business Profile (Brand name, slug, experience, bio, operational cities, starting price).
  3. Equipment Inventory (Category, brand, model, quantity, condition specs).
  4. Portfolio & Media Showcase (Event photos and videos).
  5. Booking History & Financial Activity (Completed, confirmed, and pending counts with history table).
  6. Customer Reviews & Ratings (Aggregate star ratings and customer feedback).
  7. Administrative Moderation Actions (Approve, Reject with justification, Suspend with note, Reactivate).
- **Customer Directory & Dossier (`/super-admin/customers` & `/super-admin/customers/[id]`)**:
  - Complete searchable user directory with booking history, saved favorites, and account suspension controls.
- **Admin Management & 19 Granular Permissions (`/super-admin/admin-management` & `/super-admin/admins/[id]`)**:
  - User promotion to administrator.
  - Direct invitation/provisioning modal.
  - 19 granular permission switches across 5 operational categories.
  - Last Super Admin protection logic.
- **DJ Owner Booking Details System (`/vendor/bookings/[id]`)**:
  - Complete breakdown of customer contact info with one-click **Call Customer**, **WhatsApp Customer**, and **Email Customer** triggers.
  - Exact event venue address with Google Maps turn-by-turn navigation.
  - Full equipment and package itemization.
  - Financial statement with 20% advance paid, 80% event day balance due, and net vendor payout.
  - One-click Accept and Reject (with mandatory reason modal) actions.

---

## [Milestone: Transactional Booking & Payments] - 2026-11-03

### Added
- **10-Minute Slot Lock Engine**: Created `BookingLock` table in PostgreSQL and `/api/bookings/lock` endpoint to prevent race conditions during customer checkout.
- **Razorpay Payment Integration**:
  - Order creation endpoint (`/api/payments/create-order`).
  - Client-side Razorpay checkout modal integration.
  - HMAC SHA256 signature verification in `/api/payments/verify`.
  - Razorpay server-to-server webhook callback listener in `/api/payments/webhook`.
- **Side-by-Side Equipment Comparison Matrix (`/compare`)**:
  - Comparative specification table for up to 4 DJs evaluating sound wattage, consoles, LED walls, fog machines, and package prices.
- **Real-time Chat with WebSockets**:
  - Bi-directional WebSocket endpoint `/api/ws/chat/{conversation_id}`.
  - Persistent message history stored in PostgreSQL.
  - REST fallback for conversations and message delivery.

---

## [Milestone: Multi-Role Portals & DJ Discovery] - 2026-11-02

### Added
- **Public Marketplace**:
  - Homepage (`/`) with hero search, popular categories, handpicked DJs, and testimonials.
  - Discovery page (`/explore`, `/explore/[city]`) with Haversine spherical distance calculation for location filtering.
  - Public DJ Profile (`/dj/[slug]`) with package selectors and interactive calendar.
- **Multi-Role Portals**:
  - Customer Portal (`/customer/dashboard`, `/customer/bookings`, `/customer/favorites`, `/customer/messages`).
  - Vendor Operations Portal (`/vendor/dashboard`, `/vendor/equipment`, `/vendor/packages`, `/vendor/availability`, `/vendor/earnings`).
  - Operational Admin Portal (`/admin/dashboard`, `/admin/vendors`, `/admin/bookings`, `/admin/commissions`).
- **Trilingual Internationalization (i18n)**:
  - English (`en`), Hindi (`hi`), and Odia (`or`) support via `src/i18n/translations.json`.

---

## [Milestone: Initial Scaffolding & Database Foundation] - 2026-10-30

### Added
- **PostgreSQL 16 Relational Schema**: 17 SQLAlchemy models covering users, vendors, equipment, packages, bookings, payments, chat, and reviews.
- **Authentication**: JWT token generation, password hashing using Bcrypt, phone verification simulation, and Super Admin TOTP MFA.
- **Docker Compose Setup**: Multi-container topology for FastAPI backend, Next.js frontend, PostgreSQL 16 database, and Redis 7 cache.
- **Database Seeder (`backend/seed_data.py`)**: Realistic Indian DJ seed profiles across Kolkata, Bhubaneswar, and Delhi.

