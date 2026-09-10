# PalSU-ETEEAPMS: ETEEAP Management System SaaS Dashboard

A full-stack SaaS web application for the **Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)** at Palawan State University, optimized for deployment on Vercel.

---

## 🏛️ System Overview

The **ETEEAP Management System** streamlines non-traditional education pathways by accrediting prior work experience, knowledge, and non-formal training into college credits under Philippine CHED guidelines.

The platform provides dedicated, role-filtered dashboards for all five institutional user types, powered by automated business logic validation engines.

---

## ⚡ Tech Stack

| Layer | Technology | Description |
| :--- | :--- | :--- |
| **Framework** | **Next.js 14 (App Router)** | TypeScript, Server Components & Route Handlers |
| **UI & Styling** | **Tailwind CSS & Lucide Icons** | PalSU institutional design system (Navy, Gold, Emerald) |
| **Database & ORM** | **Prisma ORM & PostgreSQL** | Dual-mode data layer (connection-pool ready via Supabase/Neon + resilient serverless store) |
| **Authentication** | **Role-Based Session Simulation** | 1-Click persona switcher across all 5 roles + credential session endpoints |
| **Deployment Target**| **Vercel Edge/Serverless** | Zero build-time database dependency errors |

---

## 👥 5 Role-Based Portals

### 1. 🛡️ System Admin (`/dashboard/admin`)
- **User Directory**: Create, inspect, assign roles, and manage users across all 5 tiers.
- **Academic Programs Overview**: Monitor degree programs, unit caps, and accreditation statuses.
- **System Metrics & Architecture**: Monitor serverless operational status and dual-mode database health.
- **Database Utilities**: 1-click database re-seed and reset controls.

### 2. 🎓 ETEEAP Director (`/dashboard/director`)
- **Curriculum & Prerequisite Builder**: Manage degree programs and define course prerequisite chains (e.g., `HRM 101` $\to$ `HRM 211` $\to$ `HRM 311`).
- **Academic Term & Blocks**: Configure Subject Blocks (start/end dates, max subject caps, and grading deadlines).
- **Working-Adult Schedule Manager**: Open modular schedules for working professionals (M-F 7–9 PM, Sat 1–3 PM, 3–5 PM, 7–9 PM).
- **Equivalency & Prior Learning Evaluation**: Evaluate candidate work experience and issue `CREDITED` (with equivalent grade) or `TO_TAKE` modular decisions.
- **Two-Key Schedule Approvals**: Review student registrations and grant the **Director Key**.
- **Graduation Audit Engine**: Run automated graduation clearance audits computing earned units vs. required units with course-by-course status.

### 3. 📋 Office Staff (`/dashboard/staff`)
- **10-Point CHED Document Checklist**: Verify mandatory requirements with 1-click Approve/Reject and staff remarks:
  1. Comprehensive Curriculum Vitae (CV)
  2. Certificate of Employment (COE with min 5 yrs)
  3. Transcript of Records (TOR / Form 137)
  4. PSA Authenticated Birth Certificate
  5. NBI or Police Clearance
  6. Certificates of Relevant Seminars & Trainings
  7. Valid Government-Issued ID
  8. Letter of Intent to ETEEAP Director
  9. Employer Recommendation / Endorsement
  10. Comprehensive Portfolio of Evidence
- **Certificate of Registration (COR) Payment Encoder**: Encode Official Receipt number, amount paid, and payment date to promote candidate to **ENROLLED**.
- **Admissions Student Master List**: Track student progression across stages.

### 4. 👨‍🏫 Teacher / Faculty (`/dashboard/teacher`)
- **Faculty Schedule Bidding**: Browse unassigned modular evening/weekend slots and claim teaching assignments.
- **Class Rosters & 1-Click "Admit"**: View registered students and grant the **Faculty Key** (Key 2 of Two-Key Admission).
- **Grade Entry Matrix**: Interactive grade submission grid (1.00 to 5.00, INC, DRP) with automated pass/fail detection ($\text{Passed} \iff \text{Grade} \le 3.00$).
- **Grading Deadline Guard**: Enforces submission cutoffs based on block grading deadlines with a real-time countdown.

### 5. 🎒 Student / Candidate (`/dashboard/student`)
- **10-Point Document Upload Hub**: Track checklist review status and upload documentation.
- **Curriculum Roadmap**: Visual breakdown of **Credited** vs. **To-Take** modular subjects with progress bar.
- **Interactive Schedule Selector**:
  - **Live Conflict Detector**: Programmatically prevents time collisions with instant warning banners.
  - **Prerequisite Guard**: Prevents selecting advanced subjects unless prerequisites are credited or passed.
- **My Classes & Two-Key Tracker**: Real-time status display for Director Approval and Faculty Admission keys.

---

## 🧠 Core Business Logic Engines

### 1. Conflict Detector
Rejects schedule submissions when:
$$\text{Day}_A = \text{Day}_B \land (\text{Start}_A < \text{End}_B \land \text{Start}_B < \text{End}_A)$$
Returns `409 Conflict` with exact conflicting course and timeslot details.

### 2. Prerequisite Guard
Prevents course registration unless `course.prerequisiteCourseId` is:
1. Marked as `CREDITED` in the student's equivalency assessment, OR
2. Completed with $\text{passed} = \text{true}$ in a previous student schedule.

### 3. Two-Key Admission Engine
Registrations remain in `PENDING` until both cryptographic/institutional keys are granted:
- `directorApproved === true` (Key 1)
- `teacherAdmitted === true` (Key 2)

### 4. Graduation Audit Engine
Evaluates student transcript against curriculum:
$$\text{Earned Units} = \sum_{\text{Credited}} \text{Units} + \sum_{\text{Passed}} \text{Units}$$
Calculates completion percentage and clearance for graduation.

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js 18+ (Tested on Node.js v24)
- npm 9+

### Installation
```bash
# 1. Clone repository
cd PSU-ETEEAPMS

# 2. Install dependencies
npm install

# 3. Generate Prisma client
npx prisma generate

# 4. Run database seed script (optional for PostgreSQL)
npm run db:seed

# 5. Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to access the landing page and switch between all five role portals with one click!

---

## ☁️ Deployment on Vercel

This repository is architected for zero-configuration, zero build-time database dependency errors on Vercel:

1. Push code to GitHub/GitLab.
2. Import project in Vercel.
3. (Optional) Set `DATABASE_URL` in Vercel Project Settings to your PostgreSQL instance (Neon, Supabase, Railway, etc.).
4. Click **Deploy**. The build will run `prisma generate && next build` and succeed with **zero build-time database errors**.
