# DJ WALE — HIGH-FIDELITY PREMIUM UI/UX REDESIGN PROMPT

You are an award-winning Senior Frontend Engineer, UI/UX Designer and Product Architect.

I want you to redesign my existing **DJ Wale — Pan-India DJ Booking Marketplace** using the visual design language described below.

I have provided a reference design prompt for a website called "Assist.". Use its visual language as inspiration, but adapt every component, layout and interaction specifically for DJ Wale.

The goal is to make DJ Wale look like a premium, modern, trustworthy entertainment marketplace.

IMPORTANT: This is an existing application. Redesign the interface without rebuilding the application or breaking existing functionality.

---

## 1. VISUAL IDENTITY AND DESIGN PHILOSOPHY

Follow this design direction:

- Minimalist, premium, modern interface.
- White canvas with generous negative space.
- Electric-blue accents.
- Subtle ambient blue lighting.
- Liquid-glass surfaces and translucent panels.
- Soft borders, elegant shadows and refined rounded corners.
- Beautiful photography and large editorial typography.
- Smooth transitions and subtle micro-animations.

### Color palette

Use these colors consistently:

- Primary electric blue: `#0084FF`
- Secondary blue: `#0066CC`
- Light blue: `#60B1FF`
- Main background: `#FFFFFF`
- Soft background: `#F7FAFF`
- Main text: `#171717`
- Secondary text: `#6B7280`
- Dark dashboard background: `#090D16`
- Dashboard card background: `#151D2B`
- Dashboard borders: `#263247`

Use blue gradients sparingly for primary buttons and important actions.

Do not use the old excessive purple gradients.

### Liquid-glass design

Use translucent white surfaces where appropriate:

- White transparency gradients.
- `backdrop-blur` effects.
- Subtle white borders.
- Soft ambient shadows.
- Light inset highlights.
- Smooth hover transitions.

Do not apply glass effects everywhere. Use them selectively for navigation, search panels, floating elements and important interactive surfaces.

---

## 2. TYPOGRAPHY

Use premium modern typography:

- Display headings: Outfit.
- Body and interface: Inter.
- Brand typography: Fustat or a suitable equivalent.

Typography rules:

- Large bold hero headlines.
- Tight heading line-height.
- Clear visual hierarchy.
- Comfortable paragraph spacing.
- Consistent font weights.
- Excellent readability across screen sizes.

Use locally available fonts or existing font configuration where possible. Avoid unnecessary external dependencies.

---

## 3. PUBLIC WEBSITE — PREMIUM HOMEPAGE

Create a beautiful, high-converting homepage inspired by the reference design.

### Navigation bar

Create a floating, premium navigation bar with a subtle liquid-glass effect.

Include:

- DJ Wale logo.
- Home.
- Explore DJs.
- Compare.
- How It Works.
- Become a Partner.
- Language selector.
- Login.
- Sign Up.

Keep it minimal and elegant.

On mobile, replace desktop navigation with a responsive menu drawer.

### Hero section — Most important

Use a responsive two-column layout.

**Left column:**

Include:

- A small trust badge such as "India's DJ Booking Marketplace".
- Main headline:

  "Find the Perfect DJ for Your Celebration."

- Highlight important words using electric-blue typography or a subtle blue gradient.
- Supporting description:

  "Discover and book professional DJs near you for weddings, parties, festivals and every special occasion."

- Primary CTA: "Explore DJs".
- Secondary CTA: "Become a DJ Partner".
- Trust indicators such as verified DJs, genuine reviews and secure booking.

**Right column:**

Use a high-quality cinematic photograph of a professional DJ performing at an Indian wedding or event.

Create an elegant visual composition with:

- A large rounded DJ/event photograph.
- Subtle blue ambient glow.
- Thin decorative orbital elements, if visually appropriate.
- Floating glass panels containing contextual information such as:
  - Verified DJ.
  - 4.9 Star Rating.
  - Available for Weddings.
  - Professional Sound & Lighting.

Use actual relevant DJ and event photography. Do not use robot illustrations, unrelated technology images or generic headphone emojis.

### DJ Search Panel

Create a premium glass-style search panel.

Include:

- City, locality or PIN code.
- Event date.
- Event category.
- Search DJs button.

The search must connect to the existing backend search functionality.

### Below-the-fold sections

Create visually engaging sections for:

1. Featured DJs.
2. Popular DJ categories.
3. Wedding and reception DJs.
4. Birthday and private party DJs.
5. Corporate event DJs.
6. DJs near your location.
7. How DJ Wale works.
8. Why customers trust DJ Wale.
9. Become a DJ Partner.
10. Testimonials.
11. Professional footer.

Use large photographs, elegant layouts and consistent spacing.

---

## 4. DJ DISCOVERY PAGE

Redesign the Explore DJs page using a premium marketplace layout.

Create a clean search and filter section.

Filters should include:

- Location.
- Event category.
- Event date.
- Budget.
- Rating.
- Experience.
- Equipment.
- Availability.
- Verified DJs.

### DJ cards

Each DJ card should look like a premium marketplace listing.

Include:

- Actual DJ profile photograph.
- Business name.
- DJ Owner name.
- Location.
- Years of experience.
- Verification badge.
- Rating and review count.
- Event categories.
- Starting price.
- View Profile.
- Book Now.
- Compare.
- Call, where authorized.

Use clean white cards, subtle borders, refined shadows and elegant hover effects.

Do not use generic headphone illustrations as DJ photographs.

All listings must come from actual approved backend records.

---

## 5. DJ PUBLIC PROFILE

Create an impressive public profile page for every DJ Owner.

Include:

- Large cover photograph.
- DJ profile photograph.
- Business logo.
- Business name and owner name.
- Location and service areas.
- Experience.
- Verification status.
- Ratings and reviews.
- Event photo gallery.
- Event video gallery.
- Equipment and specifications.
- Packages and pricing.
- Availability calendar.
- Book Now button.
- Contact options.

The page should feel like a premium professional portfolio.

Only show information intended to be publicly visible.

---

## 6. DJ OWNER PHOTO UPLOAD — IMPORTANT FEATURE

DJ Owners must be able to upload their own photographs and showcase their businesses.

Create a dashboard section named:

**Profile & Media Studio**

Include:

### Profile photograph

- Upload profile picture.
- Preview before saving.
- Crop and reposition.
- Replace or remove.
- Display the saved photograph throughout the public marketplace.

### Business logo

- Upload business logo.
- Preview and replace.
- Display on public DJ profiles.

### Cover photograph

- Upload a large banner photograph.
- Preview and replace.

### Event gallery

- Upload multiple event photographs.
- Add captions and event categories.
- Reorder and delete photographs.
- Display the gallery publicly.

### Event videos

- Support appropriate video uploads or secure video links.
- Display video thumbnails and playback on public profiles.

### Backend requirements

Inspect the existing FastAPI and PostgreSQL architecture before implementing.

- Store media metadata and ownership relationships in PostgreSQL.
- Use persistent file/object storage for media.
- Validate file type, MIME type and file size on the backend.
- Generate unique filenames.
- Secure upload and deletion endpoints.
- Enforce authentication and DJ Owner ownership checks.
- Prevent one DJ Owner from modifying another DJ Owner's media.
- Ensure media survives Docker restarts and deployments.
- Reuse existing storage infrastructure if available.
- Do not store large media files directly in PostgreSQL unless the existing architecture requires it.

**Customer visibility:** Uploaded DJ photographs must automatically appear on discovery cards, search results, featured DJ sections and public DJ profiles.

When a DJ Owner updates their photograph, the updated photograph should appear throughout the marketplace.

Use a professional placeholder when no photograph exists.

Only approved and publicly listed DJs should appear in public discovery.

---

## 7. DJ OWNER DASHBOARD

Create a premium dark dashboard inspired by modern SaaS business platforms.

Use:

- Dark navy/black background.
- Electric-blue accents.
- Translucent surfaces where appropriate.
- Refined borders.
- Professional typography.
- Clean data visualization.

Include:

- Welcome section with DJ business name and photograph.
- Profile completion.
- Total bookings.
- Pending requests.
- Confirmed bookings.
- Equipment inventory.
- Business performance.
- Customer reviews.
- Recent activity.

Navigation:

1. Overview.
2. Event Bookings.
3. Customer Requests.
4. Equipment Management.
5. Packages & Pricing.
6. Availability Calendar.
7. Profile & Media Studio.
8. Reviews.
9. Business Settings.

Preserve existing booking, equipment, pricing and availability functionality.

---

## 8. SUPER ADMIN DASHBOARD

Create a professional dark administrative control center.

Include:

- Customers.
- DJ Owners.
- Administrators.
- Bookings.
- Gross booking volume.
- Platform revenue.
- Pending approvals.
- Recent activity.
- Security and audit logs.

Navigation:

- DJ Owner Directory.
- Customer Directory.
- Admin Management.
- DJ Approval Management.
- Booking Management.
- Reviews and Moderation.
- Analytics.
- Commission and Payment Settings.
- Security and Audit Logs.
- Platform Settings.

Use clean data tables, compact statistics, filters, search and professional charts.

Preserve all existing Super Admin permissions and management functionality.

---

## 9. ADMIN AND CUSTOMER DASHBOARDS

Redesign both dashboards using the same design system.

Admin:
- Show only features permitted by Super Admin.
- Preserve existing permissions and restrictions.
- Use professional management tables and controls.

Customer:
- My Bookings.
- Booking Details.
- Favorite DJs.
- DJ Comparison.
- Notifications.
- Reviews.
- Customer Profile.

Customers should have a simple and beautiful experience discovering and booking DJs.

---

## 10. MICRO-ANIMATIONS AND INTERACTIONS

Use Framer Motion if it is already installed or can be added without unnecessary dependencies.

Implement:

- Smooth page entrance animations.
- Subtle navbar transitions.
- Floating glass elements.
- Soft image hover effects.
- Button hover and click feedback.
- Smooth card transitions.
- Subtle scroll animations.
- Loading skeletons.
- Image upload progress indicators.

Keep animations lightweight and professional.

Avoid excessive movement, distracting effects or performance-heavy animations.

Respect reduced-motion accessibility preferences.

---

## 11. RESPONSIVE DESIGN

The entire application must work properly on:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Design mobile layouts intentionally.

Pay particular attention to:

- Navigation.
- Search panel.
- DJ cards.
- Profile galleries.
- Booking forms.
- Dashboards.
- Photo uploads.
- Tables and analytics.

---

## 12. EXISTING TECHNOLOGY AND FUNCTIONALITY PRESERVATION

Current known technology stack:

- Frontend: Next.js, React, TypeScript, Tailwind CSS.
- Backend: Python FastAPI.
- Database: PostgreSQL.
- Docker and Docker Compose.

Before making changes, inspect the existing project structure, components, routes, API client, backend endpoints, database models and current Git changes.

CRITICAL RULES:

- Preserve the existing FastAPI backend.
- Preserve PostgreSQL and all existing records.
- Preserve customer, DJ Owner, Admin and Super Admin authentication.
- Preserve role-based authorization.
- Preserve booking workflows.
- Preserve existing API integrations.
- Preserve payment functionality.
- Preserve equipment, pricing and availability functionality.
- Preserve Docker configuration.
- Do not reset or delete database data.
- Do not replace working functionality with dummy data.
- Do not recreate already completed components unnecessarily.
- Do not weaken security or backend permissions.

This is a UI/UX redesign with the necessary supporting feature enhancements, not a backend rewrite.

---

## 13. IMPLEMENTATION STRATEGY

Work in small stages to avoid incomplete changes.

**Stage 1:** Inspect the existing application and establish the design system.

**Stage 2:** Redesign the navigation and public homepage.

**Stage 3:** Redesign DJ discovery and public DJ profiles.

**Stage 4:** Implement DJ Owner Profile & Media Studio and connect photo uploads to public profiles.

**Stage 5:** Redesign DJ Owner dashboard.

**Stage 6:** Redesign Super Admin dashboard.

**Stage 7:** Redesign Admin and Customer dashboards.

**Stage 8:** Implement responsive refinements, animations and testing.

After each stage:

- Run the application.
- Check for errors.
- Verify existing functionality.
- Fix problems before moving forward.

If work is interrupted or credits run out, preserve all changes and report exactly what is completed and what remains.

---

## 14. FINAL QUALITY EXPECTATION

The final DJ Wale interface should resemble a high-end modern technology product combined with a premium entertainment marketplace.

The design should communicate:

- Trust and professionalism.
- High-quality DJ services.
- Premium event experiences.
- A large Pan-India marketplace.
- More business opportunities for DJ Owners.

**The most important visual elements are premium photography, beautiful typography, liquid-glass details, electric-blue accents, generous spacing and smooth interactions.**

Do not simply apply a new color to the old interface. Reconsider the visual hierarchy and page composition while preserving the existing business functionality.

Start by inspecting the current project and identifying what is already implemented. Then proceed stage by stage.