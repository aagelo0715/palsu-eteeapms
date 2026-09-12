import { PrismaClient, Role, RequirementStatus, AssessmentStatus, EnrollmentStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding PalSU ETEEAP Database...");

  // 1. Clean existing records in reverse dependency order
  await prisma.studentSchedule.deleteMany();
  await prisma.subjectAssessment.deleteMany();
  await prisma.applicationRequirement.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.subjectBlock.deleteMany();
  await prisma.academicYear.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();
  await prisma.program.deleteMany();

  // 2. Seed Programs
  const progHrm = await prisma.program.create({
    data: {
      id: "prog_hrm",
      code: "BSBA-HRM",
      title: "Bachelor of Science in Business Administration major in Human Resource Management",
      description: "CHED-recognized ETEEAP program for working HR professionals.",
      totalUnits: 24, // 8 courses x 3 units
    },
  });

  const progMm = await prisma.program.create({
    data: {
      id: "prog_mm",
      code: "BSBA-MM",
      title: "Bachelor of Science in Business Administration major in Marketing Management",
      description: "Accreditation program for sales, marketing, and advertising executives.",
      totalUnits: 9, // 3 courses x 3 units
    },
  });

  const progPe = await prisma.program.create({
    data: {
      id: "prog_pe",
      code: "BSPE",
      title: "Bachelor of Science in Physical Education",
      description: "Equivalency degree for coaches, athletic trainers, and PE specialists.",
      totalUnits: 6, // 2 courses x 3 units
    },
  });

  console.log("✅ Seeded 3 Academic Programs");

  // 3. Seed Users (1 for each role + additional)
  const adminUser = await prisma.user.create({
    data: {
      id: "usr_admin",
      name: "Engr. Marcus Brody",
      email: "admin@palsu.edu.ph",
      role: Role.SYSTEM_ADMIN,
      department: "Information & Communications Technology Office",
      phone: "+63 917 100 0001",
    },
  });

  const directorUser = await prisma.user.create({
    data: {
      id: "usr_director",
      name: "Dr. Eleanor Vance",
      email: "director@palsu.edu.ph",
      role: Role.ETEEAP_DIRECTOR,
      department: "Office of the University ETEEAP Director",
      phone: "+63 917 200 0002",
    },
  });

  const staffUser = await prisma.user.create({
    data: {
      id: "usr_staff",
      name: "Maria Santos",
      email: "staff@palsu.edu.ph",
      role: Role.OFFICE_STAFF,
      department: "Admissions & Registrar's Office - ETEEAP Desk",
      phone: "+63 917 300 0003",
    },
  });

  const teacherUser = await prisma.user.create({
    data: {
      id: "usr_teacher",
      name: "Prof. Roberto Cruz, MBA",
      email: "teacher@palsu.edu.ph",
      role: Role.TEACHER,
      department: "College of Business & Management",
      phone: "+63 917 400 0004",
    },
  });

  const teacherUser2 = await prisma.user.create({
    data: {
      id: "usr_teacher_2",
      name: "Dr. Teresa Aquino, CPA",
      email: "teresa.aquino@palsu.edu.ph",
      role: Role.TEACHER,
      department: "Department of Accountancy & Finance",
      phone: "+63 917 400 0005",
    },
  });

  const studentUser = await prisma.user.create({
    data: {
      id: "usr_student",
      name: "Juan Dela Cruz",
      email: "student@palsu.edu.ph",
      role: Role.STUDENT,
      department: "ETEEAP Working Professional Candidate",
      phone: "+63 918 555 1234",
      enrollmentStatus: EnrollmentStatus.ENROLLED,
      programId: progHrm.id,
      corReceiptNo: "OR-2025-88912",
      corPaidAmount: 18500.0,
      corPaidDate: new Date("2025-08-10T14:30:00.000Z"),
    },
  });

  console.log("✅ Seeded Users for all 5 roles");

  // 4. Seed Courses with Prerequisite Chains
  // Level 1 Courses (no prereq)
  const hrm101 = await prisma.course.create({
    data: {
      id: "crs_hrm_101",
      programId: progHrm.id,
      code: "HRM 101",
      title: "Fundamentals of Human Resource Management",
      units: 3,
    },
  });

  const mgt101 = await prisma.course.create({
    data: {
      id: "crs_mgt_101",
      programId: progHrm.id,
      code: "MGT 101",
      title: "Principles of Management and Corporate Governance",
      units: 3,
    },
  });

  // Level 2 Courses (prereq: Level 1)
  const hrm211 = await prisma.course.create({
    data: {
      id: "crs_hrm_211",
      programId: progHrm.id,
      code: "HRM 211",
      title: "Total Rewards, Compensation & Benefits Administration",
      units: 3,
      prerequisiteCourseId: hrm101.id,
    },
  });

  const hrm322 = await prisma.course.create({
    data: {
      id: "crs_hrm_322",
      programId: progHrm.id,
      code: "HRM 322",
      title: "Labor Laws, Collective Bargaining & Industrial Relations",
      units: 3,
      prerequisiteCourseId: hrm101.id,
    },
  });

  const fin201 = await prisma.course.create({
    data: {
      id: "crs_fin_201",
      programId: progHrm.id,
      code: "FIN 201",
      title: "Managerial Financial Accounting for HR Executives",
      units: 3,
      prerequisiteCourseId: mgt101.id,
    },
  });

  // Level 3 Courses (prereq: Level 2)
  const hrm311 = await prisma.course.create({
    data: {
      id: "crs_hrm_311",
      programId: progHrm.id,
      code: "HRM 311",
      title: "Human Behavior in Organizations",
      units: 3,
      prerequisiteCourseId: hrm211.id,
    },
  });

  // Level 4 Courses (prereq: Level 3)
  const hrm415 = await prisma.course.create({
    data: {
      id: "crs_hrm_415",
      programId: progHrm.id,
      code: "HRM 415",
      title: "Strategic Talent Acquisition & Human Capital Development",
      units: 3,
      prerequisiteCourseId: hrm311.id,
    },
  });

  const bus400 = await prisma.course.create({
    data: {
      id: "crs_bus_400",
      programId: progHrm.id,
      code: "BUS 400",
      title: "Capstone Project & Strategic Business Integration",
      units: 3,
      prerequisiteCourseId: hrm311.id,
    },
  });

  console.log("✅ Seeded Courses with Prerequisite Chains");

  // 5. Seed Academic Year & Subject Blocks
  const ay = await prisma.academicYear.create({
    data: {
      id: "ay_2025_2026",
      label: "AY 2025-2026",
      isActive: true,
    },
  });

  const block1 = await prisma.subjectBlock.create({
    data: {
      id: "blk_1",
      academicYearId: ay.id,
      blockNumber: 1,
      startDate: new Date("2025-08-31"),
      endDate: new Date("2025-10-03"),
      maxSubjects: 5,
      gradingDeadline: new Date("2025-10-17"),
    },
  });

  const futureDeadline = new Date();
  futureDeadline.setDate(futureDeadline.getDate() + 30);

  const block2 = await prisma.subjectBlock.create({
    data: {
      id: "blk_2",
      academicYearId: ay.id,
      blockNumber: 2,
      startDate: new Date("2025-10-13"),
      endDate: new Date("2025-12-05"),
      maxSubjects: 5,
      gradingDeadline: futureDeadline,
    },
  });

  console.log("✅ Seeded Academic Year and 2 Subject Blocks");

  // 6. Seed Class Schedules
  const sched1 = await prisma.schedule.create({
    data: {
      id: "sch_1",
      courseId: hrm311.id,
      blockId: block1.id,
      dayOfWeek: "Monday",
      startTime: "19:00",
      endTime: "21:00",
      teacherId: teacherUser.id,
      maxCapacity: 25,
      room: "Google Classroom",
    },
  });

  const sched2 = await prisma.schedule.create({
    data: {
      id: "sch_2",
      courseId: hrm322.id,
      blockId: block2.id,
      dayOfWeek: "Wednesday",
      startTime: "19:00",
      endTime: "21:00",
      teacherId: teacherUser.id,
      maxCapacity: 25,
      room: "Google Classroom",
    },
  });

  const sched3 = await prisma.schedule.create({
    data: {
      id: "sch_3",
      courseId: hrm211.id,
      blockId: block2.id,
      dayOfWeek: "Saturday",
      startTime: "13:00",
      endTime: "15:00",
      teacherId: teacherUser2.id,
      maxCapacity: 30,
      room: "Google Classroom",
    },
  });

  const sched4 = await prisma.schedule.create({
    data: {
      id: "sch_4",
      courseId: fin201.id,
      blockId: block2.id,
      dayOfWeek: "Saturday",
      startTime: "15:00",
      endTime: "17:00",
      teacherId: teacherUser2.id,
      maxCapacity: 25,
      room: "Google Classroom",
    },
  });

  const sched5 = await prisma.schedule.create({
    data: {
      id: "sch_5",
      courseId: bus400.id,
      blockId: block2.id,
      dayOfWeek: "Saturday",
      startTime: "19:00",
      endTime: "21:00",
      teacherId: teacherUser.id,
      maxCapacity: 20,
      room: "Google Classroom",
    },
  });

  // Open schedule for faculty bidding
  await prisma.schedule.create({
    data: {
      id: "sch_6_bidding",
      courseId: hrm415.id,
      blockId: block2.id,
      dayOfWeek: "Saturday",
      startTime: "13:30",
      endTime: "15:30",
      teacherId: null, // Open for bidding!
      maxCapacity: 20,
      room: "Google Classroom",
    },
  });

  console.log("✅ Seeded Schedules for working adult evening/weekend timeslots");

  // 7. Seed Student's 10 Requirements
  const reqTypes = [
    "RESUME_CV",
    "COE_SERVICE_RECORD",
    "TOR_DIPLOMA",
    "PSA_BIRTH_CERT",
    "NBI_CLEARANCE",
    "TRAININGS_SEMINARS",
    "GOV_VALID_ID",
    "LETTER_OF_INTENT",
    "EMPLOYER_ENDORSEMENT",
    "PORTFOLIO_OF_EVIDENCE",
  ];

  for (const t of reqTypes) {
    await prisma.applicationRequirement.create({
      data: {
        studentId: studentUser.id,
        documentType: t,
        documentName: `${t}_Document.pdf`,
        fileUrl: `/uploads/${t.toLowerCase()}.pdf`,
        status: RequirementStatus.APPROVED,
        remarks: "Verified and authenticated by ETEEAP Office Staff.",
      },
    });
  }

  // 8. Seed Subject Assessments (Accreditation / Equivalency)
  await prisma.subjectAssessment.create({
    data: {
      studentId: studentUser.id,
      courseId: hrm101.id,
      assessorId: directorUser.id,
      status: AssessmentStatus.CREDITED,
      basisExperience: "Accredited via 8 years senior HR management practice.",
      grade: "1.25",
    },
  });

  await prisma.subjectAssessment.create({
    data: {
      studentId: studentUser.id,
      courseId: mgt101.id,
      assessorId: directorUser.id,
      status: AssessmentStatus.CREDITED,
      basisExperience: "Accredited via corporate supervisory portfolio.",
      grade: "1.50",
    },
  });

  await prisma.subjectAssessment.create({
    data: {
      studentId: studentUser.id,
      courseId: hrm211.id,
      assessorId: teacherUser.id,
      status: AssessmentStatus.CREDITED,
      basisExperience: "Certified Payroll & Compensation credentials.",
      grade: "1.50",
    },
  });

  await prisma.subjectAssessment.create({
    data: {
      studentId: studentUser.id,
      courseId: hrm311.id,
      assessorId: directorUser.id,
      status: AssessmentStatus.TO_TAKE,
      basisExperience: "Requires coursework in organizational culture.",
    },
  });

  // 9. Seed Student Schedule (Two-Key admission testing)
  await prisma.studentSchedule.create({
    data: {
      studentId: studentUser.id,
      scheduleId: sched1.id, // HRM 311
      directorApproved: true,
      teacherAdmitted: false, // 1/2 Keys
      passed: false,
    },
  });

  await prisma.studentSchedule.create({
    data: {
      studentId: studentUser.id,
      scheduleId: sched2.id, // HRM 322
      directorApproved: true,
      teacherAdmitted: true, // 2/2 Keys -> CONFIRMED
      grade: "1.75",
      passed: true,
    },
  });

  console.log("🎉 Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
