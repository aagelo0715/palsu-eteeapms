import {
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

export const INITIAL_USERS: User[] = [
  {
    "id": "usr_admin",
    "prefixTitle": "Engr.",
    "firstName": "Marcus",
    "middleName": "T.",
    "lastName": "Brody",
    "nameExtension": null,
    "suffixTitle": "PECE",
    "name": "Engr. Marcus T. Brody, PECE",
    "email": "admin@palsu.edu.ph",
    "role": "SYSTEM_ADMIN",
    "department": "Information & Communications Technology Office",
    "phone": "+63 917 100 0001",
    "enrollmentStatus": null,
    "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "createdAt": "2024-01-15T08:00:00.000Z"
  },
  {
    "id": "usr_director",
    "prefixTitle": "Dr.",
    "firstName": "Eleanor",
    "middleName": "M.",
    "lastName": "Vance",
    "nameExtension": null,
    "suffixTitle": "PhD",
    "name": "Dr. Eleanor M. Vance, PhD",
    "email": "director@palsu.edu.ph",
    "role": "ETEEAP_DIRECTOR",
    "department": "Office of the University ETEEAP Director",
    "phone": "+63 917 200 0002",
    "enrollmentStatus": null,
    "avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    "createdAt": "2024-01-15T08:00:00.000Z"
  },
  {
    "id": "usr_staff",
    "prefixTitle": "Ms.",
    "firstName": "Maria",
    "middleName": "Clara",
    "lastName": "Santos",
    "nameExtension": null,
    "suffixTitle": null,
    "name": "Ms. Maria Clara Santos",
    "email": "staff@palsu.edu.ph",
    "role": "OFFICE_STAFF",
    "department": "Admissions & Registrar's Office - ETEEAP Desk",
    "phone": "+63 917 300 0003",
    "enrollmentStatus": null,
    "avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    "createdAt": "2024-01-20T08:00:00.000Z"
  },
  {
    "id": "usr_teacher",
    "prefixTitle": "Prof.",
    "firstName": "Roberto",
    "middleName": "G.",
    "lastName": "Cruz",
    "nameExtension": "Jr.",
    "suffixTitle": "MBA",
    "name": "Prof. Roberto G. Cruz Jr., MBA",
    "email": "teacher@palsu.edu.ph",
    "role": "TEACHER",
    "department": "College of Business & Management",
    "phone": "+63 917 400 0004",
    "enrollmentStatus": null,
    "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    "createdAt": "2024-02-01T08:00:00.000Z"
  },
  {
    "id": "usr_teacher_2",
    "prefixTitle": "Dr.",
    "firstName": "Teresa",
    "middleName": "L.",
    "lastName": "Aquino",
    "nameExtension": null,
    "suffixTitle": "CPA",
    "name": "Dr. Teresa L. Aquino, CPA",
    "email": "teresa.aquino@palsu.edu.ph",
    "role": "TEACHER",
    "department": "Department of Accountancy & Finance",
    "phone": "+63 917 400 0005",
    "enrollmentStatus": null,
    "avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    "createdAt": "2024-02-05T08:00:00.000Z"
  }
];

export const INITIAL_PROGRAMS: Program[] = [
  {
    "id": "prog_hrm",
    "code": "BSBA-HRM",
    "title": "Bachelor of Science in Business Administration major in Human Resource Management",
    "description": "CHED-accredited ETEEAP degree pathway for corporate HR practitioners, labor relations officers, and organizational development managers.",
    "totalUnits": 120
  },
  {
    "id": "prog_mm",
    "code": "BSBA-MM",
    "title": "Bachelor of Science in Business Administration major in Marketing Management",
    "description": "Accelerated degree completion program for brand managers, digital marketing directors, sales executives, and corporate strategists.",
    "totalUnits": 120
  },
  {
    "id": "prog_pe",
    "code": "BSPE",
    "title": "Bachelor of Science in Physical Education",
    "description": "Accelerated degree pathway for certified athletic coaches, sports organizers, fitness directors, and physical education specialists.",
    "totalUnits": 120
  }
];

export const INITIAL_COURSES: Course[] = [
  {
    "id": "crs_hrm_1",
    "programId": "prog_hrm",
    "code": "GE 101",
    "title": "Understanding the Self",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_2",
    "programId": "prog_hrm",
    "code": "GE 102",
    "title": "Readings in Philippine History",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_3",
    "programId": "prog_hrm",
    "code": "GE 103",
    "title": "The Contemporary World",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_4",
    "programId": "prog_hrm",
    "code": "GE 104",
    "title": "Mathematics in the Modern World",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_5",
    "programId": "prog_hrm",
    "code": "GE 105",
    "title": "Purposive Communication",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_6",
    "programId": "prog_hrm",
    "code": "GE 106",
    "title": "Art Appreciation",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_7",
    "programId": "prog_hrm",
    "code": "GE 107",
    "title": "Science, Technology and Society",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_8",
    "programId": "prog_hrm",
    "code": "GE 108",
    "title": "Ethics & Professional Accountability",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_9",
    "programId": "prog_hrm",
    "code": "GE 109",
    "title": "The Life and Works of Jose Rizal",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_10",
    "programId": "prog_hrm",
    "code": "GE 110",
    "title": "Philippine Indigenous Communities & Peace Studies",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_11",
    "programId": "prog_hrm",
    "code": "GE 111",
    "title": "Environmental Science & Island Sustainability",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_12",
    "programId": "prog_hrm",
    "code": "GE 112",
    "title": "Gender, Diversity and Society",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_13",
    "programId": "prog_hrm",
    "code": "MGT 101",
    "title": "Principles of Management and Corporate Governance",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_14",
    "programId": "prog_hrm",
    "code": "MKT 101",
    "title": "Principles of Marketing and Brand Value",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_15",
    "programId": "prog_hrm",
    "code": "ACC 101",
    "title": "Financial Accounting & Reporting for Business",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_16",
    "programId": "prog_hrm",
    "code": "ACC 102",
    "title": "Cost Accounting & Control Systems",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_15"
  },
  {
    "id": "crs_hrm_17",
    "programId": "prog_hrm",
    "code": "ECO 101",
    "title": "Managerial Economics & Applied Microeconomics",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_18",
    "programId": "prog_hrm",
    "code": "FIN 101",
    "title": "Financial Management & Capital Markets",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_15"
  },
  {
    "id": "crs_hrm_19",
    "programId": "prog_hrm",
    "code": "LAW 101",
    "title": "Law on Business Obligations and Contracts",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_20",
    "programId": "prog_hrm",
    "code": "TAX 101",
    "title": "Philippine Income Taxation & Corporate Compliance",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_15"
  },
  {
    "id": "crs_hrm_21",
    "programId": "prog_hrm",
    "code": "HRM 101",
    "title": "Fundamentals of Human Resource Management",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_22",
    "programId": "prog_hrm",
    "code": "HRM 211",
    "title": "Total Rewards, Compensation & Benefits Administration",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_21"
  },
  {
    "id": "crs_hrm_23",
    "programId": "prog_hrm",
    "code": "HRM 311",
    "title": "Human Behavior in Organizations",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_22"
  },
  {
    "id": "crs_hrm_24",
    "programId": "prog_hrm",
    "code": "HRM 322",
    "title": "Labor Laws, Collective Bargaining & Industrial Relations",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_21"
  },
  {
    "id": "crs_hrm_25",
    "programId": "prog_hrm",
    "code": "FIN 201",
    "title": "Managerial Financial Accounting for HR Executives",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_13"
  },
  {
    "id": "crs_hrm_26",
    "programId": "prog_hrm",
    "code": "HRM 415",
    "title": "Strategic Talent Acquisition & Human Capital Development",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_23"
  },
  {
    "id": "crs_hrm_27",
    "programId": "prog_hrm",
    "code": "HRM 315",
    "title": "Training, Leadership & Organizational Development",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_23"
  },
  {
    "id": "crs_hrm_28",
    "programId": "prog_hrm",
    "code": "HRM 320",
    "title": "HR Information Systems, Digital HR & Analytics",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_21"
  },
  {
    "id": "crs_hrm_29",
    "programId": "prog_hrm",
    "code": "HRM 325",
    "title": "Occupational Safety, Health & Employee Wellness",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_21"
  },
  {
    "id": "crs_hrm_30",
    "programId": "prog_hrm",
    "code": "HRM 330",
    "title": "International & Cross-Cultural Human Resource Management",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_23"
  },
  {
    "id": "crs_hrm_31",
    "programId": "prog_hrm",
    "code": "HRM 335",
    "title": "Performance Management & Succession Planning",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_22"
  },
  {
    "id": "crs_hrm_32",
    "programId": "prog_hrm",
    "code": "HRM 340",
    "title": "Diversity, Inclusion & Workplace Equity",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_23"
  },
  {
    "id": "crs_hrm_33",
    "programId": "prog_hrm",
    "code": "BUS 301",
    "title": "Business Research Methods & Quantitative Analysis",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_34",
    "programId": "prog_hrm",
    "code": "BUS 305",
    "title": "Operations & Supply Chain Management",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_13"
  },
  {
    "id": "crs_hrm_35",
    "programId": "prog_hrm",
    "code": "BUS 310",
    "title": "Strategic Management & Business Policy Formulation",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_13"
  },
  {
    "id": "crs_hrm_36",
    "programId": "prog_hrm",
    "code": "BUS 315",
    "title": "Corporate Social Responsibility & Sustainable Governance",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_hrm_37",
    "programId": "prog_hrm",
    "code": "BUS 325",
    "title": "Entrepreneurship & New Business Incubation",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_13"
  },
  {
    "id": "crs_hrm_38",
    "programId": "prog_hrm",
    "code": "BUS 400",
    "title": "Capstone Project & Strategic Business Integration",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_23"
  },
  {
    "id": "crs_hrm_39",
    "programId": "prog_hrm",
    "code": "BUS 410",
    "title": "ETEEAP Practicum & Experiential Portfolio Defense",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_38"
  },
  {
    "id": "crs_hrm_40",
    "programId": "prog_hrm",
    "code": "BUS 420",
    "title": "Executive Seminar in Contemporary HR Innovations",
    "units": 3,
    "prerequisiteCourseId": "crs_hrm_26"
  },
  {
    "id": "crs_mm_1",
    "programId": "prog_mm",
    "code": "GE 101",
    "title": "Understanding the Self",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_2",
    "programId": "prog_mm",
    "code": "GE 102",
    "title": "Readings in Philippine History",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_3",
    "programId": "prog_mm",
    "code": "GE 103",
    "title": "The Contemporary World",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_4",
    "programId": "prog_mm",
    "code": "GE 104",
    "title": "Mathematics in the Modern World",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_5",
    "programId": "prog_mm",
    "code": "GE 105",
    "title": "Purposive Communication",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_6",
    "programId": "prog_mm",
    "code": "GE 106",
    "title": "Art Appreciation",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_7",
    "programId": "prog_mm",
    "code": "GE 107",
    "title": "Science, Technology and Society",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_8",
    "programId": "prog_mm",
    "code": "GE 108",
    "title": "Ethics & Professional Accountability",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_9",
    "programId": "prog_mm",
    "code": "GE 109",
    "title": "The Life and Works of Jose Rizal",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_10",
    "programId": "prog_mm",
    "code": "GE 110",
    "title": "Philippine Indigenous Communities & Peace Studies",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_11",
    "programId": "prog_mm",
    "code": "GE 111",
    "title": "Environmental Science & Island Sustainability",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_12",
    "programId": "prog_mm",
    "code": "GE 112",
    "title": "Gender, Diversity and Society",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_13",
    "programId": "prog_mm",
    "code": "MGT 101",
    "title": "Principles of Management and Corporate Governance",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_14",
    "programId": "prog_mm",
    "code": "MKT 101",
    "title": "Principles of Marketing and Brand Value",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_15",
    "programId": "prog_mm",
    "code": "ACC 101",
    "title": "Financial Accounting & Reporting for Business",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_16",
    "programId": "prog_mm",
    "code": "ACC 102",
    "title": "Cost Accounting & Control Systems",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_15"
  },
  {
    "id": "crs_mm_17",
    "programId": "prog_mm",
    "code": "ECO 101",
    "title": "Managerial Economics & Applied Microeconomics",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_18",
    "programId": "prog_mm",
    "code": "FIN 101",
    "title": "Financial Management & Capital Markets",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_15"
  },
  {
    "id": "crs_mm_19",
    "programId": "prog_mm",
    "code": "LAW 101",
    "title": "Law on Business Obligations and Contracts",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_20",
    "programId": "prog_mm",
    "code": "TAX 101",
    "title": "Philippine Income Taxation & Corporate Compliance",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_15"
  },
  {
    "id": "crs_mm_21",
    "programId": "prog_mm",
    "code": "MKT 201",
    "title": "Consumer Psychology and Market Research",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_14"
  },
  {
    "id": "crs_mm_22",
    "programId": "prog_mm",
    "code": "MKT 305",
    "title": "Digital Growth Strategies & Omnichannel Marketing",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_21"
  },
  {
    "id": "crs_mm_23",
    "programId": "prog_mm",
    "code": "MKT 310",
    "title": "Professional Salesmanship & Key Account Management",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_14"
  },
  {
    "id": "crs_mm_24",
    "programId": "prog_mm",
    "code": "MKT 315",
    "title": "Strategic Brand Management & Brand Equity Architecture",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_21"
  },
  {
    "id": "crs_mm_25",
    "programId": "prog_mm",
    "code": "MKT 320",
    "title": "Integrated Marketing Communications & Public Relations",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_14"
  },
  {
    "id": "crs_mm_26",
    "programId": "prog_mm",
    "code": "MKT 325",
    "title": "Retail Management, Merchandising & Category Planning",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_14"
  },
  {
    "id": "crs_mm_27",
    "programId": "prog_mm",
    "code": "MKT 330",
    "title": "Services Marketing & Customer Experience Design",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_21"
  },
  {
    "id": "crs_mm_28",
    "programId": "prog_mm",
    "code": "MKT 335",
    "title": "Pricing Strategy, Revenue Management & Market Analytics",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_21"
  },
  {
    "id": "crs_mm_29",
    "programId": "prog_mm",
    "code": "MKT 340",
    "title": "Global Marketing & International Trade Expansion",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_21"
  },
  {
    "id": "crs_mm_30",
    "programId": "prog_mm",
    "code": "MKT 345",
    "title": "E-Commerce Architecture & Social Commerce Growth",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_22"
  },
  {
    "id": "crs_mm_31",
    "programId": "prog_mm",
    "code": "MKT 350",
    "title": "Marketing Analytics, Big Data & Customer Insights",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_21"
  },
  {
    "id": "crs_mm_32",
    "programId": "prog_mm",
    "code": "MKT 355",
    "title": "Product Innovation, Design Thinking & Commercialization",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_14"
  },
  {
    "id": "crs_mm_33",
    "programId": "prog_mm",
    "code": "BUS 301",
    "title": "Business Research Methods & Quantitative Analysis",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_34",
    "programId": "prog_mm",
    "code": "BUS 305",
    "title": "Operations & Supply Chain Management",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_13"
  },
  {
    "id": "crs_mm_35",
    "programId": "prog_mm",
    "code": "BUS 310",
    "title": "Strategic Management & Business Policy Formulation",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_13"
  },
  {
    "id": "crs_mm_36",
    "programId": "prog_mm",
    "code": "BUS 315",
    "title": "Corporate Social Responsibility & Sustainable Governance",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_mm_37",
    "programId": "prog_mm",
    "code": "BUS 325",
    "title": "Entrepreneurship & New Business Incubation",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_13"
  },
  {
    "id": "crs_mm_38",
    "programId": "prog_mm",
    "code": "MKT 400",
    "title": "Marketing Strategy Capstone & Enterprise Business Plan",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_22"
  },
  {
    "id": "crs_mm_39",
    "programId": "prog_mm",
    "code": "MKT 410",
    "title": "ETEEAP Marketing Practicum & Brand Portfolio Defense",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_38"
  },
  {
    "id": "crs_mm_40",
    "programId": "prog_mm",
    "code": "MKT 420",
    "title": "Seminar in Artificial Intelligence & Modern Marketing Trends",
    "units": 3,
    "prerequisiteCourseId": "crs_mm_22"
  },
  {
    "id": "crs_pe_1",
    "programId": "prog_pe",
    "code": "GE 101",
    "title": "Understanding the Self",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_2",
    "programId": "prog_pe",
    "code": "GE 102",
    "title": "Readings in Philippine History",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_3",
    "programId": "prog_pe",
    "code": "GE 103",
    "title": "The Contemporary World",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_4",
    "programId": "prog_pe",
    "code": "GE 104",
    "title": "Mathematics in the Modern World",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_5",
    "programId": "prog_pe",
    "code": "GE 105",
    "title": "Purposive Communication",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_6",
    "programId": "prog_pe",
    "code": "GE 106",
    "title": "Art Appreciation",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_7",
    "programId": "prog_pe",
    "code": "GE 107",
    "title": "Science, Technology and Society",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_8",
    "programId": "prog_pe",
    "code": "GE 108",
    "title": "Ethics & Professional Accountability",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_9",
    "programId": "prog_pe",
    "code": "GE 109",
    "title": "The Life and Works of Jose Rizal",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_10",
    "programId": "prog_pe",
    "code": "GE 110",
    "title": "Philippine Indigenous Communities & Peace Studies",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_11",
    "programId": "prog_pe",
    "code": "GE 111",
    "title": "Environmental Science & Island Sustainability",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_12",
    "programId": "prog_pe",
    "code": "GE 112",
    "title": "Gender, Diversity and Society",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_13",
    "programId": "prog_pe",
    "code": "PE 101",
    "title": "Anatomy, Kinesiology & Human Movement Science",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_14",
    "programId": "prog_pe",
    "code": "PE 102",
    "title": "Exercise Physiology & Aerobic Energy Systems",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_13"
  },
  {
    "id": "crs_pe_15",
    "programId": "prog_pe",
    "code": "PE 103",
    "title": "Foundations of Physical Education & Sports Philosophy",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_16",
    "programId": "prog_pe",
    "code": "PE 104",
    "title": "Motor Learning, Motor Development & Biomechanics",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_13"
  },
  {
    "id": "crs_pe_17",
    "programId": "prog_pe",
    "code": "PE 105",
    "title": "Sports Nutrition, Hydration & Athletic Ergogenics",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_14"
  },
  {
    "id": "crs_pe_18",
    "programId": "prog_pe",
    "code": "PE 106",
    "title": "First Aid, Sports Injury Management & Rehabilitation",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_13"
  },
  {
    "id": "crs_pe_19",
    "programId": "prog_pe",
    "code": "PE 107",
    "title": "Sports Psychology & Mental Conditioning for Athletes",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_20",
    "programId": "prog_pe",
    "code": "PE 108",
    "title": "Adapted Physical Education & Inclusive Movement",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_15"
  },
  {
    "id": "crs_pe_21",
    "programId": "prog_pe",
    "code": "PE 202",
    "title": "Sports Organization, Administration & Ethics",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_13"
  },
  {
    "id": "crs_pe_22",
    "programId": "prog_pe",
    "code": "PE 205",
    "title": "Team Sports Coaching: Basketball, Volleyball & Futsal",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_16"
  },
  {
    "id": "crs_pe_23",
    "programId": "prog_pe",
    "code": "PE 210",
    "title": "Individual & Dual Sports: Racket Sports & Athletics",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_16"
  },
  {
    "id": "crs_pe_24",
    "programId": "prog_pe",
    "code": "PE 215",
    "title": "Philippine Traditional Games, Martial Arts & Arnis",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_15"
  },
  {
    "id": "crs_pe_25",
    "programId": "prog_pe",
    "code": "PE 220",
    "title": "Swimming, Aquatics & Water Safety Instruction",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_13"
  },
  {
    "id": "crs_pe_26",
    "programId": "prog_pe",
    "code": "PE 225",
    "title": "Strength, Resistance Training & Periodization Programming",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_14"
  },
  {
    "id": "crs_pe_27",
    "programId": "prog_pe",
    "code": "PE 230",
    "title": "Rhythmic Activities, Philippine Folk Dances & Aerobics",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_15"
  },
  {
    "id": "crs_pe_28",
    "programId": "prog_pe",
    "code": "PE 235",
    "title": "Sports Officiating, Refereeing & Tournament Rules",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_21"
  },
  {
    "id": "crs_pe_29",
    "programId": "prog_pe",
    "code": "PE 240",
    "title": "Outdoor Adventure, Trekking & Eco-Fitness Recreation",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_18"
  },
  {
    "id": "crs_pe_30",
    "programId": "prog_pe",
    "code": "PE 245",
    "title": "Fitness Assessment, Body Composition & Prescription",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_14"
  },
  {
    "id": "crs_pe_31",
    "programId": "prog_pe",
    "code": "PE 250",
    "title": "Youth Athletic Development & Grassroots Sports Camps",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_21"
  },
  {
    "id": "crs_pe_32",
    "programId": "prog_pe",
    "code": "PE 255",
    "title": "Sports Analytics, Video Breakdown & Performance Tracking",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_21"
  },
  {
    "id": "crs_pe_33",
    "programId": "prog_pe",
    "code": "PE 301",
    "title": "Research Methods in Human Movement & Physical Education",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_34",
    "programId": "prog_pe",
    "code": "PE 305",
    "title": "Sports Facility, Equipment & Event Management",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_21"
  },
  {
    "id": "crs_pe_35",
    "programId": "prog_pe",
    "code": "PE 310",
    "title": "Sports Marketing, Sponsorship & Media Relations",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_21"
  },
  {
    "id": "crs_pe_36",
    "programId": "prog_pe",
    "code": "PE 315",
    "title": "Health Promotion, Community Wellness & Public Health Fitness",
    "units": 3,
    "prerequisiteCourseId": null
  },
  {
    "id": "crs_pe_37",
    "programId": "prog_pe",
    "code": "PE 320",
    "title": "Legal Issues, Risk Management & Liability in Athletics",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_21"
  },
  {
    "id": "crs_pe_38",
    "programId": "prog_pe",
    "code": "PE 400",
    "title": "Capstone Research Project in Sports & Movement Education",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_33"
  },
  {
    "id": "crs_pe_39",
    "programId": "prog_pe",
    "code": "PE 410",
    "title": "ETEEAP Athletic Coaching Practicum & Portfolio Defense",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_38"
  },
  {
    "id": "crs_pe_40",
    "programId": "prog_pe",
    "code": "PE 420",
    "title": "Executive Seminar on Modern Sports Science Innovations",
    "units": 3,
    "prerequisiteCourseId": "crs_pe_38"
  }
];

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

export const INITIAL_SCHEDULES: Schedule[] = [
  {
    "id": "sch_1",
    "courseId": "crs_hrm_23",
    "blockId": "blk_1",
    "dayOfWeek": "Monday",
    "startTime": "18:00",
    "endTime": "21:00",
    "teacherId": "usr_teacher",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Ongoing)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/ntg4ndk5mje1"
  },
  {
    "id": "sch_2",
    "courseId": "crs_mm_22",
    "blockId": "blk_1",
    "dayOfWeek": "Monday",
    "startTime": "18:30",
    "endTime": "21:30",
    "teacherId": "usr_teacher_2",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Ongoing)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/mda2odc0mtq4"
  },
  {
    "id": "sch_3",
    "courseId": "crs_hrm_22",
    "blockId": "blk_1",
    "dayOfWeek": "Tuesday",
    "startTime": "18:00",
    "endTime": "21:00",
    "teacherId": "usr_teacher",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Ongoing)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/odc4mtu1mdq3"
  },
  {
    "id": "sch_4",
    "courseId": "crs_pe_13",
    "blockId": "blk_1",
    "dayOfWeek": "Tuesday",
    "startTime": "18:30",
    "endTime": "21:30",
    "teacherId": "usr_teacher_2",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Ongoing)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/mtk5ndcyodc3"
  },
  {
    "id": "sch_5",
    "courseId": "crs_hrm_24",
    "blockId": "blk_1",
    "dayOfWeek": "Wednesday",
    "startTime": "18:00",
    "endTime": "21:00",
    "teacherId": "usr_teacher",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Ongoing)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/mje0ndk3odk5"
  },
  {
    "id": "sch_6",
    "courseId": "crs_mm_24",
    "blockId": "blk_1",
    "dayOfWeek": "Wednesday",
    "startTime": "18:30",
    "endTime": "21:30",
    "teacherId": "usr_teacher_2",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Ongoing)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/mde4otuxmdy2"
  },
  {
    "id": "sch_7",
    "courseId": "crs_hrm_25",
    "blockId": "blk_1",
    "dayOfWeek": "Thursday",
    "startTime": "18:00",
    "endTime": "21:00",
    "teacherId": "usr_teacher_2",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Ongoing)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/nze1mty4odm1"
  },
  {
    "id": "sch_8",
    "courseId": "crs_pe_21",
    "blockId": "blk_1",
    "dayOfWeek": "Thursday",
    "startTime": "18:30",
    "endTime": "21:30",
    "teacherId": "usr_teacher",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Ongoing)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/ote0mzk3ndu2"
  },
  {
    "id": "sch_9",
    "courseId": "crs_mm_21",
    "blockId": "blk_1",
    "dayOfWeek": "Friday",
    "startTime": "18:00",
    "endTime": "21:00",
    "teacherId": "usr_teacher_2",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Ongoing)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/mzy1mzg4ndq3"
  },
  {
    "id": "sch_10",
    "courseId": "crs_hrm_26",
    "blockId": "blk_1",
    "dayOfWeek": "Friday",
    "startTime": "18:30",
    "endTime": "21:30",
    "teacherId": "usr_teacher",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Ongoing)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/ndc4otq2mtu1"
  },
  {
    "id": "sch_11",
    "courseId": "crs_hrm_13",
    "blockId": "blk_1",
    "dayOfWeek": "Saturday",
    "startTime": "08:30",
    "endTime": "11:30",
    "teacherId": "usr_teacher",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Executive Weekend)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/ntq2mzg0ote5"
  },
  {
    "id": "sch_12",
    "courseId": "crs_pe_18",
    "blockId": "blk_1",
    "dayOfWeek": "Saturday",
    "startTime": "13:00",
    "endTime": "16:00",
    "teacherId": "usr_teacher_2",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section A (Executive Weekend)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/mju5njq3mty2"
  },
  {
    "id": "sch_13",
    "courseId": "crs_hrm_34",
    "blockId": "blk_1",
    "dayOfWeek": "Sunday",
    "startTime": "09:00",
    "endTime": "12:00",
    "teacherId": "usr_teacher",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section B (Executive Sunday)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/mje2njy5mty3"
  },
  {
    "id": "sch_14",
    "courseId": "crs_mm_25",
    "blockId": "blk_1",
    "dayOfWeek": "Sunday",
    "startTime": "13:30",
    "endTime": "16:30",
    "teacherId": "usr_teacher_2",
    "maxCapacity": 35,
    "room": "Google Classroom",
    "section": "Section B (Executive Sunday)",
    "enrolledCount": 0,
    "googleClassroomUrl": "https://classroom.google.com/c/mzg4ntczntq1"
  },
  {
    "id": "sch_15",
    "courseId": "crs_hrm_38",
    "blockId": "blk_2",
    "dayOfWeek": "Saturday",
    "startTime": "19:00",
    "endTime": "21:00",
    "teacherId": "usr_teacher",
    "maxCapacity": 30,
    "room": "Google Classroom",
    "section": "Section A (Upcoming)",
    "enrolledCount": 0,
    "googleClassroomUrl": null
  },
  {
    "id": "sch_16_bidding",
    "courseId": "crs_mm_38",
    "blockId": "blk_2",
    "dayOfWeek": "Saturday",
    "startTime": "13:30",
    "endTime": "15:30",
    "teacherId": null,
    "maxCapacity": 30,
    "room": "Google Classroom",
    "section": "Section B (Faculty Bidding Open)",
    "enrolledCount": 0,
    "googleClassroomUrl": null
  },
  {
    "id": "sch_17",
    "courseId": "crs_pe_38",
    "blockId": "blk_2",
    "dayOfWeek": "Friday",
    "startTime": "19:00",
    "endTime": "21:00",
    "teacherId": "usr_teacher_2",
    "maxCapacity": 30,
    "room": "Google Classroom",
    "section": "Section A (Upcoming)",
    "enrolledCount": 0,
    "googleClassroomUrl": null
  }
];

export const INITIAL_APPLICATION_REQUIREMENTS: ApplicationRequirement[] = [];

export const INITIAL_SUBJECT_ASSESSMENTS: SubjectAssessment[] = [];

export const INITIAL_STUDENT_SCHEDULES: StudentSchedule[] = [];
