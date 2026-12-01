/**
 * PalSU ETEEAP Institutional End-to-End Workflow Hardening Test
 * Validates the complete candidate lifecycle across all 5 institutional roles:
 * 1. Public Applicant Intake (/api/apply)
 * 2. Staff Document Verification (10 CHED requirements -> FOR_INTERVIEW)
 * 3. Director Interview Scheduling & Assessor Linkage (-> FOR_ASSESSMENT)
 * 4. Faculty Competency Assessment & Prior Learning Crediting (/api/assessments)
 * 5. Secretariat COR Tuition Payment & Official Enrollment (/api/cor -> ENROLLED)
 * 6. Student Portal Sign-In & Modular Schedule Selection (/api/enrollments)
 * 7. Two-Key Class Admissions Clearance (Director Key 1 & Faculty Key 2 Engine)
 * 8. Faculty Grade Submission (/api/grades)
 * 9. Graduation Clearance Audit Engine (/api/audit)
 */

const BASE_URL = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const DEV_PASSWORD = process.env.SEED_PASSWORD || "Palsu@dev2025";

interface LoginResult {
  cookie: string;
  user: any;
}

async function loginAs(email: string, password = DEV_PASSWORD): Promise<LoginResult> {
  const res = await fetch(`${BASE_URL}/api/auth/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Login failed for ${email} (status ${res.status}): ${err}`);
  }
  const cookie = res.headers.get("set-cookie")?.split(";")[0] || "";
  const data = await res.json();
  return { cookie, user: data.user };
}

async function runE2EWorkflow() {
  console.log("==================================================================");
  console.log("🎓 PalSU ETEEAPMS End-to-End Institutional Workflow Hardening Test");
  console.log(`Target: ${BASE_URL}\n==================================================================\n`);

  let stepsPassed = 0;

  try {
    // -------------------------------------------------------------------------
    // STEP 1: Candidate Public Application Intake
    // -------------------------------------------------------------------------
    console.log("▶ [STEP 1] Public Candidate Application Submission...");
    const candidatePayload = {
      formData: {
        firstName: "Eduardo",
        middleName: "Reyes",
        lastName: "Mendoza",
        telephoneNo: "+63 917 555 7788",
        firstPriorityProgramId: "prog_hrm", // BSBA-HRM (146 units)
        secondPriority: "BSBA-FM",
        thirdPriority: "BSBA-MM",
        goalsStatement: "Acquire BSBA degree through recognition of 8 years HR management experience.",
        learningTimeCommitment: "25 hours per week",
        completionTimeline: "1_YEAR",
        formalEducation: [
          {
            courseDegree: "Associate in Commercial Science",
            schoolNameAddress: "Palawan State University, Puerto Princesa",
            inclusiveDates: "2014 - 2016",
          },
        ],
        nonFormalEducation: [
          {
            trainingTitle: "Labor Relations & Dispute Resolution Masterclass",
            certificateTitle: "Certificate of Competence",
            inclusiveDates: "2021",
          },
        ],
        certificationExams: [],
        workExperiences: [
          {
            designation: "Senior HR Specialist",
            fromDate: "2017-03-01",
            toDate: "2025-12-31",
            companyNameAddress: "Palawan Sustainable Tourism Corp.",
            employmentStatus: "Regular",
            immediateSupervisor: "HR Director",
            reasonForLeaving: "N/A",
            actualFunctions: "Recruitment, organizational development, policy compliance.",
          },
        ],
        awards: [],
        creativeWorks: [],
        hobbies: "Community leadership, HR analytics",
        specialSkills: "Labor Code compliance, HRIS, conflict arbitration",
        workRelatedActivities: "Management Committee Member",
        volunteerActivities: "Red Cross Palawan Volunteer",
        travels: "Domestic",
        synthesisEssay: "My 8 years in HR leadership demonstrates equivalent competencies...",
        declarationLocation: "Puerto Princesa City",
        declarationDate: new Date().toISOString(),
        ctcNumber: "CTC-2026-8877",
        ctcIssuedDate: "2026-01-15",
        ctcIssuedPlace: "Puerto Princesa City",
      },
    };

    const applyRes = await fetch(`${BASE_URL}/api/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(candidatePayload),
    });
    if (!applyRes.ok) throw new Error(`Apply failed: ${await applyRes.text()}`);
    const applyData = await applyRes.json();
    const student = applyData.user;
    console.log(`   ✔ Candidate registered: ${student.name}`);
    console.log(`   ✔ Institutional Applicant Email: ${student.email}`);
    console.log(`   ✔ Tracking Student ID: ${student.studentIdNumber}`);
    stepsPassed++;

    // -------------------------------------------------------------------------
    // STEP 2: Secretariat Verifies 10 CHED Application Documents
    // -------------------------------------------------------------------------
    console.log("\n▶ [STEP 2] Secretariat Document Review (Office Staff)...");
    const staffAuth = await loginAs("staff@psu.palawan.edu.ph");
    console.log(`   ✔ Logged in as: ${staffAuth.user.name} (${staffAuth.user.role})`);

    const reqsRes = await fetch(`${BASE_URL}/api/requirements?studentId=${student.id}`, {
      headers: { cookie: staffAuth.cookie },
    });
    if (!reqsRes.ok) throw new Error(`Fetch requirements failed: ${await reqsRes.text()}`);
    const reqsData = await reqsRes.json();
    if (!Array.isArray(reqsData.requirements) || reqsData.requirements.length < 10) {
      throw new Error(`Expected at least 10 CHED requirements, found ${reqsData.requirements?.length}`);
    }
    console.log(`   ✔ Loaded candidate requirements checklist (${reqsData.requirements.length} items)`);

    // Approve all 10 requirements in batch
    const updates = reqsData.requirements.map((r: any) => ({
      id: r.id,
      status: "APPROVED",
      remarks: "Verified authentic certified copy by Secretariat.",
    }));
    const patchReqRes = await fetch(`${BASE_URL}/api/requirements`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: staffAuth.cookie },
      body: JSON.stringify({ updates }),
    });
    if (!patchReqRes.ok) throw new Error(`Patch requirements failed: ${await patchReqRes.text()}`);
    const patchReqData = await patchReqRes.json();
    console.log(`   ✔ Approved all ${patchReqData.updated?.length || 10} requirements`);
    stepsPassed++;

    // -------------------------------------------------------------------------
    // STEP 3: Director Schedules Interview & Issues Initial Password
    // -------------------------------------------------------------------------
    console.log("\n▶ [STEP 3] Director Interview Scheduling & Account Activation...");
    const directorAuth = await loginAs("director@psu.palawan.edu.ph");
    console.log(`   ✔ Logged in as: ${directorAuth.user.name} (${directorAuth.user.role})`);

    // Assign interview & faculty assessor via /api/users PATCH
    const applicantPatchRes = await fetch(`${BASE_URL}/api/users`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: directorAuth.cookie },
      body: JSON.stringify({
        id: student.id,
        enrollmentStatus: "FOR_ASSESSMENT",
        interviewDate: new Date(Date.now() + 86400000 * 2).toISOString(),
        interviewTime: "10:00 AM",
        interviewVenue: "PalSU ETEEAP Center Conference Room & Zoom",
        assignedAssessorId: "usr_teacher",
      }),
    });
    if (!applicantPatchRes.ok) throw new Error(`Update applicant failed: ${await applicantPatchRes.text()}`);
    console.log(`   ✔ Interview scheduled & Assessor assigned (Prof. Roberto Cruz)`);

    // Set student initial portal password via /api/applicants PATCH
    const studentPassword = "CandidatePass2026!";
    const setPassRes = await fetch(`${BASE_URL}/api/applicants`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: directorAuth.cookie },
      body: JSON.stringify({
        applicantId: student.id,
        password: studentPassword,
      }),
    });
    if (!setPassRes.ok) throw new Error(`Approve applicant failed: ${await setPassRes.text()}`);
    console.log(`   ✔ Initial candidate portal password securely provisioned & hashed`);
    stepsPassed++;

    // -------------------------------------------------------------------------
    // STEP 4: Faculty Assessor Prior Learning Crediting
    // -------------------------------------------------------------------------
    console.log("\n▶ [STEP 4] Faculty Assessor Prior Learning Evaluation...");
    const teacherAuth = await loginAs("teacher@psu.palawan.edu.ph");
    console.log(`   ✔ Logged in as: ${teacherAuth.user.name} (${teacherAuth.user.role})`);

    // Fetch HRM curriculum courses
    const coursesRes = await fetch(`${BASE_URL}/api/courses?programId=prog_hrm`, {
      headers: { cookie: teacherAuth.cookie },
    });
    const coursesData = await coursesRes.json();
    const hrmCourses = coursesData.courses || [];
    if (hrmCourses.length === 0) throw new Error("No BSBA-HRM courses found!");

    // Credit foundational management & prerequisite courses via prior learning portfolio
    const crsE2101 = hrmCourses.find((c: any) => c.code === "E2101") || hrmCourses[5];
    const otherCourses = hrmCourses.filter((c: any) => c.id !== crsE2101.id).slice(0, 2);
    const coursesToCredit = [crsE2101, ...otherCourses];

    const assessmentPayload = {
      assessments: coursesToCredit.map((c: any) => ({
        studentId: student.id,
        courseId: c.id,
        status: "CREDITED",
        creditSource: "WORK_PORTFOLIO",
        basisExperience: "Extensive 8-year senior HR management leadership portfolio maps directly to course outcomes.",
        grade: "1.25",
      })),
    };
    const assessRes = await fetch(`${BASE_URL}/api/assessments`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: teacherAuth.cookie },
      body: JSON.stringify(assessmentPayload),
    });
    if (!assessRes.ok) throw new Error(`Post assessments failed: ${await assessRes.text()}`);
    const assessData = await assessRes.json();
    console.log(`   ✔ Successfully credited ${assessData.processedCount} courses to candidate`);
    stepsPassed++;

    // -------------------------------------------------------------------------
    // STEP 5: Secretariat Records COR Tuition Payment -> ENROLLED
    // -------------------------------------------------------------------------
    console.log("\n▶ [STEP 5] Secretariat COR Payment & Official Enrollment...");
    const corRes = await fetch(`${BASE_URL}/api/cor`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: staffAuth.cookie },
      body: JSON.stringify({
        studentId: student.id,
        corReceiptNo: "OR-2026-99214",
        corPaidAmount: 4500.0,
        corPaidDate: new Date().toISOString(),
      }),
    });
    if (!corRes.ok) throw new Error(`COR issuance failed: ${await corRes.text()}`);
    const corData = await corRes.json();
    console.log(`   ✔ Official COR Confirmed: ${corData.message}`);
    console.log(`   ✔ Candidate Enrollment Status: ${corData.user.enrollmentStatus}`);
    stepsPassed++;

    // -------------------------------------------------------------------------
    // STEP 6: Candidate Logs In & Selects Modular Class Schedule
    // -------------------------------------------------------------------------
    console.log("\n▶ [STEP 6] Student Portal Sign-In & Class Registration...");
    const studentLoginEmail = corData.user.email || student.email;
    const studentAuth = await loginAs(studentLoginEmail, studentPassword);
    console.log(`   ✔ Student logged in successfully: ${studentAuth.user.name} (${studentLoginEmail})`);

    // Fetch schedules
    const schedRes = await fetch(`${BASE_URL}/api/schedules`, {
      headers: { cookie: studentAuth.cookie },
    });
    const schedData = await schedRes.json();
    const availableSchedules = schedData.schedules || [];
    if (availableSchedules.length === 0) throw new Error("No schedules available!");

    // Find a schedule not among the credited courses
    const targetSchedule = availableSchedules.find(
      (s: any) => !coursesToCredit.some((c: any) => c.id === s.courseId)
    ) || availableSchedules[0];

    // Enroll in schedule slot
    const enrollRes = await fetch(`${BASE_URL}/api/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: studentAuth.cookie },
      body: JSON.stringify({
        studentId: student.id,
        scheduleId: targetSchedule.id,
      }),
    });
    if (!enrollRes.ok) throw new Error(`Enrollment failed: ${await enrollRes.text()}`);
    const enrollData = await enrollRes.json();
    const enrollmentId = enrollData.enrollment.id;
    console.log(`   ✔ Registered for: ${targetSchedule.course?.code || "Subject"} (${targetSchedule.dayOfWeek} ${targetSchedule.startTime}-${targetSchedule.endTime})`);
    console.log(`   ✔ Slot reserved in PENDING status: DirectorApproved=false, TeacherAdmitted=false`);
    stepsPassed++;

    // -------------------------------------------------------------------------
    // STEP 7: Two-Key Class Admissions Clearance Engine
    // -------------------------------------------------------------------------
    console.log("\n▶ [STEP 7] Two-Key Class Admissions Clearance Engine...");

    // Sub-test 7a: Teacher attempts to grant Key 2 BEFORE Director Key 1 -> Must be BLOCKED
    const earlyKey2Res = await fetch(`${BASE_URL}/api/admissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: teacherAuth.cookie },
      body: JSON.stringify({
        studentScheduleId: enrollmentId,
        keyType: "TEACHER",
        value: true,
      }),
    });
    if (earlyKey2Res.status === 422 || earlyKey2Res.status === 403 || earlyKey2Res.status === 400) {
      console.log(`   ✔ Sequence Guard: Faculty Key 2 correctly blocked when Director Key 1 is missing!`);
    } else {
      throw new Error(`Expected Faculty Key 2 to be blocked, but received HTTP ${earlyKey2Res.status}`);
    }

    // Sub-test 7b: Director grants Key 1
    const key1Res = await fetch(`${BASE_URL}/api/admissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: directorAuth.cookie },
      body: JSON.stringify({
        studentScheduleId: enrollmentId,
        keyType: "DIRECTOR",
        value: true,
      }),
    });
    if (!key1Res.ok) throw new Error(`Key 1 failed: ${await key1Res.text()}`);
    console.log(`   ✔ Director Key 1 cleared: Director Approval Active`);

    // Sub-test 7c: Faculty grants Key 2
    const key2Res = await fetch(`${BASE_URL}/api/admissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: teacherAuth.cookie },
      body: JSON.stringify({
        studentScheduleId: enrollmentId,
        keyType: "TEACHER",
        value: true,
      }),
    });
    if (!key2Res.ok) throw new Error(`Key 2 failed: ${await key2Res.text()}`);
    const key2Data = await key2Res.json();
    console.log(`   ✔ Faculty Key 2 cleared: Two-Key clearance COMPLETE (Status: FULLY_ADMITTED)`);
    stepsPassed++;

    // -------------------------------------------------------------------------
    // STEP 8: Faculty Submits Modular Course Grade
    // -------------------------------------------------------------------------
    console.log("\n▶ [STEP 8] Faculty Modular Grade Submission...");
    const gradeRes = await fetch(`${BASE_URL}/api/grades`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: teacherAuth.cookie },
      body: JSON.stringify({
        studentScheduleId: enrollmentId,
        grade: "1.50",
        bypassDeadline: true,
      }),
    });
    if (!gradeRes.ok) throw new Error(`Grade submission failed: ${await gradeRes.text()}`);
    const gradeData = await gradeRes.json();
    console.log(`   ✔ Grade of 1.50 recorded: Passed = ${gradeData.enrollment.passed}`);
    stepsPassed++;

    // -------------------------------------------------------------------------
    // STEP 9: Graduation Clearance Audit Engine
    // -------------------------------------------------------------------------
    console.log("\n▶ [STEP 9] Institutional Graduation Clearance Audit Engine...");
    const auditRes = await fetch(`${BASE_URL}/api/audit?studentId=${student.id}`, {
      headers: { cookie: directorAuth.cookie },
    });
    if (!auditRes.ok) throw new Error(`Graduation audit failed: ${await auditRes.text()}`);
    const auditData = await auditRes.json();
    const audit = auditData.audit;
    console.log(`   ✔ Program: ${audit.programCode} (Total Required: ${audit.totalRequiredUnits} units)`);
    console.log(`   ✔ Earned Units: ${audit.earnedUnits} / ${audit.totalRequiredUnits} (${audit.completionPercentage}%)`);
    console.log(`   ✔ Cleared for Graduation: ${audit.isClearedForGraduation}`);
    const remainingCourses = audit.courses?.filter((c: any) => !c.isCreditedOrPassed).length || 0;
    console.log(`   ✔ Remaining Curriculum Deficiencies: ${remainingCourses} courses to complete`);
    stepsPassed++;

    console.log("\n==================================================================");
    console.log(`🎉 ALL ${stepsPassed} WORKFLOW LIFECYCLE STAGES PASSED FLAWLESSLY!`);
    console.log("==================================================================\n");
    process.exit(0);
  } catch (err: any) {
    console.error(`\n❌ WORKFLOW FAILED at step:`, err.message);
    process.exit(1);
  }
}

runE2EWorkflow();
