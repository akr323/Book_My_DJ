# 🚀 DJ WALE – PRODUCTION DEPLOYMENT GUIDE

This guide provides end-to-end instructions for deploying the **DJ Wale** platform into production.

---

## 🏗️ Production Architecture Overview

```mermaid
flowchart TD
    Client(["📱 Mobile & Desktop Users"])
    
    subgraph Frontend ["Frontend Tier (Vercel)"]
        NextJS["Next.js 16 App Router (SSR & Client)<br/>https://djwale.in"]
    end
    
    subgraph Backend ["Backend Tier (Railway / Render / AWS)"]
        FastAPI["FastAPI 0.111 (Async REST + WebSockets)<br/>https://api.djwale.in"]
    end
    
    subgraph Data ["Data & Storage Layer"]
        Postgres[("PostgreSQL 16<br/>(Neon / Supabase / RDS)")]
        RedisDB[("Redis 7<br/>(Upstash / Railway)")]
        Cloudinary[("Cloudinary CDN<br/>Images & Video Portfolios")]
    end
    
    subgraph External ["External Integrations"]
        Razorpay["Razorpay Gateway<br/>(UPI, Cards, NetBanking)"]
        Maps["Google Maps Platform<br/>(Geocoding & Places)"]
    end
    
    Client -->|HTTPS| NextJS
    Client -->|API / WSS| FastAPI
    NextJS -->|Server Fetch| FastAPI
    FastAPI --> Postgres
    FastAPI --> RedisDB
    FastAPI --> Cloudinary
    FastAPI --> Razorpay
    FastAPI --> Maps
```

---

## 🌟 Method 1: Cloud PaaS Deployment (Recommended & Fastest)

This setup uses modern cloud platforms with generous free/low-cost tiers, automatic SSL, zero-downtime rollouts, and managed backups:
- **Frontend:** Vercel (Next.js native)
- **Backend:** Railway or Render
- **Database:** Neon.tech or Supabase (Serverless PostgreSQL)
- **Cache & Locks:** Upstash Redis (Serverless Redis)
- **Media CDN:** Cloudinary

---

### Step 1: Provision the PostgreSQL Database (Neon or Supabase)

1. Create a free account at [Neon.tech](https://neon.tech) or [Supabase](https://supabase.com).
2. Create a new project named `djwale-production`.
3. Copy your **PostgreSQL Connection String**. It will look like:
   ```text
   postgres://username:password@ep-cool-fog-123456.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
   *(Note: The DJ Wale backend automatically handles conversion to `postgresql+asyncpg://` and configures SSL parameters).*

---

### Step 2: Provision Redis (Upstash)

1. Create a free account at [Upstash](https://upstash.com).
2. Create a new Redis database (Select Asia/Mumbai or closest region).
3. Copy the standard **Redis Connection URL**:
   ```text
   rediss://default:your_password@ap-south-1.upstash.io:6379
   ```

---

### Step 3: Deploy Backend on Railway or Render

#### Option A: Railway (One-Click Git Deploy)
1. Push your code to a GitHub repository.
2. Log into [Railway.app](https://railway.app).
3. Click **New Project** → **Deploy from GitHub repo** → Select the `Book MY DJ` repository.
4. Set the **Root Directory** to `/backend`.
5. Under **Variables**, add the following environment variables:

| Variable | Recommended Value | Note |
|---|---|---|
| `ENVIRONMENT` | `production` | Enables production mode |
| `DEBUG` | `False` | Disables verbose debug logging |
| `PORT` | `8000` | Railway automatically assigns this |
| `BACKEND_URL` | `https://api.yourdomain.com` | Or your railway generated domain |
| `FRONTEND_URL` | `https://yourdomain.com,https://djwale.vercel.app` | Comma-separated allowed CORS origins |
| `DATABASE_URL` | *(Neon / Supabase Postgres URL from Step 1)* | Database connection |
| `REDIS_URL` | *(Upstash URL from Step 2)* | Redis connection |
| `SECRET_KEY` | *(Generate a 32+ char random string)* | Used for JWT encryption |
| `RAZORPAY_KEY_ID` | `rzp_live_xxxxxxxx` | Your Razorpay API Key |
| `RAZORPAY_KEY_SECRET` | `xxxxxxxxxxxxxxxx` | Your Razorpay API Secret |
| `CLOUDINARY_CLOUD_NAME` | `djwale-cloud` | Cloudinary account name |
| `CLOUDINARY_API_KEY` | `xxxxxxxxxxxx` | Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | `xxxxxxxxxxxx` | Cloudinary API Secret |
| `GOOGLE_MAPS_API_KEY` | `AIzaSyxxxxxxxx` | Google Maps API Key |
| `COMMISSION_RATE` | `10.0` | 10% platform fee |
| `ADVANCE_PERCENTAGE` | `20.0` | 20% advance booking deposit |

6. Deploy the service.
7. Under **Settings** → **Domains**, generate a public Railway domain (e.g., `djwale-backend.up.railway.app`) or attach a custom domain like `api.djwale.in`.

---

### Step 4: Seed Initial Data & Verified Vendors

Once the backend service is running and connected to PostgreSQL:
1. Open the Railway web CLI / terminal, or run locally from your machine pointing to the remote `DATABASE_URL`:
   ```bash
   cd backend
   python seed_data.py
   ```
2. This creates:
   - Super Administrator account: `Phone: +919999999999`, `Password: admin12345`
   - Initial verified DJ vendors in Bhubaneswar, Kolkata, and Delhi with realistic gear, sound packages, and event portfolios.

---

### Step 5: Deploy Frontend on Vercel

1. Log into [Vercel](https://vercel.com) and click **Add New** → **Project**.
2. Import your GitHub repository.
3. Configure the Project Settings:
   - **Framework Preset:** `Next.js`
   - **Root Directory:** Click edit and set to `frontend`
4. Under **Environment Variables**, add:

| Key | Value | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `https://djwale-backend.up.railway.app` | URL of your deployed FastAPI backend (no trailing slash) |
| `NEXT_PUBLIC_GOOGLE_MAPS_KEY` | *(Optional)* | For browser-side Google autocomplete |

5. Click **Deploy**. Vercel will build and assign a domain (e.g. `djwale.vercel.app`).
6. *(Important CORS Check)*: Go back to your Backend environment variables in Railway/Render and ensure `FRONTEND_URL` includes this Vercel URL!

---

## 🐳 Method 2: Self-Hosted Docker Compose (VPS / AWS EC2 / DigitalOcean)

If you prefer hosting the entire stack on a single Virtual Private Server (Ubuntu 22.04 LTS / 24.04 LTS with 4GB+ RAM):

### Step 1: Install Docker & Git on your VPS
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y docker.io docker-compose-v2 git curl
sudo systemctl enable --now docker
```

### Step 2: Clone Repository
```bash
git clone https://github.com/your-username/dj-wale.git
cd dj-wale
```

### Step 3: Create Production Environment File (`.env`)
Create a `.env` file in the root directory:
```bash
cat << 'EOF' > .env
POSTGRES_USER=djwale_admin
POSTGRES_PASSWORD=generate_a_super_secret_password_here
POSTGRES_DB=djwale
REDIS_PASSWORD=generate_another_secret_password_here

BACKEND_URL=https://api.yourdomain.com
FRONTEND_URL=https://yourdomain.com
NEXT_PUBLIC_API_URL=https://api.yourdomain.com

SECRET_KEY=generate_64_char_random_hex_key
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
GOOGLE_MAPS_API_KEY=your_maps_key
EOF
```

### Step 4: Build & Launch Services
```bash
docker compose -f docker-compose.prod.yml up -d --build
```

### Step 5: Run Database Seed Script
```bash
docker compose -f docker-compose.prod.yml exec backend python seed_data.py
```

### Step 6: Setup Nginx & Free Let's Encrypt SSL
Install Nginx and Certbot:
```bash
sudo apt install -y nginx certbot python3-certbot-nginx
```

Configure `/etc/nginx/sites-available/djwale`:
```nginx
# Frontend
server {
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Backend API & WebSockets
server {
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable configuration and issue SSL:
```bash
sudo ln -s /etc/nginx/sites-available/djwale /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com
```

---

## 💳 Third-Party Integrations Setup

### 1. Razorpay Setup
1. Log into your [Razorpay Dashboard](https://dashboard.razorpay.com).
2. Go to **Settings** → **API Keys** → Generate **Key ID** and **Key Secret**.
3. Under **Webhooks**, add your backend webhook endpoint:
   `https://api.yourdomain.com/api/payments/webhook`
4. Select events:
   - `payment.captured`
   - `payment.failed`
   - `refund.processed`

### 2. Cloudinary Setup (Portfolio & Audio/Video CDN)
1. Register at [Cloudinary](https://cloudinary.com).
2. From the Cloudinary Console Dashboard, copy:
   - `Cloud Name`
   - `API Key`
   - `API Secret`
3. DJ and equipment photos, profile pictures, and video showreels uploaded by vendors will automatically be optimized and streamed via Cloudinary CDN.

### 3. Google Maps Platform Setup
1. Open [Google Cloud Console](https://console.cloud.google.com).
2. Enable:
   - **Places API (New)**
   - **Geocoding API**
   - **Maps JavaScript API**
3. Create API Key and restrict it by HTTP referrer (for frontend) and IP address (for backend).

---

## ✅ Post-Deployment Verification Checklist

Once deployed, verify the critical marketplace workflows:
- [ ] **Health Endpoint:** Visit `https://api.yourdomain.com/health` (should return `{"status":"ok"}`).
- [ ] **Interactive API Docs:** Visit `https://api.yourdomain.com/docs` to test endpoints.
- [ ] **Customer Discovery:** Visit `https://yourdomain.com/explore` and test city/pincode filtering.
- [ ] **DJ Profile & Comparison:** Visit a DJ page, check equipment specs, click **Add to Compare**, and test `/compare`.
- [ ] **Booking Lock:** Select an event date and initiate checkout. Verify slot lock prevents duplicate booking.
- [ ] **Razorpay Checkout:** Test advance deposit calculation (20% advance + 10% platform fee).
- [ ] **Admin Dashboard:** Log in with `+919999999999` / `admin12345` at `/admin/dashboard` to verify vendor approval queues.
- [ ] **Real-time Chat:** Test customer-to-DJ WebSocket messaging at `/customer/messages`.

