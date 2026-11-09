# 🚀 Vercel Deployment Guide for PalSU ETEEAPMS

This guide walks you through deploying the **PalSU ETEEAP Management System (`psu-eteeapms`)** to **[Vercel](https://vercel.com/)**.

---

## 📋 Table of Contents
1. [Prerequisites](#1-prerequisites)
2. [Deployment Modes](#2-deployment-modes)
3. [Method A: Vercel Web Dashboard (Recommended)](#3-method-a-vercel-web-dashboard-recommended)
4. [Method B: Vercel CLI (Command Line)](#4-method-b-vercel-cli-command-line)
5. [Environment Variables Reference](#5-environment-variables-reference)
6. [Database Setup (PostgreSQL with Supabase or Neon)](#6-database-setup-postgresql-with-supabase-or-neon)
7. [Running Migrations & Database Seeding](#7-running-migrations--database-seeding)
8. [Configuring Custom Domain](#8-configuring-custom-domain)
9. [Troubleshooting & Common Questions](#9-troubleshooting--common-questions)

---

## 1. Prerequisites

Before beginning, ensure you have:
- A **[GitHub](https://github.com/)** or **GitLab / Bitbucket** account.
- A **[Vercel](https://vercel.com/)** account (sign in with GitHub for seamless integration).
- (Optional for Production DB) A free **[Supabase](https://supabase.com/)** or **[Neon](https://neon.tech/)** account.
- Node.js 18+ and npm installed locally (if deploying via CLI or running migrations).

---

## 2. Deployment Modes

This application features a **resilient dual-mode architecture** (`lib/db.ts`):

| Mode | Database Requirement | Use Case | Setup Complexity |
| :--- | :--- | :--- | :--- |
| **🚀 Instant / Demo Mode** | None (Built-in In-Memory Store) | Fast preview, client demo, QA testing | **0 minutes** (Zero config) |
| **🏢 Production Mode** | PostgreSQL (Supabase / Neon / AWS RDS) | Institutional multi-user persistence | **5 minutes** (Supply `DATABASE_URL`) |

> **Note on Build Safety:** `package.json` specifies `"build": "prisma generate && next build"`. Prisma Client is generated during build time without requiring an active database connection, guaranteeing **zero build errors on Vercel**.

---

## 3. Method A: Vercel Web Dashboard (Recommended)

### Step 1: Push Repository to GitHub
If you haven't pushed this repository to your own GitHub account:
```bash
# Inside C:\g\palsu-eteeapms
git remote set-url origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
git push -u origin main
```

### Step 2: Import Project in Vercel
1. Log in to [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **"Add New..."** $\to$ **"Project"**.
3. Locate your repository (`palsu-eteeapms`) and click **"Import"**.

### Step 3: Configure Project Settings
Vercel automatically detects Next.js:
- **Framework Preset**: `Next.js`
- **Root Directory**: `./` (leave default)
- **Build Command**: `prisma generate && next build` (detected from `package.json`)
- **Output Directory**: `.next` (default)
- **Install Command**: `npm install` (default)

### Step 4: Add Environment Variables
In the **Environment Variables** section, expand and add the following keys:

| Key | Example / Recommended Value | Required |
| :--- | :--- | :--- |
| `NEXTAUTH_SECRET` | Generate via `openssl rand -base64 32` | **Yes** |
| `NEXTAUTH_URL` | `https://<your-project-name>.vercel.app` | **Yes** |
| `NODE_ENV` | `production` | **Yes** |
| `DATABASE_URL` | `postgresql://postgres.[REF]:[PASS]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true` | Optional (Prod DB) |
| `DIRECT_URL` | `postgresql://postgres:[PASS]@db.[REF].supabase.co:5432/postgres` | Optional (Prod DB) |

*(If deploying in Demo Mode, you can omit `DATABASE_URL` and `DIRECT_URL`; the system runs with the realistic pre-seeded in-memory store).*

### Step 5: Deploy
Click **"Deploy"**. Vercel will:
1. Clone the repo and install dependencies (`npm install`).
2. Run `prisma generate` to produce the TypeScript client.
3. Compile Next.js serverless functions and optimized static pages (`next build`).
4. Provide a live production URL: `https://palsu-eteeapms.vercel.app`.

---

## 4. Method B: Vercel CLI (Command Line)

You can also deploy directly from your local terminal using the Vercel CLI:

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Authenticate
```bash
vercel login
```

### Step 3: Deploy Preview
Navigate to the project directory and run:
```bash
cd C:\g\palsu-eteeapms
vercel
```
Follow the interactive prompts:
- *Set up and deploy?* $\to$ `y`
- *Which scope?* $\to$ Select your personal/team account
- *Link to existing project?* $\to$ `n`
- *Project name?* $\to$ `palsu-eteeapms`
- *Directory located?* $\to$ `./`
- *Want to modify settings?* $\to$ `n`

### Step 4: Add Production Environment Variables via CLI
```bash
vercel env add NEXTAUTH_SECRET production
# Paste your 32+ character random secret when prompted

vercel env add NEXTAUTH_URL production
# Enter: https://palsu-eteeapms.vercel.app

vercel env add DATABASE_URL production
# Paste your Supabase/Neon connection string (pooled)

vercel env add DIRECT_URL production
# Paste your Supabase/Neon direct connection string
```

### Step 5: Deploy to Production
```bash
vercel --prod
```

---

## 5. Environment Variables Reference

Here is a full `.env` template:

```env
# ==============================================================================
# PalSU ETEEAPMS Environment Configuration
# ==============================================================================

# Supabase Transaction Pooler (Port 6543) - Essential for Serverless Next.js
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

# Supabase Direct Connection (Port 5432) - Used for Prisma CLI migrations
DIRECT_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"

# NextAuth Authentication & Session Secret
NEXTAUTH_SECRET="psu-eteeap-secret-key-production-ready-2025"
NEXTAUTH_URL="https://palsu-eteeapms.vercel.app"

# Application Environment
NODE_ENV="production"
```

---

## 6. Database Setup (PostgreSQL with Supabase or Neon)

Because Vercel functions are **serverless** (spun up and down dynamically), a **connection pooler** (such as PgBouncer or Supabase Supavisor) is strongly recommended to prevent exhausting PostgreSQL connection limits.

### Option 1: Supabase (Recommended)
1. Create a free project at [supabase.com](https://supabase.com).
2. Choose a region close to your users (e.g., `Southeast Asia (Singapore) - ap-southeast-1` for PalSU).
3. Navigate to **Project Settings** $\to$ **Database** $\to$ **Connection string**:
   - Select **"URI"** tab.
   - For **Connection Pooling (Transaction mode)** on port `6543`:
     Copy as `DATABASE_URL` and append `?pgbouncer=true`.
   - For **Direct connection (Session mode)** on port `5432`:
     Copy as `DIRECT_URL`.

### Option 2: Neon Serverless Postgres
1. Create a free database at [neon.tech](https://neon.tech).
2. In the dashboard, copy the connection string.
3. Toggle **"Pooled connection"** checkbox to obtain the pooled URL for `DATABASE_URL`.
4. Copy the unpooled URL for `DIRECT_URL`.

---

## 7. Running Migrations & Database Seeding

Once your database is provisioned and your local `.env` has `DATABASE_URL` and `DIRECT_URL`:

### Step 1: Push Schema to PostgreSQL
```bash
cd C:\g\palsu-eteeapms
npm run db:push
```
*This synchronizes the Prisma schema (`prisma/schema.prisma`) directly with your cloud database without creating SQL migration clutter.*

### Step 2: Seed Initial Institutional Records
```bash
npm run db:seed
```
*This populates your live database with:*
- **5 Academic Programs** (`BSBA-BE`, `BSBA-FM`, `BSBA-HRM`, `BSBA-MM`, `BSPetE`).
- **5 Institutional Role Personas** (System Admin, Director, Staff, Faculty, Student).
- **Curriculum Courses & Prerequisites**.
- **AY 2025–2026 Academic Blocks & Modular Schedules** with Google Classroom links.
- **Realistic Student Portfolios, Credited Assessments & Admissions**.

---

## 8. Configuring Custom Domain

To link an institutional domain (e.g., `eteeap.psu.palawan.edu.ph` or your custom domain):
1. In the Vercel Dashboard, go to **Settings** $\to$ **Domains**.
2. Enter your domain (e.g. `eteeap.palawan.edu.ph`).
3. Configure the DNS records at your domain registrar:
   - For Apex domain (`example.com`): `A` record pointing to `76.76.21.21`
   - For Subdomain (`eteeap.example.com`): `CNAME` record pointing to `cname.vercel-dns.com`
4. Update `NEXTAUTH_URL` in Vercel Environment Variables to match your custom domain.
5. Vercel will automatically issue and renew a free **Let's Encrypt SSL/TLS Certificate**.

---

## 9. Troubleshooting & Common Questions

### Q1: Does the build fail if I don't supply a database?
**No.** The system includes a resilient fallback in `lib/db.ts` that will safely build and serve using the in-memory data store.

### Q2: Why do I need both `DATABASE_URL` and `DIRECT_URL`?
In serverless environments like Vercel, requests connect via a transaction pooler (PgBouncer) on port 6543 to manage connection volume. However, Prisma CLI commands (`prisma db push`, `prisma migrate`) require prepared statements and session locking that require a direct port 5432 connection (`DIRECT_URL`).

### Q3: How to re-seed or reset database in production?
The application includes an administrative API trigger. Logged in as System Administrator (`usr_admin`) at `/dashboard/admin`, click the **Database Administration** $\to$ **"Reset & Seed Database"** button to execute a clean re-hydration.

### Q4: Serverless Function Timeout
If any heavy report generation needs more time, you can configure function duration in `vercel.json`:
```json
{
  "functions": {
    "app/api/**/*": {
      "maxDuration": 30
    }
  }
}
```
*(On Vercel Hobby plan, max duration is 10s or 60s depending on plan tier).*

---

### 🎉 Ready to Deploy!
With these steps, your **PalSU ETEEAPMS** instance will be live on Vercel with high availability, global edge caching, and zero server maintenance!
