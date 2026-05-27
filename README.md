# 🌸 She Can Foundation — Community Connect Portal

[![Next.js 14](https://img.shields.io/badge/Next.js-14.2-E91E8C?logo=next.js&logoColor=white&style=flat-square)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-9B59B6?logo=typescript&logoColor=white&style=flat-square)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css&logoColor=white&style=flat-square)](https://tailwindcss.org/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-7.8-121212?logo=prisma&logoColor=white&style=flat-square)](https://prisma.io/)
[![NextAuth.js](https://img.shields.io/badge/NextAuth-4.x-FF9900?logo=nextauth&logoColor=white&style=flat-square)](https://next-auth.js.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16.x-336791?logo=postgresql&logoColor=white&style=flat-square)](https://www.postgresql.org/)

An outstanding, state-of-the-art full-stack web application designed for the **She Can Foundation** to connect, empower, and support women pursuing careers in technology. This portal showcases professional feminine gradients, fluid custom animations, secure credentials & Google logins, rate-limited applicant forms, and an advanced administrative metrics dashboard.

---

## 🎨 Design & UI Highlights

- **Visual Brand Harmony**: A hand-curated gradient theme pairing **Deep Rose (`#E91E8C`)**, **Soft Lavender (`#9B59B6`)**, and clean canvas whites.
- **Glassmorphism Design Tokens**: Frost-glass layout cards with saturate-blur filters, dynamic drop shadows, and subtle responsive inner borders.
- **Fluid Canvas Hero Banner**: An interactive, responsive HTML5 Canvas particle generator that streams bubbles upwards and reacts fluidly to mouse movement.
- **Micro-Animations**: Sun/Moon rotation toggles, tap scales, metric counts incrementing from 0, and carousel transitions powered by **Framer Motion**.
- **Dark / Light Modes**: A fully integrated, persistent appearance toggler powered by `next-themes` that updates elements smoothly.

---

## 🚀 Key Features

1. **Custom Landing Page**
   - Immersive particle-driven landing banner with bold tagline: *"Empowering Women in Tech"*.
   - Live numerical stats tracking active members, placement success, and industry mentors.
   - Elegant swipeable testimonials carousel.
2. **Interactive Application & Contact Form**
   - Multi-step Zod client validations backed by `react-hook-form`.
   - File drag-and-drop resume upload system with progress tracking.
   - Exploding `canvas-confetti` success screens celebrating form dispatch.
3. **Flexible Access Control (NextAuth)**
   - Double-backed Credentials provider and Google OAuth options.
   - Auto-escalation of the first registered portal user to **ADMIN** to ensure quick test capabilities out-of-the-box.
4. **Administrative Portal & CSV Export**
   - Secured behind double-shielded route middleware (restricting `/admin` and `/api/admin` to `ADMIN` roles).
   - Dynamic metric widgets showing candidate volumes, pending files, and reviewed ratios.
   - Smooth **Recharts** charts showing past-7-days registration trends and role interest breakdowns.
   - Rich data tables supporting dynamic queries, status toggles, deletion triggers, and **one-click CSV generation**.

---

## 🛠️ Folder Structure

```text
├── app/
│   ├── admin/                 # Admin Dashboard Pages (Submissions Table & Recharts)
│   ├── api/
│   │   ├── admin/             # Protected Admin Submissions API Routes
│   │   ├── apply/             # Rate-limited Application Form Dispatch
│   │   ├── auth/              # Catch-all NextAuth Handles
│   │   ├── register/          # User Registration API Route
│   │   └── upload/            # Cloudinary or Simulated File Uploader Route
│   ├── apply/                 # Candidate Portal Application Form
│   ├── login/                 # User Access Login Page
│   ├── register/              # User Signup Page
│   ├── globals.css            # Rose-Lavender Theme & Glassmorphism classes
│   ├── layout.tsx             # Global SEO Metadata and HTML Layout Shell
│   ├── providers.tsx          # Session, NextThemes, and Toast Providers
│   └── sitemap.ts             # Dynamic Sitemap generator for SEO indexing
├── components/
│   ├── ui/
│   │   ├── button.tsx         # Reusable Framer-Motion Interactive Buttons
│   │   ├── glass-card.tsx     # Glassmorphism Animated Container Cards
│   │   ├── particles.tsx      # Responsive HTML5 Canvas Floating Simulator
│   │   └── spinner.tsx        # Pulser skeletons and Spinner loading states
│   ├── footer.tsx             # Shared portal Footer component
│   ├── navbar.tsx             # Shared responsive frosted Navbar component
│   ├── stats-counter.tsx      # Dynamic number-counting Mount incrementer
│   └── testimonials.tsx       # Carousel reviewer slider
├── lib/
│   ├── auth.ts                # Credentials + Google NextAuth Config
│   ├── db.ts                  # Safe Singleton Prisma Client exporter
│   ├── utils.ts               # Tailwind cn class-name merger
│   └── validators.ts          # Front/Backend Shared Zod schemas
├── prisma/
│   └── schema.prisma          # Relational User & Submission models
├── .env.example               # Complete environment variable map
└── README.md                  # Comprehensive technical documentation
```

---

## ⚡ Zero-Config Local Testing (Robust Fallbacks)

To deliver an exceptional initial experience and let you evaluate **every page and feature immediately** without forcing you to configure five external APIs first, we have built robust developer fallbacks:
- **Rate Limiting**: Bypasses to a local in-memory token bucket if Upstash Redis credentials are omitted.
- **File Upload**: Uploads safely and returns a secure, simulated demo URL if Cloudinary keys are omitted.
- **Emails**: Prints beautifully formatted HTML mail mockups to your console if SMTP details are blank.
- **First Admin Seed**: Automatically registers the very first credentials user as an **ADMIN** role so you can access the `/admin` portal instantly!

---

## 🚀 Setup & Execution Guide

### 1. Clone & Set Environment variables
Duplicate `.env.example` into a new `.env` file in the root workspace directory:
```bash
cp .env.example .env
```
Update database connection strings inside `.env` to connect your active PostgreSQL container or service (e.g. Supabase, Neon, or local database).

### 2. Install dependencies
```bash
npm install
```

### 3. Database Migration & Schema Build
Generate your localized Prisma Client interfaces and migrate the relational model blueprints directly into your active PostgreSQL database:
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Run Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser!

---

## 🧪 Step-by-Step Verification Flow

1. **Visual Walkthrough**:
   - Scroll through the landing page: watch the floating canvas particles react to mouse movement, wait for stats numbers to count up, and tap through testimonial panels.
   - Click the **Dark Mode** toggle to see themes blend seamlessly.
2. **User Onboarding**:
   - Go to `/register` and create an account. *Note: Since this is the first user, the system automatically marks you as `ADMIN`.*
   - You can now access `/admin` dashboard safely.
3. **Application & Verification**:
   - Log out, go to `/apply` page. Enter sample information (e.g. invalid phone to trigger Zod messages).
   - Fix inputs, drag and drop a PDF file, watch the uploader progress, and click Submit.
   - Celebrate as the checkmark success card appears and **confetti showers the viewport**!
4. **Analytics Review**:
   - Log back into your Admin account, visit `/admin`.
   - Check out Recharts plotting your recent submission trend and role interests.
   - Filter rows, click **Mark Reviewed** to toggle review states, and tap **Export CSV** to download standard spreadsheets.

---

## 👩‍💻 Author & Intern Submission

Created with passion, clean code hygiene, and strict adherence to architectural standards by **Jagadish** for the **Full Stack Developer Internship** review. Designed to represent production-ready engineering.
