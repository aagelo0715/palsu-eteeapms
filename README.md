# PalSU-ETEEAPMS: ETEEAP Management System SaaS Platform
> **Official Web Platform for the Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)**  
> **Palawan State University (PalSU)** — Puerto Princesa City, Palawan, Philippines

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma_ORM-5.22-2D3748?logo=prisma)](https://www.prisma.io/)
[![Deployment](https://img.shields.io/badge/Deployment-Vercel%20%7C%20Docker%20%7C%20GCP-blueviolet)](file:///c:/PSU-ETEEAPMS/GCP_DEPLOYMENT_GUIDE.md)

---

## 📖 Quick Links
- **[Comprehensive Project Documentation (Architecture, Engines & APIs)](./PROJECT_DOCUMENTATION.md)**
- **[Vercel Serverless Deployment Guide](./VERCEL_DEPLOYMENT_GUIDE.md)**
- **[Google Cloud Platform (GCP) Deployment Guide](./GCP_DEPLOYMENT_GUIDE.md)**

---

## 🏛️ System Overview

The **PalSU ETEEAP Management System** is a full-stack, enterprise-ready web platform developed for Palawan State University. Designed in strict compliance with Commission on Higher Education (CHED) policies, the platform accelerates bachelor's degree attainment for qualified working professionals by assessing, accrediting, and equivalating prior experiential learning and professional competencies into collegiate credits.

The system features **five dedicated, role-tailored institutional portals** powered by automated validation engines for curriculum unit computation, schedule conflict detection, prerequisite chain enforcement, two-key admissions clearance, and Google Classroom modular delivery.

---

## ⚡ Technology Stack

| Layer | Technology | Key Capabilities |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js 14.2 (App Router)** | Server Components (RSC), Client Components (`"use client"`), dynamic routing |
| **Language** | **TypeScript 5.7** | End-to-end type safety, unified domain interfaces (`lib/types.ts`) |
| **Styling & System** | **Tailwind CSS 3.4** | PalSU institutional palette (Navy `#0c3b6d`, Gold `#f59e0b`, Emerald `#10b981`) |
| **Print Engine** | **CSS `@media print` + React Portals** | Dedicated 1-page landscape layouts, print tree isolation via `createPortal` |
| **Iconography** | **Lucide React** | Consistent institutional icons across all modules and modals |
| **Database & ORM** | **Prisma ORM 5.22 + PostgreSQL** | Relational modeling with dual-mode resilient in-memory fallback (`lib/db.ts`) |
| **Dev & Seed Tooling**| **tsx & Prisma Migrate** | Rapid database migration, seeding, and in-memory schema hydration |
| **Containerization** | **Docker & Nginx** | Multi-stage Dockerfile, docker-compose, and reverse proxy configuration |

---

## ✨ Key System Innovations

1. **Dynamic Curriculum Required Units**:
   - Program required units are **dynamically computed** as the exact sum of all courses currently listed in the program's curriculum matrix ($\sum \text{Course Units}$), rather than fixed arbitrarily.
2. **Cross-Program Course Selection**:
   - When building curricula, the ETEEAP Director can either create brand new subjects or **choose from existing courses already registered in other programs** with automatic pre-population.
3. **Google Classroom Modular Sync**:
   - Faculty members can assign and update **Google Classroom URLs** for their modular teaching schedules. Updates immediately reflect on enrolled students' dashboards with a 1-click **Join Google Classroom** launch button.
   - Physical room references have been removed in favor of official online modular delivery.
4. **1-Page Landscape Printable Weekly Schedule**:
   - Official weekly class schedule matrix modal organized with **Days as Columns (Sunday to Saturday)** and **Time Slots / Durations as Rows**.
   - Custom print isolation rules ensure the background dashboard is excluded and output fits on **exactly 1 landscape page**.
5. **Two-Key Admission Clearance Engine**:
   - Course registration requires dual-authorization: **Key 1 (Director Approval)** and **Key 2 (Faculty Roster Admission)**.
6. **Prior Learning Equivalency & Assessment Engine**:
   - Direct accreditation of prior coursework (Previous TOR) or professional competency (Work Portfolio) with equivalent grades and justification remarks.
7. **Structured Legal Name & Professional Titles**:
   - User names are segmented into distinct legal fields: **Prefix / Salutation Title** (`Atty.`, `Engr.`, `Dr.`, `Prof.`, etc.), **First Name**, **Middle Name**, **Last Name**, **Name Extension** (`Jr.`, `Sr.`, `III`), and **Professional Suffix Titles** (`CPA`, `MBA`, `PhD`, `PECE`, `RN`).
8. **Active Academic Block Term (Aug 31 – Oct 3) with Ongoing Classes**:
   - 1st Academic Block (`blk_1`) configured from **Aug. 31 to Oct. 3, 2025** with classes currently ongoing in session.
   - Complete Sunday-to-Saturday schedule coverage (14 ongoing modular classes) with active Google Classroom URLs and realistic high-density enrollment (**21 to 30 students per class**).
9. **Gated 10-Point CHED Checklist Verification**:
   - The 10-point checklist tables in both the Staff and Director portals default to `"-Select Candidate-"`. The 10 regulatory checklist items are strictly revealed only when an active candidate is chosen, preventing dossier mix-ups.
10. **Interactive Document Preview & Inspection Modal (`DocumentPreviewModal`)**:
    - Full-screen digital document reader supporting PDFs and high-resolution images (`.pdf`, `.png`, `.jpeg`, `.webp`) with zoom controls, 90-degree rotation, authenticated download, and in-place institutional approval/rejection remarks.
11. **Isolated Office Staff Workspaces**:
    - Office staff views are cleanly scoped to the selected panel (Dashboard, Applicants, 10-Point Checklist, COR Payment, Class Sections, or Student Directory), isolating complex workflows into dedicated views.
12. **Faculty Assigned-Class Scoping & Assessor Gating**:
    - Instructors only access rosters and grade matrices for their officially assigned modular sections.
    - Prior learning evaluation is restricted strictly to designated assessors and only surfaces candidates actively awaiting assessment.
13. **Public Online Application Portal & Director Credential Issuance**:
    - Direct candidate onboarding via `/apply` with instant dossier capture and 1-click credential slip issuance by the Director upon interview clearance.

---

## 👥 5 Institutional Role Portals

```mermaid
graph LR
    User([Institutional User]) --> Auth[Official Role Login /login]
    Auth --> Admin["System Admin (/dashboard/admin)"]
    Auth --> Director["ETEEAP Director (/dashboard/director)"]
    Auth --> Staff["Admissions Secretariat / Staff (/dashboard/staff)"]
    Auth --> Teacher["Faculty / Assessor (/dashboard/teacher)"]
    Auth --> Student["Candidate Student (/dashboard/student)"]
    Applicant([Public Applicant]) --> Apply["Online Application Form (/apply)"]
```

### 1. 🛡️ System Administrator (`/dashboard/admin`)
- **User Directory**: Full CRUD controls across all 5 user tiers (Admin, Director, Staff, Teacher, Student).
- **Academic Programs Overview**: Inspect degree programs, total unit requirements, and accreditation statuses.
- **System Architecture & Dual-Mode Status**: Live operational monitor tracking serverless latency and in-memory/PostgreSQL data modes.
- **Database Administration**: 1-click database re-seed and reset triggers.

### 2. 🎓 ETEEAP Director (`/dashboard/director`)
- **Applicant Intake & Credential Issuance**:
  - Review submitted applicant dossiers with complete 10-point CHED regulatory requirements.
  - Generate and issue official student login credentials and printable credential slips.
- **Candidate Interviews & Assessor Designation Desk**:
  - Schedule and document qualifying executive admissions interviews (Date, Time, Venue, and Director Notes).
  - Designate and assign college faculty assessors to candidate dossiers.
- **10-Point CHED Document Checklist**:
  - Dedicated dossier panel (`/dashboard/director#documents`) with candidate selection gating (`-Select Candidate-`).
  - Strict conditional rendering: CHED 10 items only display when a candidate is chosen.
  - Interactive **View / Check File** modal (`DocumentPreviewModal`) for inspecting, zooming, rotating, approving, or rejecting digital document scans.
- **Curriculum & Prerequisite Builder**:
  - Add courses to programs with enforced prerequisite chains (e.g., `HRM 101` $\to$ `HRM 211` $\to$ `HRM 311`).
  - **Cross-Program Course Reuse**: Select from courses already added in other programs.
  - Interactive Visual Prerequisite Graph view (`PrerequisiteGraphView`).
  - Live recalculation of program required units.
- **Academic Block Manager**: Set start/end dates, subject caps, and grading deadlines for intensive modular phases.
- **Modular Schedule Manager**: Dispatch evening/weekend schedules (M–F 7–9 PM, Sat 1–3 PM, 3–5 PM, 7–9 PM).
- **Two-Key Admission Key 1**: Review student registrations and grant Director Approval.
- **Graduation Clearance Audit Engine**: Automated audit calculating earned units vs. required units with printable graduation clearance certificates.

### 3. 📋 Office Staff — Admissions Secretariat (`/dashboard/staff`)
- **Isolated Workspace Mode**:
  - Clean modular navigation: selecting a workspace (Dashboard, Applicants, 10-Point Checklist, COR Payment, Class Sections, Student Directory) displays **only the active panel**, eliminating visual clutter.
- **CHED-Mandated 10 ETEEAP Application Checklist Items**:
  - Defaults to `"-Select Candidate-"`.
  - **Candidate Selection Gating**: The 10-item checklist table is hidden until a candidate is selected, displaying a clear placeholder prompt.
  - **Document Preview & Inspection Modal (`DocumentPreviewModal`)**: Open, zoom, rotate, and verify submitted PDF/image scans, record institutional verification remarks, or upload/replace scans.
  - Progress tracker showing verified percentage ($X / 10\text{ Approved}$).
  - Print Candidate Admission Endorsement Slip (`PrintableEndorsementModal`).
- **Certificate of Registration (COR) Payment Encoder**:
  - Encode Official Receipt (OR) Number, amount paid, and payment date to promote candidates to officially **ENROLLED**.
  - Automatically generates official PalSU Student ID numbers using track-specific curriculum prefixes.
  - Printable official Certificate of Registration (`PrintableCORModal`).
- **Class Sections & Rosters**: View enrollment distributions across modular sections with PalSU Form 101-R printing.
- **Student Directory**: Complete directory of all candidates tracking progression across all admissions stages.

### 4. 👨‍🏫 Faculty Instructor / Assessor (`/dashboard/teacher`)
- **Strict Assigned-Class Scoping**:
  - In **Class Rosters** and the **Grade Entry Matrix**, instructors only see and select classes they are actively assigned to (`teacherId === currentTeacher.id`), preventing unauthorized cross-instructor grading.
- **Prior Learning Review & Subject Assessment**:
  - Restricted strictly to designated faculty assessors.
  - Filtered candidate selection: displays only candidates requiring evaluation (`ASSESSMENT` / `FOR_EVALUATION`). Candidates with completed evaluations are automatically removed from the pending list.
  - Program courses only populate after a candidate is actively selected.
  - Assign `CREDITED` (with equivalent grade 1.00–3.00, credit source, and justification) or `TO_TAKE`.
- **Faculty Schedule Bidding**: Browse unassigned modular classes and claim teaching assignments.
- **Google Classroom Management**: Assign and update Google Classroom meeting/stream URLs directly on class cards.
- **Class Rosters & 1-Click "Admit"**: View candidate profiles and grant the **Faculty Key** (Key 2 of Two-Key Admission).
- **Interactive Grade Matrix**: Submit modular grades (1.00 to 5.00, INC, DRP) with instant GPA and passing percentage analytics ($\text{Passed} \iff \text{Grade} \le 3.00$).
- **Grading Deadline Guard**: Countdown monitor enforcing block grading deadlines.
- **Printable Weekly Timetable**: 1-page landscape schedule matrix (Sunday to Saturday).
- **Official Institutional Printouts**:
  - **PalSU Form 101-R**: Official Class Section Roster.
  - **PalSU Form 102-G**: Official Report of Grades.

### 5. 🎒 Student Candidate (`/dashboard/student`)
- **10-Point Document Upload Hub**: Upload mandatory CHED requirements with real-time verification tracking and in-browser previewing.
- **Curriculum Roadmap & Accreditation Status**:
  - Visual breakdown of Credited vs. To-Take modular subjects.
  - **View Accredited Courses Modal**: Comprehensive table of credited courses with grades, units, credit sources (Previous TOR vs. Work Portfolio), and justification remarks.
- **Interactive Schedule Selector**:
  - **Live Conflict Detector**: Programmatically warns of timeslot collisions.
  - **Prerequisite Guard**: Prevents enrollment in advanced subjects unless prerequisites are satisfied.
- **My Classes & Two-Key Tracker**: Live status tracker for Director Key and Faculty Key.
- **Join Google Classroom**: 1-click launch button for all enrolled courses.
- **Printable Weekly Timetable**: Generate and print official 1-page weekly schedule matrix.

---
---

## 📊 Pre-Loaded Institutional Demo Dataset

The platform is pre-hydrated with a comprehensive, realistic university dataset meeting strict accreditation criteria:

| Metric | Required / Standard | Seeded Count | Details |
| :--- | :--- | :--- | :--- |
| **Degree Programs** | Official PalSU Curricula (SY 2018-2019) | **5 Programs** | BSBA-BE (146 units), BSBA-FM (146 units), BSBA-HRM (146 units), BSBA-MM (155 units), BSPetE (212 units) |
| **Curriculum Courses** | Complete BOR Res. No. 62, s. 2019 | **270 Courses** | Full 1st–4th Year & Summer subjects with enforced prerequisite chains |
| **Total Enrolled / Registered Students**| $\ge 160$ students | **170 Students** | 101 Enrolled, 19 in Assessment, 11 for Interview, 11 for Assessment, 5 Graduated |
| **New Applicants** | $\ge 20$ applicants | **23 Applicants** | 11 `APPLICANT`, 12 `DOCUMENT_VERIFICATION` with 10-point CHED requirements |
| **Total Institutional Users** | All 5 User Roles | **175 Users** | 1 Admin, 1 Director, 1 Staff, 2 Faculty Teachers, 170 Students |
| **Modular Schedules** | Google Classroom | **7 Schedules** | Evening & weekend timeslots with direct Google Classroom link integration |

---

## 🧠 Core Business Logic Engines

### 1. Prerequisite Enforcement Guard
A student cannot register for course $C$ unless its prerequisite $P$ satisfies:
$$\text{Status}(P) = \text{CREDITED} \;\lor\; (\text{Completed}(P) \land \text{Grade}(P) \le 3.00)$$

### 2. Schedule Timeslot Conflict Detector
Rejects schedule registrations when:
$$\text{Day}_A = \text{Day}_B \land (\text{Start}_A < \text{End}_B \land \text{Start}_B < \text{End}_A)$$

### 3. Two-Key Admission Engine
Confirmed enrollment requires both keys:
$$\text{Admission Confirmed} \iff (\text{directorApproved} = \text{true}) \land (\text{teacherAdmitted} = \text{true})$$

### 4. Dynamic Curriculum Units Engine
$$\text{Total Program Units} = \sum_{c \in \text{Curriculum}} c.\text{units}$$

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js**: v18.0.0 or later (Tested on Node.js v20 and v24)
- **npm**: v9.0.0 or later

### Installation & Setup
```bash
# 1. Clone the repository
git clone https://github.com/aagelo0715/palsu-eteeapms.git
cd palsu-eteeapms

# 2. Setup environment configuration
cp .env.example .env

# 3. Install dependencies
npm install

# 4. Generate Prisma client
npm run db:generate

# 5. Start the local development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser. You can log in via **[http://localhost:3000/login](http://localhost:3000/login)** using the institutional seed accounts (Default development password: `Palsu@dev2025`):

| Role | Name | Email | Dev Password | Access Dashboard |
| :--- | :--- | :--- | :--- | :--- |
| **System Administrator** | Engr. Marcus T. Brody, PECE | `admin@psu.palawan.edu.ph` | `Palsu@dev2025` | `/dashboard/admin` |
| **ETEEAP Director** | Dr. Eleanor M. Vance, PhD | `director@psu.palawan.edu.ph` | `Palsu@dev2025` | `/dashboard/director` |
| **Admissions Secretariat (Staff)** | Ms. Maria Clara Santos | `staff@psu.palawan.edu.ph` | `Palsu@dev2025` | `/dashboard/staff` |
| **Faculty Assessor (Business)** | Prof. Roberto Cruz, MBA | `teacher@psu.palawan.edu.ph` | `Palsu@dev2025` | `/dashboard/teacher` |
| **Faculty Assessor (Accountancy)**| Dr. Teresa Aquino, CPA | `teresa.aquino@psu.palawan.edu.ph` | `Palsu@dev2025` | `/dashboard/teacher` |

---

## 🧪 Comprehensive Testing & Verification Suites

The system includes automated verification and regression suites across TypeScript types, business rules, document uploads, and candidate lifecycles:

| Command | Suite | Purpose |
| :--- | :--- | :--- |
| `npm run typecheck` | TypeScript Type Checker | Verifies zero compiler and type errors (`tsc --noEmit`) |
| `npm run test:verify` | Domain Logic & Curriculum Invariants | Asserts all 5 curricula unit sums (146, 155, 212), prerequisite references, and 10 CHED requirements |
| `npm run test:uploads` | Document & Upload Security | Validates binary magic-byte inspection (PDF, PNG, JPEG), traversal prevention, and size bounds |
| `npm run test:smoke` | Live Route & Auth Smoke Tests | Asserts 25/25 routes, pages, and RBAC authorization codes |
| `npm run test:workflow`| End-to-End Institutional Workflow | Simulates the complete 9-stage candidate lifecycle (Intake $\rightarrow$ Docs $\rightarrow$ Interview $\rightarrow$ Crediting $\rightarrow$ COR $\rightarrow$ Two-Key Class Admission $\rightarrow$ Grading $\rightarrow$ Graduation Clearance) |
| `npm test` | Core Test Suite | Runs `typecheck`, `test:verify`, and `test:uploads` in sequence |

---

## 🐳 Docker Deployment

You can run the full application using Docker and Docker Compose:

```bash
# Build and start container with Docker Compose
docker-compose up -d --build

# Inspect running container logs
docker-compose logs -f app
```

The application will be accessible at [http://localhost:3000](http://localhost:3000).

---

## ☁️ Production Deployment

### Vercel Serverless
The repository features a **resilient dual-mode data layer** (`lib/db.ts`) that runs seamlessly on Vercel without requiring a database connection during the build step:
1. Push repository to GitHub or GitLab.
2. Import repository into Vercel.
3. (Optional) Supply `DATABASE_URL` in Project Settings if using an external PostgreSQL instance (Neon, Supabase, Railway).
4. Click **Deploy**. The build will run `prisma generate && next build` and succeed with **zero build-time database errors**.

### Google Cloud Platform (GCP)
For production deployment on GCP Compute Engine or Cloud Run, refer to the complete step-by-step instructions in **[GCP_DEPLOYMENT_GUIDE.md](./GCP_DEPLOYMENT_GUIDE.md)**.

---

## 📄 Documentation & References
- **Detailed Architectural Specification**: [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md)
- **Vercel Serverless Deployment Guide**: [VERCEL_DEPLOYMENT_GUIDE.md](./VERCEL_DEPLOYMENT_GUIDE.md)
- **GCP Production Setup Guide**: [GCP_DEPLOYMENT_GUIDE.md](./GCP_DEPLOYMENT_GUIDE.md)

---

## ⚖️ License & Governance
Developed for **Palawan State University (PalSU)** under the **Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)** in compliance with Philippine Commission on Higher Education (CHED) regulatory frameworks. All rights reserved.
