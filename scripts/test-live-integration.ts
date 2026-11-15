async function testLiveEndpoints() {
  const BASE_URL = "http://localhost:3005";
  console.log(`Starting Live API & Dashboard Integration Test against ${BASE_URL}...\n`);

  let failures = 0;

  async function checkEndpoint(name: string, url: string, validator: (data: any, res: Response) => boolean | Promise<boolean>) {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        console.error(`❌ [${name}] HTTP Error: ${res.status} ${res.statusText}`);
        failures++;
        return;
      }
      const data = res.headers.get("content-type")?.includes("application/json") ? await res.json() : await res.text();
      const valid = await validator(data, res);
      if (valid) {
        console.log(`✅ [${name}] OK`);
      } else {
        console.error(`❌ [${name}] Validation Failed`);
        failures++;
      }
    } catch (err: any) {
      console.error(`❌ [${name}] Exception: ${err.message}`);
      failures++;
    }
  }

  // 1. Health check
  await checkEndpoint("GET /api/health", `${BASE_URL}/api/health`, (data) => {
    return data && data.status === "healthy";
  });

  // 2. Programs check: Verify all 5 official PalSU curricula
  await checkEndpoint("GET /api/programs", `${BASE_URL}/api/programs`, (data) => {
    if (!data.programs || data.programs.length !== 5) {
      console.error(`Expected 5 programs, got ${data?.programs?.length}`);
      return false;
    }
    const expected = [
      { code: "BSBA-BE", units: 146 },
      { code: "BSBA-FM", units: 146 },
      { code: "BSBA-HRM", units: 146 },
      { code: "BSBA-MM", units: 155 },
      { code: "BSPetE", units: 212 },
    ];
    for (const exp of expected) {
      const p = data.programs.find((x: any) => x.code === exp.code);
      if (!p) {
        console.error(`Missing program ${exp.code}`);
        return false;
      }
      if (p.totalUnits !== exp.units) {
        console.error(`Program ${exp.code} units: ${p.totalUnits} !== ${exp.units}`);
        return false;
      }
    }
    return true;
  });

  // 3. Courses check for each program
  const programCodes = [
    { id: "prog_be", code: "BSBA-BE", expectedCourses: 49, expectedUnits: 146 },
    { id: "prog_fm", code: "BSBA-FM", expectedCourses: 49, expectedUnits: 146 },
    { id: "prog_hrm", code: "BSBA-HRM", expectedCourses: 49, expectedUnits: 146 },
    { id: "prog_mm", code: "BSBA-MM", expectedCourses: 52, expectedUnits: 155 },
    { id: "prog_pete", code: "BSPetE", expectedCourses: 71, expectedUnits: 212 },
  ];

  for (const prog of programCodes) {
    await checkEndpoint(`GET /api/courses?programId=${prog.id}`, `${BASE_URL}/api/courses?programId=${prog.id}`, (data) => {
      const count = data.courses?.length || 0;
      const sum = (data.courses || []).reduce((acc: number, c: any) => acc + (c.units || 0), 0);
      if (count !== prog.expectedCourses || sum !== prog.expectedUnits) {
        console.error(`${prog.code} course mismatch: count=${count} (exp: ${prog.expectedCourses}), sum=${sum} (exp: ${prog.expectedUnits})`);
        return false;
      }
      return true;
    });
  }

  // 4. Session & Current User
  await checkEndpoint("GET /api/auth/session", `${BASE_URL}/api/auth/session`, (data) => {
    return data && data.user && data.allUsers && data.allUsers.length > 0;
  });

  // 5. User switching simulation
  console.log("\n--- Testing Role Switching & Session Persistence ---");
  const rolesToTest = [
    { role: "SYSTEM_ADMIN", expectedId: "usr_admin" },
    { role: "ETEEAP_DIRECTOR", expectedId: "usr_director" },
    { role: "OFFICE_STAFF", expectedId: "usr_staff" },
    { role: "TEACHER", expectedId: "usr_teacher" },
  ];

  for (const r of rolesToTest) {
    try {
      const switchRes = await fetch(`${BASE_URL}/api/auth/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: r.expectedId }),
      });
      const switchData = await switchRes.json();
      if (switchData.success && switchData.user?.role === r.role) {
        console.log(`✅ [POST /api/auth/session] Successfully switched to ${r.role} (${switchData.user.name})`);
      } else {
        console.error(`❌ [POST /api/auth/session] Failed switching to ${r.role}`);
        failures++;
      }
    } catch (e: any) {
      console.error(`❌ Exception during switch to ${r.role}:`, e.message);
      failures++;
    }
  }

  // 6. Test applicant submission and student creation
  console.log("\n--- Testing Candidate Application Intake & Student Creation ---");
  try {
    const applyRes = await fetch(`${BASE_URL}/api/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        formData: {
          firstName: "Juan",
          middleName: "Dalisay",
          lastName: "Dela Cruz",
          telephoneNo: "+63 917 555 1234",
          firstPriorityProgramId: "prog_hrm",
          secondPriority: "BSBA-FM",
          thirdPriority: "BSBA-MM",
          goalsStatement: "To earn a formal degree through PalSU ETEEAP.",
          learningTimeCommitment: "20 hours per week",
          completionTimeline: "1_YEAR",
          formalEducation: [],
          nonFormalEducation: [],
          certificationExams: [],
          workExperiences: [],
          awards: [],
          creativeWorks: [],
          hobbies: "Reading, Project Management",
          specialSkills: "HR Compliance, Team Leadership",
          workRelatedActivities: "Staff Training",
          volunteerActivities: "Community Outreach",
          travels: "Domestic",
          synthesisEssay: "My professional journey in human resources...",
          declarationLocation: "Puerto Princesa City",
          declarationDate: new Date().toISOString(),
          ctcNumber: "CTC-2026-9999",
          ctcIssuedDate: "2026-01-10",
          ctcIssuedPlace: "Puerto Princesa City",
        },
      }),
    });
    const applyData = await applyRes.json();
    if (applyData.success && applyData.user) {
      console.log(`✅ [POST /api/apply] Created new applicant: ${applyData.user.name} (${applyData.user.email}), Student ID: ${applyData.user.studentIdNumber}`);
      
      // Now test switching to this newly created student!
      const studentSwitch = await fetch(`${BASE_URL}/api/auth/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: applyData.user.id }),
      });
      const stData = await studentSwitch.json();
      if (stData.success && stData.user?.role === "STUDENT") {
        console.log(`✅ [POST /api/auth/session] Successfully switched to newly created STUDENT persona (${stData.user.name})`);
      } else {
        console.error("❌ Failed switching to newly created STUDENT");
        failures++;
      }
    } else {
      console.error("❌ [POST /api/apply] Failed to create applicant:", applyData);
      failures++;
    }
  } catch (e: any) {
    console.error("❌ Exception during apply test:", e.message);
    failures++;
  }

  // 7. Verify all 5 Dashboard Pages return HTTP 200 and contain expected markup
  console.log("\n--- Testing All 5 Dashboard Views Rendering ---");
  const dashboardRoutes = [
    { path: "/dashboard/admin", title: "System Admin" },
    { path: "/dashboard/director", title: "ETEEAP Director" },
    { path: "/dashboard/staff", title: "Office Staff" },
    { path: "/dashboard/teacher", title: "Faculty Assessor" },
    { path: "/dashboard/student", title: "Student" },
  ];

  for (const dash of dashboardRoutes) {
    await checkEndpoint(`GET ${dash.path}`, `${BASE_URL}${dash.path}`, (html) => {
      if (typeof html === "string" && (html.includes("PalSU") || html.includes("ETEEAP") || html.includes("Dashboard"))) {
        return true;
      }
      return false;
    });
  }

  // 8. Test Schedules, Blocks, Enrollments and Admissions
  console.log("\n--- Testing Scheduling & Two-Key Admission Endpoints ---");
  await checkEndpoint("GET /api/schedules", `${BASE_URL}/api/schedules`, (data) => {
    return Array.isArray(data.schedules) && data.schedules.length > 0;
  });

  await checkEndpoint("GET /api/blocks", `${BASE_URL}/api/blocks`, (data) => {
    return Array.isArray(data.blocks) && data.blocks.length > 0 && Array.isArray(data.academicYears);
  });

  await checkEndpoint("GET /api/enrollments", `${BASE_URL}/api/enrollments`, (data) => {
    return Array.isArray(data.enrollments);
  });

  await checkEndpoint("GET /api/admissions", `${BASE_URL}/api/admissions`, (data) => {
    return Array.isArray(data.enrollments);
  });

  console.log(`\n========================================`);
  if (failures === 0) {
    console.log("🎉 ALL LIVE INTEGRATION TESTS PASSED WITH 0 FAILURES!");
  } else {
    console.error(`💥 ${failures} TEST(S) FAILED!`);
  }
  console.log(`========================================\n`);

  process.exit(failures > 0 ? 1 : 0);
}

testLiveEndpoints();
