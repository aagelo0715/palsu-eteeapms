import fs from "fs";
import path from "path";

// 1. PROGRAMS (3 Programs x 120 units each)
const programs = [
  {
    id: "prog_hrm",
    code: "BSBA-HRM",
    title: "Bachelor of Science in Business Administration major in Human Resource Management",
    description: "CHED-accredited ETEEAP degree pathway for corporate HR practitioners, labor relations officers, and organizational development managers.",
    totalUnits: 120,
  },
  {
    id: "prog_mm",
    code: "BSBA-MM",
    title: "Bachelor of Science in Business Administration major in Marketing Management",
    description: "Accelerated degree completion program for brand managers, digital marketing directors, sales executives, and corporate strategists.",
    totalUnits: 120,
  },
  {
    id: "prog_pe",
    code: "BSPE",
    title: "Bachelor of Science in Physical Education",
    description: "Accelerated degree pathway for certified athletic coaches, sports organizers, fitness directors, and physical education specialists.",
    totalUnits: 120,
  },
];

// 2. COURSES GENERATION (40 courses per program = 120 units each)
const commonGE = [
  { code: "GE 101", title: "Understanding the Self", units: 3, prereq: null },
  { code: "GE 102", title: "Readings in Philippine History", units: 3, prereq: null },
  { code: "GE 103", title: "The Contemporary World", units: 3, prereq: null },
  { code: "GE 104", title: "Mathematics in the Modern World", units: 3, prereq: null },
  { code: "GE 105", title: "Purposive Communication", units: 3, prereq: null },
  { code: "GE 106", title: "Art Appreciation", units: 3, prereq: null },
  { code: "GE 107", title: "Science, Technology and Society", units: 3, prereq: null },
  { code: "GE 108", title: "Ethics & Professional Accountability", units: 3, prereq: null },
  { code: "GE 109", title: "The Life and Works of Jose Rizal", units: 3, prereq: null },
  { code: "GE 110", title: "Philippine Indigenous Communities & Peace Studies", units: 3, prereq: null },
  { code: "GE 111", title: "Environmental Science & Island Sustainability", units: 3, prereq: null },
  { code: "GE 112", title: "Gender, Diversity and Society", units: 3, prereq: null },
];

const businessCore = [
  { code: "MGT 101", title: "Principles of Management and Corporate Governance", units: 3, prereq: null },
  { code: "MKT 101", title: "Principles of Marketing and Brand Value", units: 3, prereq: null },
  { code: "ACC 101", title: "Financial Accounting & Reporting for Business", units: 3, prereq: null },
  { code: "ACC 102", title: "Cost Accounting & Control Systems", units: 3, prereq: "ACC 101" },
  { code: "ECO 101", title: "Managerial Economics & Applied Microeconomics", units: 3, prereq: null },
  { code: "FIN 101", title: "Financial Management & Capital Markets", units: 3, prereq: "ACC 101" },
  { code: "LAW 101", title: "Law on Business Obligations and Contracts", units: 3, prereq: null },
  { code: "TAX 101", title: "Philippine Income Taxation & Corporate Compliance", units: 3, prereq: "ACC 101" },
];

const hrmMajorAndElectives = [
  { code: "HRM 101", title: "Fundamentals of Human Resource Management", units: 3, prereq: null },
  { code: "HRM 211", title: "Total Rewards, Compensation & Benefits Administration", units: 3, prereq: "HRM 101" },
  { code: "HRM 311", title: "Human Behavior in Organizations", units: 3, prereq: "HRM 211" },
  { code: "HRM 322", title: "Labor Laws, Collective Bargaining & Industrial Relations", units: 3, prereq: "HRM 101" },
  { code: "FIN 201", title: "Managerial Financial Accounting for HR Executives", units: 3, prereq: "MGT 101" },
  { code: "HRM 415", title: "Strategic Talent Acquisition & Human Capital Development", units: 3, prereq: "HRM 311" },
  { code: "HRM 315", title: "Training, Leadership & Organizational Development", units: 3, prereq: "HRM 311" },
  { code: "HRM 320", title: "HR Information Systems, Digital HR & Analytics", units: 3, prereq: "HRM 101" },
  { code: "HRM 325", title: "Occupational Safety, Health & Employee Wellness", units: 3, prereq: "HRM 101" },
  { code: "HRM 330", title: "International & Cross-Cultural Human Resource Management", units: 3, prereq: "HRM 311" },
  { code: "HRM 335", title: "Performance Management & Succession Planning", units: 3, prereq: "HRM 211" },
  { code: "HRM 340", title: "Diversity, Inclusion & Workplace Equity", units: 3, prereq: "HRM 311" },
  { code: "BUS 301", title: "Business Research Methods & Quantitative Analysis", units: 3, prereq: null },
  { code: "BUS 305", title: "Operations & Supply Chain Management", units: 3, prereq: "MGT 101" },
  { code: "BUS 310", title: "Strategic Management & Business Policy Formulation", units: 3, prereq: "MGT 101" },
  { code: "BUS 315", title: "Corporate Social Responsibility & Sustainable Governance", units: 3, prereq: null },
  { code: "BUS 325", title: "Entrepreneurship & New Business Incubation", units: 3, prereq: "MGT 101" },
  { code: "BUS 400", title: "Capstone Project & Strategic Business Integration", units: 3, prereq: "HRM 311" },
  { code: "BUS 410", title: "ETEEAP Practicum & Experiential Portfolio Defense", units: 3, prereq: "BUS 400" },
  { code: "BUS 420", title: "Executive Seminar in Contemporary HR Innovations", units: 3, prereq: "HRM 415" },
];

const mmMajorAndElectives = [
  { code: "MKT 201", title: "Consumer Psychology and Market Research", units: 3, prereq: "MKT 101" },
  { code: "MKT 305", title: "Digital Growth Strategies & Omnichannel Marketing", units: 3, prereq: "MKT 201" },
  { code: "MKT 310", title: "Professional Salesmanship & Key Account Management", units: 3, prereq: "MKT 101" },
  { code: "MKT 315", title: "Strategic Brand Management & Brand Equity Architecture", units: 3, prereq: "MKT 201" },
  { code: "MKT 320", title: "Integrated Marketing Communications & Public Relations", units: 3, prereq: "MKT 101" },
  { code: "MKT 325", title: "Retail Management, Merchandising & Category Planning", units: 3, prereq: "MKT 101" },
  { code: "MKT 330", title: "Services Marketing & Customer Experience Design", units: 3, prereq: "MKT 201" },
  { code: "MKT 335", title: "Pricing Strategy, Revenue Management & Market Analytics", units: 3, prereq: "MKT 201" },
  { code: "MKT 340", title: "Global Marketing & International Trade Expansion", units: 3, prereq: "MKT 201" },
  { code: "MKT 345", title: "E-Commerce Architecture & Social Commerce Growth", units: 3, prereq: "MKT 305" },
  { code: "MKT 350", title: "Marketing Analytics, Big Data & Customer Insights", units: 3, prereq: "MKT 201" },
  { code: "MKT 355", title: "Product Innovation, Design Thinking & Commercialization", units: 3, prereq: "MKT 101" },
  { code: "BUS 301", title: "Business Research Methods & Quantitative Analysis", units: 3, prereq: null },
  { code: "BUS 305", title: "Operations & Supply Chain Management", units: 3, prereq: "MGT 101" },
  { code: "BUS 310", title: "Strategic Management & Business Policy Formulation", units: 3, prereq: "MGT 101" },
  { code: "BUS 315", title: "Corporate Social Responsibility & Sustainable Governance", units: 3, prereq: null },
  { code: "BUS 325", title: "Entrepreneurship & New Business Incubation", units: 3, prereq: "MGT 101" },
  { code: "MKT 400", title: "Marketing Strategy Capstone & Enterprise Business Plan", units: 3, prereq: "MKT 305" },
  { code: "MKT 410", title: "ETEEAP Marketing Practicum & Brand Portfolio Defense", units: 3, prereq: "MKT 400" },
  { code: "MKT 420", title: "Seminar in Artificial Intelligence & Modern Marketing Trends", units: 3, prereq: "MKT 305" },
];

const peMajorAndElectives = [
  { code: "PE 101", title: "Anatomy, Kinesiology & Human Movement Science", units: 3, prereq: null },
  { code: "PE 102", title: "Exercise Physiology & Aerobic Energy Systems", units: 3, prereq: "PE 101" },
  { code: "PE 103", title: "Foundations of Physical Education & Sports Philosophy", units: 3, prereq: null },
  { code: "PE 104", title: "Motor Learning, Motor Development & Biomechanics", units: 3, prereq: "PE 101" },
  { code: "PE 105", title: "Sports Nutrition, Hydration & Athletic Ergogenics", units: 3, prereq: "PE 102" },
  { code: "PE 106", title: "First Aid, Sports Injury Management & Rehabilitation", units: 3, prereq: "PE 101" },
  { code: "PE 107", title: "Sports Psychology & Mental Conditioning for Athletes", units: 3, prereq: null },
  { code: "PE 108", title: "Adapted Physical Education & Inclusive Movement", units: 3, prereq: "PE 103" },
  { code: "PE 202", title: "Sports Organization, Administration & Ethics", units: 3, prereq: "PE 101" },
  { code: "PE 205", title: "Team Sports Coaching: Basketball, Volleyball & Futsal", units: 3, prereq: "PE 104" },
  { code: "PE 210", title: "Individual & Dual Sports: Racket Sports & Athletics", units: 3, prereq: "PE 104" },
  { code: "PE 215", title: "Philippine Traditional Games, Martial Arts & Arnis", units: 3, prereq: "PE 103" },
  { code: "PE 220", title: "Swimming, Aquatics & Water Safety Instruction", units: 3, prereq: "PE 101" },
  { code: "PE 225", title: "Strength, Resistance Training & Periodization Programming", units: 3, prereq: "PE 102" },
  { code: "PE 230", title: "Rhythmic Activities, Philippine Folk Dances & Aerobics", units: 3, prereq: "PE 103" },
  { code: "PE 235", title: "Sports Officiating, Refereeing & Tournament Rules", units: 3, prereq: "PE 202" },
  { code: "PE 240", title: "Outdoor Adventure, Trekking & Eco-Fitness Recreation", units: 3, prereq: "PE 106" },
  { code: "PE 245", title: "Fitness Assessment, Body Composition & Prescription", units: 3, prereq: "PE 102" },
  { code: "PE 250", title: "Youth Athletic Development & Grassroots Sports Camps", units: 3, prereq: "PE 202" },
  { code: "PE 255", title: "Sports Analytics, Video Breakdown & Performance Tracking", units: 3, prereq: "PE 202" },
  { code: "PE 301", title: "Research Methods in Human Movement & Physical Education", units: 3, prereq: null },
  { code: "PE 305", title: "Sports Facility, Equipment & Event Management", units: 3, prereq: "PE 202" },
  { code: "PE 310", title: "Sports Marketing, Sponsorship & Media Relations", units: 3, prereq: "PE 202" },
  { code: "PE 315", title: "Health Promotion, Community Wellness & Public Health Fitness", units: 3, prereq: null },
  { code: "PE 320", title: "Legal Issues, Risk Management & Liability in Athletics", units: 3, prereq: "PE 202" },
  { code: "PE 400", title: "Capstone Research Project in Sports & Movement Education", units: 3, prereq: "PE 301" },
  { code: "PE 410", title: "ETEEAP Athletic Coaching Practicum & Portfolio Defense", units: 3, prereq: "PE 400" },
  { code: "PE 420", title: "Executive Seminar on Modern Sports Science Innovations", units: 3, prereq: "PE 400" },
];

function buildCourseList() {
  const allCourses: any[] = [];

  // BSBA-HRM (12 GE + 8 Core + 20 HRM Major/Capstone = 40 courses = 120 units)
  const hrmDefinitions = [...commonGE, ...businessCore, ...hrmMajorAndElectives];
  hrmDefinitions.forEach((def, index) => {
    const id = "crs_hrm_" + (index + 1);
    allCourses.push({
      id,
      programId: "prog_hrm",
      code: def.code,
      title: def.title,
      units: def.units,
      prereqCode: def.prereq,
    });
  });

  // BSBA-MM (12 GE + 8 Core + 20 MM Major/Capstone = 40 courses = 120 units)
  const mmDefinitions = [...commonGE, ...businessCore, ...mmMajorAndElectives];
  mmDefinitions.forEach((def, index) => {
    const id = "crs_mm_" + (index + 1);
    allCourses.push({
      id,
      programId: "prog_mm",
      code: def.code,
      title: def.title,
      units: def.units,
      prereqCode: def.prereq,
    });
  });

  // BSPE (12 GE + 28 PE Foundations, Sciences, Coaching, Capstone = 40 courses = 120 units)
  const peDefinitions = [...commonGE, ...peMajorAndElectives];
  peDefinitions.forEach((def, index) => {
    const id = "crs_pe_" + (index + 1);
    allCourses.push({
      id,
      programId: "prog_pe",
      code: def.code,
      title: def.title,
      units: def.units,
      prereqCode: def.prereq,
    });
  });

  // Resolve prerequisiteCourseId
  return allCourses.map((c) => {
    let prerequisiteCourseId: string | null = null;
    if (c.prereqCode) {
      const match = allCourses.find((other) => other.programId === c.programId && other.code === c.prereqCode);
      if (match) prerequisiteCourseId = match.id;
    }
    return {
      id: c.id,
      programId: c.programId,
      code: c.code,
      title: c.title,
      units: c.units,
      prerequisiteCourseId,
    };
  });
}

// 3. INSTITUTIONAL USERS (Core Staff, Faculty Assessors & Administrator)
// Candidate students are omitted so real-world applicants can register cleanly
function generateAllUsers() {
  const users: any[] = [
    {
      id: "usr_admin",
      prefixTitle: "Engr.",
      firstName: "Marcus",
      middleName: "T.",
      lastName: "Brody",
      nameExtension: null,
      suffixTitle: "PECE",
      name: "Engr. Marcus T. Brody, PECE",
      email: "admin@palsu.edu.ph",
      role: "SYSTEM_ADMIN",
      department: "Information & Communications Technology Office",
      phone: "+63 917 100 0001",
      enrollmentStatus: null,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      createdAt: "2024-01-15T08:00:00.000Z",
    },
    {
      id: "usr_director",
      prefixTitle: "Dr.",
      firstName: "Eleanor",
      middleName: "M.",
      lastName: "Vance",
      nameExtension: null,
      suffixTitle: "PhD",
      name: "Dr. Eleanor M. Vance, PhD",
      email: "director@palsu.edu.ph",
      role: "ETEEAP_DIRECTOR",
      department: "Office of the University ETEEAP Director",
      phone: "+63 917 200 0002",
      enrollmentStatus: null,
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      createdAt: "2024-01-15T08:00:00.000Z",
    },
    {
      id: "usr_staff",
      prefixTitle: "Ms.",
      firstName: "Maria",
      middleName: "Clara",
      lastName: "Santos",
      nameExtension: null,
      suffixTitle: null,
      name: "Ms. Maria Clara Santos",
      email: "staff@palsu.edu.ph",
      role: "OFFICE_STAFF",
      department: "Admissions & Registrar's Office - ETEEAP Desk",
      phone: "+63 917 300 0003",
      enrollmentStatus: null,
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
      createdAt: "2024-01-20T08:00:00.000Z",
    },
    {
      id: "usr_teacher",
      prefixTitle: "Prof.",
      firstName: "Roberto",
      middleName: "G.",
      lastName: "Cruz",
      nameExtension: "Jr.",
      suffixTitle: "MBA",
      name: "Prof. Roberto G. Cruz Jr., MBA",
      email: "teacher@palsu.edu.ph",
      role: "TEACHER",
      department: "College of Business & Management",
      phone: "+63 917 400 0004",
      enrollmentStatus: null,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      createdAt: "2024-02-01T08:00:00.000Z",
    },
    {
      id: "usr_teacher_2",
      prefixTitle: "Dr.",
      firstName: "Teresa",
      middleName: "L.",
      lastName: "Aquino",
      nameExtension: null,
      suffixTitle: "CPA",
      name: "Dr. Teresa L. Aquino, CPA",
      email: "teresa.aquino@palsu.edu.ph",
      role: "TEACHER",
      department: "Department of Accountancy & Finance",
      phone: "+63 917 400 0005",
      enrollmentStatus: null,
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      createdAt: "2024-02-05T08:00:00.000Z",
    },
  ];

  return users;
}

// 4. Requirements list (Empty for real candidate submissions)
function generateRequirements(users: any[]) {
  return [];
}

// 5. Build full seed-data.ts content
const courses = buildCourseList();
const users = generateAllUsers();
const requirements = generateRequirements(users);

// Helper to find course by program and code
function findCourseId(programId: string, code: string): string {
  const match = courses.find((c) => c.programId === programId && c.code === code);
  if (!match) {
    throw new Error(`Course not found for program ${programId} and code ${code}`);
  }
  return match.id;
}

// Ongoing Class Schedules for Block 1 and Upcoming Block 2 (All with 0 enrolled count initially)
const schedules = [
  // Block 1 (Ongoing classes in session, Monday - Sunday)
  {
    id: "sch_1",
    courseId: findCourseId("prog_hrm", "HRM 311"),
    blockId: "blk_1",
    dayOfWeek: "Monday",
    startTime: "18:00",
    endTime: "21:00",
    teacherId: "usr_teacher",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Ongoing)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/ntg4ndk5mje1",
  },
  {
    id: "sch_2",
    courseId: findCourseId("prog_mm", "MKT 305"),
    blockId: "blk_1",
    dayOfWeek: "Monday",
    startTime: "18:30",
    endTime: "21:30",
    teacherId: "usr_teacher_2",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Ongoing)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/mda2odc0mtq4",
  },
  {
    id: "sch_3",
    courseId: findCourseId("prog_hrm", "HRM 211"),
    blockId: "blk_1",
    dayOfWeek: "Tuesday",
    startTime: "18:00",
    endTime: "21:00",
    teacherId: "usr_teacher",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Ongoing)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/odc4mtu1mdq3",
  },
  {
    id: "sch_4",
    courseId: findCourseId("prog_pe", "PE 101"),
    blockId: "blk_1",
    dayOfWeek: "Tuesday",
    startTime: "18:30",
    endTime: "21:30",
    teacherId: "usr_teacher_2",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Ongoing)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/mtk5ndcyodc3",
  },
  {
    id: "sch_5",
    courseId: findCourseId("prog_hrm", "HRM 322"),
    blockId: "blk_1",
    dayOfWeek: "Wednesday",
    startTime: "18:00",
    endTime: "21:00",
    teacherId: "usr_teacher",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Ongoing)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/mje0ndk3odk5",
  },
  {
    id: "sch_6",
    courseId: findCourseId("prog_mm", "MKT 315"),
    blockId: "blk_1",
    dayOfWeek: "Wednesday",
    startTime: "18:30",
    endTime: "21:30",
    teacherId: "usr_teacher_2",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Ongoing)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/mde4otuxmdy2",
  },
  {
    id: "sch_7",
    courseId: findCourseId("prog_hrm", "FIN 201"),
    blockId: "blk_1",
    dayOfWeek: "Thursday",
    startTime: "18:00",
    endTime: "21:00",
    teacherId: "usr_teacher_2",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Ongoing)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/nze1mty4odm1",
  },
  {
    id: "sch_8",
    courseId: findCourseId("prog_pe", "PE 202"),
    blockId: "blk_1",
    dayOfWeek: "Thursday",
    startTime: "18:30",
    endTime: "21:30",
    teacherId: "usr_teacher",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Ongoing)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/ote0mzk3ndu2",
  },
  {
    id: "sch_9",
    courseId: findCourseId("prog_mm", "MKT 201"),
    blockId: "blk_1",
    dayOfWeek: "Friday",
    startTime: "18:00",
    endTime: "21:00",
    teacherId: "usr_teacher_2",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Ongoing)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/mzy1mzg4ndq3",
  },
  {
    id: "sch_10",
    courseId: findCourseId("prog_hrm", "HRM 415"),
    blockId: "blk_1",
    dayOfWeek: "Friday",
    startTime: "18:30",
    endTime: "21:30",
    teacherId: "usr_teacher",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Ongoing)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/ndc4otq2mtu1",
  },
  {
    id: "sch_11",
    courseId: findCourseId("prog_hrm", "MGT 101"),
    blockId: "blk_1",
    dayOfWeek: "Saturday",
    startTime: "08:30",
    endTime: "11:30",
    teacherId: "usr_teacher",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Executive Weekend)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/ntq2mzg0ote5",
  },
  {
    id: "sch_12",
    courseId: findCourseId("prog_pe", "PE 106"),
    blockId: "blk_1",
    dayOfWeek: "Saturday",
    startTime: "13:00",
    endTime: "16:00",
    teacherId: "usr_teacher_2",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section A (Executive Weekend)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/mju5njq3mty2",
  },
  {
    id: "sch_13",
    courseId: findCourseId("prog_hrm", "BUS 305"),
    blockId: "blk_1",
    dayOfWeek: "Sunday",
    startTime: "09:00",
    endTime: "12:00",
    teacherId: "usr_teacher",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section B (Executive Sunday)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/mje2njy5mty3",
  },
  {
    id: "sch_14",
    courseId: findCourseId("prog_mm", "MKT 320"),
    blockId: "blk_1",
    dayOfWeek: "Sunday",
    startTime: "13:30",
    endTime: "16:30",
    teacherId: "usr_teacher_2",
    maxCapacity: 35,
    room: "Google Classroom",
    section: "Section B (Executive Sunday)",
    enrolledCount: 0,
    googleClassroomUrl: "https://classroom.google.com/c/mzg4ntczntq1",
  },

  // Block 2 (Upcoming modular block, including faculty bidding)
  {
    id: "sch_15",
    courseId: findCourseId("prog_hrm", "BUS 400"),
    blockId: "blk_2",
    dayOfWeek: "Saturday",
    startTime: "19:00",
    endTime: "21:00",
    teacherId: "usr_teacher",
    maxCapacity: 30,
    room: "Google Classroom",
    section: "Section A (Upcoming)",
    enrolledCount: 0,
    googleClassroomUrl: null,
  },
  {
    id: "sch_16_bidding",
    courseId: findCourseId("prog_mm", "MKT 400"),
    blockId: "blk_2",
    dayOfWeek: "Saturday",
    startTime: "13:30",
    endTime: "15:30",
    teacherId: null,
    maxCapacity: 30,
    room: "Google Classroom",
    section: "Section B (Faculty Bidding Open)",
    enrolledCount: 0,
    googleClassroomUrl: null,
  },
  {
    id: "sch_17",
    courseId: findCourseId("prog_pe", "PE 400"),
    blockId: "blk_2",
    dayOfWeek: "Friday",
    startTime: "19:00",
    endTime: "21:00",
    teacherId: "usr_teacher_2",
    maxCapacity: 30,
    room: "Google Classroom",
    section: "Section A (Upcoming)",
    enrolledCount: 0,
    googleClassroomUrl: null,
  },
];

// Student schedules list (clean for actual enrollments)
const studentSchedules: any[] = [];

// Sync schedule enrolledCount dynamically with the exact number of enrolled students
schedules.forEach((sch) => {
  sch.enrolledCount = studentSchedules.filter((ss) => ss.scheduleId === sch.id).length;
});

// Subject Assessments (clean for actual candidate accreditations)
const assessments: any[] = [];

const fileContent = `import {
  User,
  Program,
  Course,
  AcademicYear,
  SubjectBlock,
  Schedule,
  ApplicationRequirement,
  SubjectAssessment,
  StudentSchedule,
} from "./types";

export const INITIAL_USERS: User[] = ${JSON.stringify(users, null, 2)};

export const INITIAL_PROGRAMS: Program[] = ${JSON.stringify(programs, null, 2)};

export const INITIAL_COURSES: Course[] = ${JSON.stringify(courses, null, 2)};

export const INITIAL_ACADEMIC_YEAR: AcademicYear = {
  id: "ay_2025_2026",
  label: "AY 2025 - 2026 (ETEEAP Modular Term)",
  isActive: true,
};

export const INITIAL_SUBJECT_BLOCKS: SubjectBlock[] = [
  {
    id: "blk_1",
    academicYearId: "ay_2025_2026",
    blockNumber: 1,
    startDate: "2025-08-31",
    endDate: "2025-10-03",
    gradingDeadline: "2025-10-17",
    maxSubjects: 5,
  },
  {
    id: "blk_2",
    academicYearId: "ay_2025_2026",
    blockNumber: 2,
    startDate: "2025-10-13",
    endDate: "2025-12-05",
    gradingDeadline: "2025-12-19",
    maxSubjects: 5,
  },
  {
    id: "blk_3",
    academicYearId: "ay_2025_2026",
    blockNumber: 3,
    startDate: "2026-01-12",
    endDate: "2026-03-20",
    gradingDeadline: "2026-04-03",
    maxSubjects: 5,
  },
];

export const INITIAL_SCHEDULES: Schedule[] = ${JSON.stringify(schedules, null, 2)};

export const INITIAL_APPLICATION_REQUIREMENTS: ApplicationRequirement[] = ${JSON.stringify(requirements, null, 2)};

export const INITIAL_SUBJECT_ASSESSMENTS: SubjectAssessment[] = ${JSON.stringify(assessments, null, 2)};

export const INITIAL_STUDENT_SCHEDULES: StudentSchedule[] = ${JSON.stringify(studentSchedules, null, 2)};
`;

fs.writeFileSync(path.join(process.cwd(), "lib", "seed-data.ts"), fileContent, "utf-8");
console.log("Successfully regenerated lib/seed-data.ts with clean database ready for actual data:");
console.log("- Programs:", programs.length, "each with 120 units");
console.log("- Courses:", courses.length, "(40 courses per program)");
console.log("- Total Users:", users.length, "(Institutional staff & faculty)");
console.log("- Students:", users.filter(u => u.role === 'STUDENT').length);
console.log("- Requirements:", requirements.length);
console.log("- Assessments:", assessments.length);
console.log("- Student Schedules:", studentSchedules.length);
