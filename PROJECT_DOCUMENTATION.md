# Palawan State University — ETEEAP Management System (PalSU-ETEEAPMS)
## Comprehensive Technical Documentation & Architecture Specification

---

## 1. Executive Summary

The **Expanded Tertiary Education Equivalency and Accreditation Program Management System (PalSU-ETEEAPMS)** is an enterprise-grade academic management and accreditation platform designed for Palawan State University (PalSU). In accordance with Commission on Higher Education (CHED) policies, the system provides accelerated degree completion pathways for qualified working professionals by assessing and accrediting prior workplace learning, professional competencies, and non-formal educational achievements into equivalent academic credits.

The system features five specialized institutional portals (System Administrator, University ETEEAP Director, Office Staff, Faculty Instructor / Assessor, and Candidate Student), supported by automated business logic engines for prerequisite verification, timeslot conflict prevention, two-key admission approval, dynamic curriculum unit calculation, Google Classroom modular sync, and official registrar document generation.

---

## 2. Technology Stack

### 2.1 Frontend & Application Layer
- **Framework**: **Next.js 14.2 (App Router Architecture)**
  - Server-Side Rendering (SSR) & Static Site Generation (SSG)
  - React Server Components (RSC) and Client Components (`"use client"`)
  - Built-in Next.js Route Handlers (`app/api/**/route.ts`)
- **Language**: **TypeScript 5.7**
  - Strict type checking, shared domain interfaces (`lib/types.ts`)
- **Styling & Design System**: **Tailwind CSS 3.4 & Vanilla CSS**
  - PalSU institutional color palette (Deep Navy Blue `#0c3b6d`, Warm Amber Gold `#f59e0b`, Emerald Green `#10b981`, and Slate)
  - Responsive layout design (Mobile, Tablet, Desktop)
  - Isolated `@media print` stylesheets with dedicated landscape rules
- **Icons & Visuals**: **Lucide React** (`lucide-react`)
  - Cohesive iconography across all dashboards and modal controllers
- **DOM & Document Portal**: **React DOM (`createPortal`)**
  - Used for document-level modal isolation during browser print previews

### 2.2 Backend & Data Layer
- **ORM**: **Prisma ORM 5.22**
  - Type-safe query building, database migrations, and declarative schema modeling (`prisma/schema.prisma`)
- **Database Engine**: **Dual-Mode Resilient Architecture**
  - **Production Mode**: PostgreSQL (connection pool ready for Neon, Supabase, AWS RDS, GCP Cloud SQL)
  - **In-Memory / Serverless Fallback**: High-performance in-memory repository pattern (`lib/db.ts`) pre-seeded with realistic institutional test data (`lib/seed-data.ts`). Guarantees zero build-time and zero runtime database dependency errors during edge or serverless deployment.
- **Runtime Environment**: **Node.js 18+ / Node.js 20+**
- **Containerization & Deployment**:
  - Multi-stage Dockerfile
  - Docker Compose (`docker-compose.yml`)
  - Nginx reverse proxy configuration (`nginx.conf`)
  - Vercel Serverless / Google Cloud Platform (GCP Compute Engine & Cloud Run)

---

## 3. System Architecture & Component Hierarchy

```mermaid
graph TD
    A[PalSU ETEEAP Client Application] --> B[Next.js App Router Middleware & Routing]
    B --> C[Public & Auth Routes]
    B --> D[Role-Based Dashboards]
    B --> E[REST API Handlers]

    C --> C1[Landing Page /]
    C --> C2[Login & Authentication /login]
    C --> C3[Online Application /apply]

    D --> D1[System Administrator /dashboard/admin]
    D --> D2[ETEEAP Director /dashboard/director]
    D --> D3[Admissions Secretariat /dashboard/staff]
    D --> D4[Faculty Assessor /dashboard/teacher]
    D --> D5[Candidate Student /dashboard/student]

    E --> E1[/api/auth/session]
    E --> E2[/api/programs]
    E --> E3[/api/courses]
    E --> E4[/api/schedules]
    E --> E5[/api/enrollments]
    E --> E6[/api/assessments]
    E --> E7[/api/requirements]
    E --> E8[/api/applicants]
    E --> E9[/api/cor]
    E --> E10[/api/grades]
    E --> E11[/api/audit]
    E --> E12[/api/admissions]

    E --> F[Dual-Mode Data Layer lib/db.ts]
    F --> G[(PostgreSQL Database)]
    F --> H[(In-Memory Resilient Store)]
```

---

## 4. Database Schema & Data Models

### 4.1 Prisma Schema Overview (`prisma/schema.prisma`)

| Model | Description | Key Attributes |
| :--- | :--- | :--- |
| `User` | Institutional users across all 5 tiers | `id`, `prefixTitle`, `firstName`, `middleName`, `lastName`, `nameExtension`, `suffixTitle`, `name`, `email`, `role`, `department`, `enrollmentStatus`, `studentIdNumber` |
| `Program` | ETEEAP Degree Programs | `id`, `code`, `name`, `description`, `totalUnits`, `isActive` |
| `Course` | Academic Curriculum Subjects | `id`, `code`, `title`, `units`, `programId`, `prerequisiteCourseId` |
| `AcademicYear` | Institutional Academic Years | `id`, `label`, `isCurrent`, `startDate`, `endDate` |
| `SubjectBlock` | Intensive Modular Term Phases | `id`, `blockNumber`, `name`, `startDate`, `endDate`, `gradingDeadline`, `maxSubjects` |
| `Schedule` | Modular Class Timeslots | `id`, `courseId`, `blockId`, `dayOfWeek`, `startTime`, `endTime`, `teacherId`, `room`, `googleClassroomUrl` |
| `StudentSchedule`| Candidate Enrollment & Two-Key Tracker | `id`, `studentId`, `scheduleId`, `directorApproved`, `teacherAdmitted`, `grade`, `passed` |
| `ApplicationRequirement` | 10-Point CHED Document Items | `id`, `studentId`, `documentType`, `documentName`, `fileUrl`, `status`, `remarks` |
| `SubjectAssessment` | Prior Learning & Equivalency Record | `id`, `studentId`, `courseId`, `status`, `basisExperience`, `grade`, `creditSource` |

---

## 5. Core Business Logic Engines

The system enforces rigorous academic policies through dedicated utility modules in [`lib/business-logic.ts`](file:///c:/PSU-ETEEAPMS/lib/business-logic.ts):

### 5.1 Dynamic Curriculum Units Engine
- **Formula**:
  $$\text{Required Units} = \sum_{c \in \text{Curriculum}} c.\text{units}$$
- Rather than a hardcoded number, each academic program's required units dynamically compute from the exact sum of courses registered in its curriculum matrix.
- When an administrator or director adds, edits, or deletes a course in a program, the program's required units instantly recalculate.

### 5.2 Conflict Detector
- Validates student schedule registrations and prevents timeslot overlaps.
- Two schedules $A$ and $B$ collide if:
  $$A.\text{dayOfWeek} = B.\text{dayOfWeek} \land (A.\text{startTime} < B.\text{endTime} \land B.\text{startTime} < A.\text{endTime})$$
- Returns an immediate conflict response with exact course codes and collision times.

### 5.3 Prerequisite Enforcement Guard
- Prevents candidates from registering for higher-level courses unless all defined prerequisites are met:
  1. The prerequisite course is evaluated as `CREDITED` in the student's `SubjectAssessment`, OR
  2. The prerequisite course was previously completed with $\text{passed} = \text{true}$ ($\text{Grade} \le 3.00$).

### 5.4 Two-Key Admission Protocol
- ETEEAP candidate class admissions require verification from both academic leadership and faculty:
  - **Key 1 (Director Key)**: `directorApproved === true` (Granted by the University ETEEAP Director).
  - **Key 2 (Faculty Key)**: `teacherAdmitted === true` (Granted by the assigned class instructor).
- Enrollment state transitions:
  - $\text{Pending Key 1 \& 2} \implies \text{Admissions Pending}$
  - $\text{Key 1 Granted} \land \text{Key 2 Pending} \implies \text{Awaiting Faculty Roster Clearance}$
  - $\text{Key 1 \& 2 Granted} \implies \text{Confirmed / Official Admission}$

### 5.5 Grading Deadline & Pass/Fail Evaluator
- Compares the current local date with the Subject Block's `gradingDeadline`.
- Automatic pass/fail assignment:
  $$\text{passed} = (\text{grade} \in [1.00, 3.00])$$
  Any grade $> 3.00$, `"INC"` (Incomplete), or `"DRP"` (Dropped) automatically marks the course as failed or non-credited.

### 5.6 Graduation Audit Clearance Engine
- Computes degree completion by summing:
  $$\text{Total Units Completed} = \sum_{\text{Credited}} \text{Units} + \sum_{\text{Passed Modular}} \text{Units}$$
- If $\text{Total Units Completed} \ge \text{Program Required Units}$ and all curriculum subjects are satisfied, the candidate is flagged as **Cleared for ETEEAP Graduation**.

### 5.7 Structured Legal Name & Professional Titles Engine
- Rather than a single monolithic name string, institutional user identities are segmented into distinct legal and professional components:
  - **Prefix / Salutation Title** (`prefixTitle`): e.g. `Atty.`, `Engr.`, `Dr.`, `Prof.`, `Arch.`, `Mr.`, `Ms.`
  - **First Name** (`firstName`): Legal given name
  - **Middle Name / Initial** (`middleName`): Full middle name or formal middle initial
  - **Last Name** (`lastName`): Family / surname
  - **Name Extension** (`nameExtension`): Generational suffix e.g. `Jr.`, `Sr.`, `III`, `IV`
  - **Professional Titles / Suffix** (`suffixTitle`): Post-nominal credentials e.g. `CPA`, `MBA`, `PhD`, `RN`, `PECE`, `LPT`
- The system automatically compiles the standardized formal representation:
  $$\text{Full Name} = [\text{prefixTitle}] \; \text{firstName} \; [\text{middleName}] \; \text{lastName} \; [\text{nameExtension}] [, \text{suffixTitle}]$$
- In candidate tables and printable documents (PalSU Form 101-R, Form 102-G, ETEEAP Application Form), titles and name parts are rendered with dedicated badges and individual column breakdowns.

### 5.8 10-Point CHED Document Verification & Gated Inspection Engine
- Candidate document dossiers contain 10 mandatory CHED regulatory requirements:
  1. Comprehensive Curriculum Vitae (CV)
  2. Certificate of Employment (COE with min 5 yrs professional experience)
  3. Official Transcript of Records (TOR / Form 137)
  4. PSA Authenticated Birth Certificate
  5. NBI or Police Clearance
  6. Certificates of Relevant Seminars, Trainings & Workshops
  7. Valid Government-Issued Identification
  8. Letter of Intent addressed to ETEEAP Director
  9. Employer Recommendation / Endorsement
  10. Comprehensive Work Portfolio of Evidence
- **Selection Gating**: In both the Admissions Secretariat (Staff) and ETEEAP Director dashboards, candidate selection defaults to `"-Select Candidate-"`. The 10-item checklist table is strictly hidden until a candidate is actively selected, preventing cross-dossier errors during accreditation audits.
- **In-Memory & Persistent Binary Storage**: Uploaded documents are converted on the client via `FileReader.readAsDataURL` into Base64 Data URIs (`data:application/pdf;base64,...` or `data:image/...`), stored within `ApplicationRequirement.fileUrl`, and rendered dynamically via browser Blobs (`URL.createObjectURL(blob)`) for instantaneous in-browser previewing, zooming, rotation, and file replacement.

### 5.9 Role-Based Scope Guards
- **Faculty Assigned-Class Scoping**: Instructors can only view rosters and enter grades for classes where `schedule.teacherId === currentTeacher.id`, preventing accidental or unauthorized grade manipulation across instructors.
- **Prior Learning Evaluation Gating**: Assessors can only evaluate candidates in `ASSESSMENT` / `FOR_EVALUATION` status. Completed evaluations automatically dismiss the candidate from the pending list. Program courses are only retrieved after a candidate is actively selected.

---

## 6. System Features by User Role

### 6.1 🛡️ System Administrator Portal (`/dashboard/admin`)
- **User Directory Management**:
  - Full CRUD operations on user accounts across all 5 tiers.
  - Reset user passwords and update personal/departmental details.
- **Programs & Academic Structure**:
  - Monitor all offered programs and their accreditation statuses.
- **Infrastructure Health & Architecture**:
  - Operational health monitor showing dual-mode database connection status, serverless response latency, and memory utilization.
- **Database Utilities**:
  - 1-click database re-seed and reset buttons for quick staging and demonstration environments.

### 6.2 🎓 ETEEAP Director Portal (`/dashboard/director`)
- **10-Point CHED Document Checklist**:
  - Dedicated tab (`/dashboard/director#documents`) and sidebar link.
  - Candidate selection defaults to `"-Select Candidate-"`; checklist items are conditionally rendered only when an active candidate is selected.
  - Interactive **View / Check File** inspection modal (`DocumentPreviewModal`) with full zoom, rotation, approval, and remarks tools.
  - Generate and print Candidate Admission Endorsement Slips (`PrintableEndorsementModal`).
- **Applicant Intake, Qualifying Interviews & Assessor Designation Desk**:
  - Review submitted applicant dossiers from `/apply`.
  - Issue official student credentials and printable login credential slips.
  - Schedule qualifying interviews (Date, Time, Venue, and Notes).
  - Assign designated college faculty assessors to candidate dossiers.
- **Curriculum Matrix & Prerequisite Chain Builder**:
  - Add and configure courses for each program.
  - **Cross-Program Course Selection**: Option to reuse an existing course from any other degree program or create a new course.
  - Interactive Visual Prerequisite Graph view (`PrerequisiteGraphView`).
  - Live recalculation of program required units.
- **Academic Block Manager**:
  - Configure modular terms (Start Date, End Date, Grading Cutoff, and Maximum Subject Caps).
- **Modular Class Schedule Dispatcher**:
  - Open new modular timeslots (Weekdays 7:00–9:00 PM; Saturdays 1:00–3:00 PM, 3:00–5:00 PM, 7:00–9:00 PM).
  - Assign schedules directly or leave unassigned for faculty bidding.
  - Specify Google Classroom online modular platform.
- **Two-Key Registration Clearance**:
  - 1-click grant of the **Director Key** on student schedule enrollments.
- **Graduation Audit Engine**:
  - 1-click graduation clearance evaluation for any candidate with printable graduation clearance certificate (`PrintableGraduationClearanceModal`).

### 6.3 📋 Office Staff Portal — Admissions Secretariat (`/dashboard/staff`)
- **Isolated Workspace Mode**:
  - Clean modular interface where selecting a workspace (Dashboard, Applicants, 10-Point Checklist, COR Payment, Class Sections, or Student Directory) isolates and renders **only that active workspace**, hiding non-selected panels.
- **10-Point CHED Document Checklist Verification**:
  - Candidate dropdown defaults to `"-Select Candidate-"`.
  - The 10-item checklist table is hidden until a candidate is selected, displaying an informative placeholder prompt.
  - **Document Preview & Inspection Modal (`DocumentPreviewModal`)**: Open and authenticate submitted PDF/image files, record institutional remarks, or upload/replace scans.
  - Progress tracker showing verified percentage ($X / 10\text{ Approved}$).
  - Print Candidate Admission Endorsement Slip (`PrintableEndorsementModal`).
- **Certificate of Registration (COR) Payment Encoder**:
  - Encode Official Receipt (OR) Number, payment amount, and transaction date.
  - Transitions candidate status to officially **ENROLLED**.
  - Automatically generates official PalSU Student ID numbers using track-specific curriculum prefixes.
  - Printable official Certificate of Registration (`PrintableCORModal`).
- **Class Sections & Rosters**: View enrollment distributions across modular sections with PalSU Form 101-R printing.
- **Student Directory**: Complete directory of all candidates tracking progression across all admissions stages.

### 6.4 👨‍🏫 Faculty Instructor / Assessor Portal (`/dashboard/teacher`)
- **Strict Assigned-Class Scoping**:
  - In **Class Rosters** and the **Grade Entry Matrix**, instructors only see and select classes they are actively assigned to (`teacherId === currentTeacher.id`).
- **Prior Learning Review & Subject Assessment**:
  - Restricted strictly to designated faculty assessors.
  - Filtered candidate selection: displays only candidates requiring evaluation (`ASSESSMENT` / `FOR_EVALUATION`). Candidates with completed evaluations are automatically removed from the pending list.
  - Program courses only populate after a candidate is actively selected.
  - Assign `CREDITED` (with equivalent grade 1.00–3.00, credit source, and justification) or `TO_TAKE`.
- **Faculty Schedule Bidding**: Browse unassigned modular classes and claim teaching assignments with 1 click.
- **Google Classroom Management**: Assign and update Google Classroom meeting/stream URLs directly on class cards.
- **Class Rosters & 1-Click "Admit"**: View candidate profiles and grant the **Faculty Key** (Key 2 of Two-Key Admission).
- **Interactive Grade Matrix**: Submit modular grades (1.00 to 5.00, INC, DRP) with instant GPA and passing percentage analytics ($\text{Passed} \iff \text{Grade} \le 3.00$).
- **Grading Deadline Guard**: Countdown monitor enforcing block grading deadlines.
- **Printable Weekly Timetable**: 1-page landscape schedule matrix (Sunday to Saturday).
- **Official Institutional Printouts**:
  - **PalSU Form 101-R**: Official Class Section Roster.
  - **PalSU Form 102-G**: Official Report of Grades.

### 6.5 🎒 Student Candidate Portal (`/dashboard/student`)
- **10-Point CHED Document Upload Hub**:
  - Upload PDF/document files for staff review with progress tracking (e.g., 10 / 10 Approved).
- **Curriculum Roadmap & Accreditation Status**:
  - Visual breakdown of Credited courses vs. Courses To Take.
  - **View Accredited Courses Modal**: Complete table of credited courses with units, equivalent grades, credit sources (Previous TOR vs. Work Portfolio), and justification remarks.
- **Interactive Schedule Selector**:
  - Live prerequisite and conflict validation before registration.
- **My Registered Classes & Admission Tracker**:
  - Real-time display of Director Key and Faculty Key statuses.
  - **Join Google Classroom**: Direct access button with launch icon for all enrolled subjects.
- **Printable Weekly Timetable**:
  - Generate and print official 1-page weekly schedule matrix.

---

## 7. Institutional Document & Print Specifications

The application includes dedicated printable modal systems and an in-browser document authentication previewer built for official university filing:

### 7.1 Printable Weekly Schedule Matrix (`PrintableWeeklyScheduleModal.tsx`)
- **Layout**:
  - **Columns**: Strictly ordered from **Sunday to Saturday** (`Time Slot`, `Sunday`, `Monday`, `Tuesday`, `Wednesday`, `Thursday`, `Friday`, `Saturday`).
  - **Rows**: Chronologically sorted time slots/durations (e.g., `13:00 – 15:00`, `19:00 – 21:00`).
  - **Platform Details**: Physical rooms removed; designated as `Google Classroom`.
- **1-Page Print Guarantee**:
  - Enforces `@page { size: landscape !important; margin: 5mm 7mm !important; }`.
  - Scaled typography and compact card structures guarantee that the schedule document never spills into a second page.
- **Print Tree Isolation**:
  - Rendered via React `createPortal` to `document.body` with `#weekly-schedule-modal-portal`.
  - CSS print rules hide the background application completely, eliminating stray pages.
- **Institutional Certification**:
  - Palawan State University official seal and ETEEAP logo.
  - Signature line for Candidate Student / Faculty Member.
  - Official certification signature block for Dr. Eduardo Santos, University ETEEAP Director.

### 7.2 Interactive Document Preview & Inspection Modal (`DocumentPreviewModal.tsx`)
- **Format Support**: In-browser rendering for PDF files and high-resolution images (`.pdf`, `.png`, `.jpeg`, `.jpg`, `.webp`).
- **Interactive Tools**: Zoom In/Out controls (50% to 250%), 90-degree clockwise page rotation, full-screen expansion in a new browser tab, and direct authenticated file download.
- **Authentication & Remarks**: Direct inline Approve/Reject actions with staff/director verification assessment remarks.
- **Dynamic Blob Engine**: Converts stored Base64 Data URIs to browser-native `Blob` objects via `URL.createObjectURL(blob)` for responsive rendering without third-party viewer plugins.

### 7.3 Printable Candidate Admission Endorsement Slip (`PrintableEndorsementModal.tsx`)
- Official formal memorandum endorsing candidate qualifications upon verification of the CHED 10-point checklist.
- Contains PalSU header seal, reference numbering, candidate details, curriculum track, and signature lines for the Admissions Secretariat and ETEEAP Director.

### 7.4 Printable Certificate of Registration (`PrintableCORModal.tsx`)
- Official university-formatted COR document generated upon confirmation of cashier payment encoding.
- Summarizes candidate profile, official PalSU student ID number, curriculum breakdown, registered modular sections, cashier OR number, amount paid, and signature blocks.

### 7.5 Printable Admissions Queue Summary (`PrintableQueueSummaryModal.tsx`)
- Executive admissions report summarizing candidate distributions across all lifecycle stages (Applicants, Document Verification, Assessment, Enrolled, and Graduated).

### 7.6 Printable Graduation Clearance Certificate (`PrintableGraduationClearanceModal.tsx`)
- Official institutional graduation clearance audit report comparing earned credits vs. curriculum requirements under BOR Resolution No. 62.

### 7.7 Official Class Roster (PalSU Form 101-R)
- Student list with PalSU student ID numbers, admission statuses, and registrar verification.

### 7.8 Official Report of Grades (PalSU Form 102-G)
- Complete grading summary, GPA computation, passing percentage, and formal certification signatures.

---

## 8. REST API Reference

| Method | Endpoint | Description | Request / Query Params |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/auth/session` | Get active user session | None |
| `POST` | `/api/apply` | Public online candidate application submission | `{ firstName, lastName, email, programId, requirements: [...] }` |
| `GET` | `/api/applicants` | List submitted applicant dossiers & pending counts | None |
| `POST` | `/api/applicants` | Set applicant login password & generate credential slip | `{ applicantId, password }` |
| `GET` | `/api/programs` | List all degree programs | None |
| `POST` | `/api/programs` | Create/update degree program | `{ code, name, description, totalUnits }` |
| `GET` | `/api/courses` | List courses | `?programId=...` |
| `POST` | `/api/courses` | Create new course | `{ code, title, units, programId, prerequisiteCourseId }` |
| `POST` | `/api/courses/select-existing` | Reuse existing course in program | `{ programId, existingCourseId }` |
| `GET` | `/api/schedules` | List modular class schedules | `?blockId=...` |
| `POST` | `/api/schedules` | Create schedule or bidding claim | `{ action: "claim_bidding" \| "update_classroom_url", ... }` |
| `PATCH`| `/api/schedules` | Update schedule details | `{ scheduleId, googleClassroomUrl, ... }` |
| `GET` | `/api/enrollments` | List student enrollments | `?studentId=...` |
| `POST` | `/api/enrollments` | Enroll candidate in schedule | `{ studentId, scheduleId }` |
| `PATCH`| `/api/enrollments` | Update admission key / grades | `{ studentScheduleId, action, ... }` |
| `POST` | `/api/admissions` | Toggle Two-Key admission (Director Key / Faculty Key) | `{ studentScheduleId, keyType, value }` |
| `POST` | `/api/grades` | Submit and lock modular grades | `{ studentScheduleId, grade, remarks }` |
| `GET` | `/api/cor` | Get or update COR payment data | `?studentId=...` |
| `POST` | `/api/cor` | Encode OR receipt payment & promote to ENROLLED | `{ studentId, receiptNo, amount, paymentDate, studentIdNumber }` |
| `GET` | `/api/audit` | Execute real-time graduation clearance audit | `?studentId=...` |
| `GET` | `/api/blocks` | List subject blocks | None |
| `GET` | `/api/assessments` | Get prior learning equivalency assessments | `?studentId=...` |
| `POST` | `/api/assessments` | Record prior learning equivalency decision | `{ studentId, courseId, status, basisExperience, grade, creditSource }` |
| `GET` | `/api/requirements` | Get CHED 10-point requirements dossier | `?studentId=...` |
| `POST` | `/api/requirements` | Candidate/Staff uploads document scan | `{ studentId, documentType, documentName, fileUrl }` |
| `PATCH`| `/api/requirements` | Approve/Reject requirement with remarks | `{ id, status, remarks }` |

---

## 9. Security, Quality Assurance & Verification

- **Secure Session Cookie Architecture**: Replaced passwordless user switching with an `HttpOnly`, `SameSite=Lax`, signed HMAC-SHA256 session cookie (`palsu_session`).
- **Scrypt Password Hashing & Vault Isolation**: All user passwords are encrypted using Node.js built-in `scrypt` hashing. Hashes are managed in an isolated credential vault (`lib/auth/credentials.ts`) to prevent password leaks during API serialization.
- **Role-Based Access Control (RBAC)**: All dashboard routes and API write handlers enforce institutional role authorization via Next.js Edge Middleware and the `requireRole()` guard (`SYSTEM_ADMIN`, `ETEEAP_DIRECTOR`, `OFFICE_STAFF`, `TEACHER`, `STUDENT`).
- **Resource Ownership Scoping**:
  - **Candidates (`STUDENT`)**: Enforced at the API layer; students can only view, submit, and drop requirements or enrollments matching their verified session identity (`x-user-id`).
  - **Faculty (`TEACHER`)**: Instructors can only view rosters, claim open bidding slots, and enter grades for schedules where `schedule.teacherId === auth.user.id`.
- **Brute-Force Rate Limiting**: In-memory rate limiter on authentication endpoints throttles excessive failed login attempts per IP and email address (5 failed attempts trigger HTTP 429 with `Retry-After`).
- **Document & Binary Magic-Byte Inspection**: Upload validation checks actual binary magic bytes (`%PDF-`, `\x89PNG`, `\xFF\xD8\xFF`, `RIFF`) rather than trusting file extensions or client headers, rejecting path traversal (`/uploads/../`) and payloads exceeding 5MB.
- **Safe JSON Request Parser**: All mutation handlers use a bounded body reader (`lib/auth/http.ts`) that returns HTTP 400 or 413 on malformed syntax or oversized payloads, preventing unhandled 500 server crashes.
- **Curriculum Invariant Guards**: Enforces program unit totals (146 units for BE/FM/HRM, 155 units for MM, 212 units for PetE), prerequisite chain verification, and timeslot conflict detection.
- **Automated Verification Suites**:
  - `npm run typecheck`: Strict TypeScript compiler validation (`tsc --noEmit`).
  - `npm run test:verify`: Validates all 5 curricula unit sums, prerequisite references, and 10 CHED requirements.
  - `npm run test:uploads`: Tests binary magic-byte inspection, traversal protection, and size bounds.
  - `npm run test:smoke`: Validates live HTTP response status codes across 25 routes.
  - `npm run test:workflow`: Simulates the complete 9-stage institutional candidate lifecycle end-to-end.

---

## 10. Institutional Demo Dataset Specification

To support rigorous user acceptance testing, faculty evaluations, and registrar demonstrations, the system includes a robust, pre-seeded academic dataset:

### 10.1 Degree Programs (Effective SY 2018-2019 • BOR Resolution No. 62, s. 2019)
The platform features the 5 official Palawan State University curriculum programs of study:
1. **Bachelor of Science in Business Administration (Major in Business Economics) (`BSBA-BE`)**
   - Doc. Ref. No: `PSU-CIM-CUR-007.1B`
   - Total: **49 courses = 146 units**
2. **Bachelor of Science in Business Administration (Major in Financial Management) (`BSBA-FM`)**
   - Doc. Ref. No: `PSU-CIM-CUR-007.2B`
   - Total: **49 courses = 146 units**
3. **Bachelor of Science in Business Administration (Major in Human Resource Management) (`BSBA-HRM`)**
   - Doc. Ref. No: `PSU-CIM-CUR-007.3B`
   - Total: **49 courses = 146 units**
4. **Bachelor of Science in Business Administration (Major in Marketing Management) (`BSBA-MM`)**
   - Doc. Ref. No: `PSU-CIM-CUR-007.4B`
   - Total: **52 courses = 155 units**
5. **Bachelor of Science in Petroleum Engineering (`BSPetE`)**
   - Doc. Ref. No: `PSU-CIM-CUR-015B`
   - Total: **71 courses = 212 units**

### 10.2 Candidate Students Population (170 Students)
Surpasses the 160-student requirement with complete demographic profiles, Palawan-based enterprises (e.g. Rio Tuba Nickel, Palawan Electric Cooperative, El Nido Resorts, City Government of Puerto Princesa), and contact records across diverse workflow statuses:
- **101 Enrolled Students (`ENROLLED`)**: Actively progressing with confirmed two-key clearances, enrolled schedules, and modular academic blocks.
- **19 In Assessment (`ASSESSMENT`)**: Candidates undergoing portfolio assessment and equivalency grading by assessors.
- **11 For Interview (`FOR_INTERVIEW`)**: Qualified applicants scheduled for panel defense and director interview.
- **11 For Assessment (`FOR_ASSESSMENT`)**: Candidates awaiting assessor assignment.
- **5 Graduated Alumni (`GRADUATED`)**: Completed all 120 units and fulfilled ETEEAP residency requirements.

### 10.3 New Applicants (23 Applicants)
Surpasses the 20-applicant requirement. Each candidate profile includes:
- Complete personal background, birth details, and residential barangays across Palawan.
- Detailed employment records (designation, employer, inclusive dates, supervisory contacts, and actual job functions).
- Written statements of academic goals and completion commitments.
- Complete 10-point CHED regulatory documentation submissions ready for office staff audit and approval.

### 10.4 Modular Academic Blocks & Term Schedules (AY 2025–2026)
- **1st Academic Block (`blk_1`)**: **Aug. 31, 2025 – Oct. 3, 2025** *(Active & Ongoing)*
  - Grading & Encoding Deadline: **Oct. 17, 2025**
  - **14 Ongoing Modular Classes**: Spans Sunday through Saturday across BSBA-BE, BSBA-FM, BSBA-HRM, BSBA-MM, and BSPetE disciplines.
  - **Classroom Environment**: Fully integrated with active Google Classroom meet and material URLs.
  - **Student Enrollment Density**: Each class holds **21 to 30 actively attending students** (353 total active enrollments across 101 enrolled students) with confirmed two-key clearances from both the ETEEAP Director and Assigned Faculty.
- **2nd Academic Block (`blk_2`)**: **Oct. 13, 2025 – Dec. 5, 2025** *(Upcoming)*
  - Grading & Encoding Deadline: **Dec. 19, 2025**
  - Features upcoming capstone courses and open faculty bidding slots (`sch_16_bidding`).
- **3rd Academic Block (`blk_3`)**: **Jan. 12, 2026 – Mar. 20, 2026** *(Future)*
  - Grading & Encoding Deadline: **Apr. 3, 2026**


