import fs from "fs";
import path from "path";

// 1. PROGRAMS (5 Official PalSU Curricula Effective SY 2018-2019, BOR Resolution No. 62, s. 2019)
const programs = [
  {
    id: "prog_be",
    code: "BSBA-BE",
    title: "Bachelor of Science in Business Administration (Major in Business Economics)",
    description:
      "Curriculum Program of Study Effective SY 2018-2019 (BOR Resolution No. 62, s. 2019) • Doc. Ref. No: PSU-CIM-CUR-007.1B",
    totalUnits: 146,
  },
  {
    id: "prog_fm",
    code: "BSBA-FM",
    title: "Bachelor of Science in Business Administration (Major in Financial Management)",
    description:
      "Curriculum Program of Study Effective SY 2018-2019 (BOR Resolution No. 62, s. 2019) • Doc. Ref. No: PSU-CIM-CUR-007.2B",
    totalUnits: 146,
  },
  {
    id: "prog_hrm",
    code: "BSBA-HRM",
    title: "Bachelor of Science in Business Administration (Major in Human Resource Management)",
    description:
      "Curriculum Program of Study Effective SY 2018-2019 (BOR Resolution No. 62, s. 2019) • Doc. Ref. No: PSU-CIM-CUR-007.3B",
    totalUnits: 146,
  },
  {
    id: "prog_mm",
    code: "BSBA-MM",
    title: "Bachelor of Science in Business Administration (Major in Marketing Management)",
    description:
      "Curriculum Program of Study Effective SY 2018-2019 (BOR Resolution No. 62, s. 2019) • Doc. Ref. No: PSU-CIM-CUR-007.4B",
    totalUnits: 155,
  },
  {
    id: "prog_pete",
    code: "BSPetE",
    title: "Bachelor of Science in Petroleum Engineering",
    description:
      "Curriculum Program of Study Effective SY 2018-2019 (BOR Resolution No. 62, s. 2019) • Doc. Ref. No: PSU-CIM-CUR-015B",
    totalUnits: 212,
  },
];

interface RawCourseDef {
  code: string;
  title: string;
  units: number;
  unitsDisplay?: string;
  yearLevel: string;
  semester: string;
  prereq: string | null;
  prerequisiteText?: string | null;
}

// ============================================================================
// 1. BSBA (Major in Business Economics) — Doc. Ref. No: PSU-CIM-CUR-007.1B (146 Units)
// ============================================================================
const bsbaBeCourses: RawCourseDef[] = [
  // FIRST YEAR - FIRST SEMESTER (20 Units)
  { code: "GE-Elect: EM", title: "The Entrepreneurial Mind", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-UTS", title: "Understanding the Self", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-CW", title: "The Contemporary World", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-PC", title: "Purposive Communication", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "BAC 1", title: "Basic Microeconomics", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "PATH Fit 1", title: "Movement Enhancement", units: 2, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "NSTP 1", title: "ROTC/CWTS 1", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },

  // FIRST YEAR - SECOND SEMESTER (23 Units)
  { code: "BE 2002", title: "Oral Communication in Business", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-ET", title: "Ethics", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-MMW", title: "Mathematics in the Modern World", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-AA", title: "Art Appreciation", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "BA 2001", title: "Accounting for Non-Accountants", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "P2401", title: "Basic Macroeconomics", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "PATH Fit 2", title: "Fitness Exercises", units: 2, yearLevel: "First Year", semester: "Second Semester", prereq: "PATH Fit 1", prerequisiteText: "PATH Fit 1" },
  { code: "NSTP 2", title: "ROTC/CWTS 2", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: "NSTP 1", prerequisiteText: "NSTP 1" },

  // SECOND YEAR - FIRST SEMESTER (23 Units)
  { code: "GE-PH", title: "Readings in Philippine History", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "GE-STS", title: "Science, Technology, and Society", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "GE-PS", title: "Palawan Studies", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "E2401", title: "Mathematical Economics (Calculus)", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "BAC 4", title: "Good Governance and Social Responsibility", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "P2402", title: "History of Economic Thoughts", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "P2401", prerequisiteText: "BAC 1 & P2401" },
  { code: "GE-Elect: ES", title: "Environmental Science", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "PATH Fit 3", title: "Dance and Sports", units: 2, yearLevel: "Second Year", semester: "First Semester", prereq: "PATH Fit 1", prerequisiteText: "PATH Fit 1" },

  // SECOND YEAR - SECOND SEMESTER (23 Units)
  { code: "GE-LWR", title: "Life and Works of Rizal", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "GE-PH", prerequisiteText: "GE-PH" },
  { code: "BE 2001", title: "Technical Writing in Business", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "GE-PC", prerequisiteText: "GE PC" },
  { code: "BAC 2", title: "Business Law (Obligations and Contracts)", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "BAC 3", title: "Taxation (Income Taxation)", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "BA 2001", prerequisiteText: "BA 2001" },
  { code: "P2403", title: "Advanced Microeconomics", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "P2401", prerequisiteText: "BAC 1, P2401" },
  { code: "P2404", title: "Advanced Macroeconomics", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "P2401", prerequisiteText: "BAC 1, P2401" },
  { code: "GE-Elect: PES", title: "People and the Earth's Ecosystem", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "PATH Fit 4", title: "Recreation", units: 2, yearLevel: "Second Year", semester: "Second Semester", prereq: "PATH Fit 1", prerequisiteText: "PATH Fit 1" },

  // THIRD YEAR - FIRST SEMESTER (18 Units)
  { code: "E2402", title: "Environmental Economics", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "P2404", prerequisiteText: "BAC 1, P2404" },
  { code: "BAC 5", title: "Human Resource Management", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: null },
  { code: "BAC 7", title: "Business Research 1/Thesis 1", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "E2401", prerequisiteText: "BAC 1&2, E2401" },
  { code: "P2405", title: "Managerial Economics", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "P2404", prerequisiteText: "P2403, P2404" },
  { code: "P2406", title: "Economics Statistics", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "P2401", prerequisiteText: "BAC 1, P2401" },
  { code: "P2407", title: "Project Development Management", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "P2401", prerequisiteText: "BAC 1, P2401" },

  // THIRD YEAR - SECOND SEMESTER (18 Units)
  { code: "BMEC 1", title: "Strategic Management", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: null },
  { code: "BMEC 2", title: "Operations Management", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: null },
  { code: "P2408", title: "Special Topics in Business Economics", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "P2401", prerequisiteText: "BAC 1, P2401" },
  { code: "BAC 6", title: "International Business and Trade", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "P2404", prerequisiteText: "P2403, P2404" },
  { code: "BAC 8", title: "Business Research 2/Thesis 2", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "BAC 7", prerequisiteText: "BAC 7" },
  { code: "GE-IER", title: "Intensive English Review", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: null },

  // FOURTH YEAR - FIRST SEMESTER (15 Units)
  { code: "P2409", title: "Monetary and Fiscal Policy", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "P2404", prerequisiteText: "P2403, P2404" },
  { code: "P2410", title: "International Economics", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "P2401", prerequisiteText: "BAC 1, P2401" },
  { code: "E2403", title: "Current Economic Issues", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "P2401", prerequisiteText: "BAC 1, P2401" },
  { code: "E2404", title: "Labor Economics", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "P2404", prerequisiteText: "P2403, P2404" },
  { code: "E2405", title: "Economic Development", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "P2401", prerequisiteText: "BAC 1, P2401" },

  // FOURTH YEAR - SECOND SEMESTER (6 Units)
  { code: "Practicum", title: "Internship", units: 6, yearLevel: "Fourth Year", semester: "Second Semester", prereq: "BAC 8", prerequisiteText: "All courses from 1st to 4th year" },
];

// ============================================================================
// 2. BSBA (Major in Financial Management) — Doc. Ref. No: PSU-CIM-CUR-007.2B (146 Units)
// ============================================================================
const bsbaFmCourses: RawCourseDef[] = [
  // FIRST YEAR - FIRST SEMESTER (23 Units)
  { code: "GE-UTS", title: "Understanding the Self", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-CW", title: "The Contemporary World", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-PC", title: "Purposive Communication", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "BAC 1", title: "Basic Microeconomics", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "BA 2001", title: "Accounting for Non-Accountants", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-PH", title: "Readings in Philippine History", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "NSTP 1", title: "ROTC/CWTS 1", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "PATH Fit 1", title: "Movement Enhancement", units: 2, yearLevel: "First Year", semester: "First Semester", prereq: null },

  // FIRST YEAR - SECOND SEMESTER (26 Units)
  { code: "BE 2002", title: "Oral Communication in Business", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-ES", title: "Ethics", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-MMW", title: "Mathematics in the Modern World", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "Fin 2001", title: "Business Finance", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-AA", title: "Art Appreciation", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "BAC 5", title: "Human Resource Management", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-LWR", title: "Life and Works of Rizal", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: "GE-PH", prerequisiteText: "GE-PH" },
  { code: "NSTP 2", title: "ROTC/CWTS 2", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: "NSTP 1", prerequisiteText: "NSTP 1" },
  { code: "PATH Fit 2", title: "Fitness Exercises", units: 2, yearLevel: "First Year", semester: "Second Semester", prereq: "PATH Fit 1", prerequisiteText: "PATH Fit 1" },

  // SECOND YEAR - FIRST SEMESTER (23 Units)
  { code: "GE-Elect: ES", title: "Environmental Science", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "P2301", title: "Financial Management", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "Fin 2001", prerequisiteText: "Fin 2001 & BA 2001" },
  { code: "P2303", title: "Financial Analysis and Reporting", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "Fin 2001", prerequisiteText: "Fin 2001 & BA 2001" },
  { code: "GE-PS", title: "Palawan Studies", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "BAC 4", title: "Good Governance and Social Responsibility", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "E2301", title: "Cooperative Management", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "E2302", title: "Behavioral Finance", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "PATH Fit 3", title: "Dance and Sports", units: 2, yearLevel: "Second Year", semester: "First Semester", prereq: "PATH Fit 1", prerequisiteText: "PATH Fit 1" },

  // SECOND YEAR - SECOND SEMESTER (23 Units)
  { code: "GE-Elect: EM", title: "The Entrepreneurial Mind", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "BMEC 1", title: "Operations Management", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "BAC 6", title: "International Business and Trade", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "P2302", title: "Banking and Financial Institutions", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "Fin 2001", prerequisiteText: "Fin 2001 & BA 2001" },
  { code: "P2304", title: "Monetary Policy and Central Banking", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "Fin 2001", prerequisiteText: "Fin 2001 & BA 2001" },
  { code: "BE 2001", title: "Technical Writing in Business", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "GE-PC", prerequisiteText: "GE PC" },
  { code: "GE-Elect: PES", title: "People and the Earth's Ecosystems", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "PATH Fit 4", title: "Recreation", units: 2, yearLevel: "Second Year", semester: "Second Semester", prereq: "PATH Fit 1", prerequisiteText: "PATH Fit 1" },

  // THIRD YEAR - FIRST SEMESTER (18 Units)
  { code: "P2305", title: "Investment and Portfolio Management", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "Fin 2001", prerequisiteText: "Fin 2001 & BA 2001" },
  { code: "P2306", title: "Credit and Collection", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "Fin 2001", prerequisiteText: "Fin 2001 & BA 2001" },
  { code: "BAC 7", title: "Business Research 1", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: null },
  { code: "GE-IER", title: "Intensive English Review", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: null },
  { code: "BAC 2", title: "Business Law", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: null },
  { code: "GE-STS", title: "Science, Technology, and Society", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: null },

  // THIRD YEAR - SECOND SEMESTER (18 Units)
  { code: "BAC 8", title: "Business Research 2/ Thesis", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "BAC 7", prerequisiteText: "BAC 7" },
  { code: "E2303", title: "Risk Management", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: null },
  { code: "E2304", title: "Security Analysis", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: null },
  { code: "P2307", title: "Capital Market", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "Fin 2001", prerequisiteText: "Fin 2001 & BA 2001" },
  { code: "Fin 2002", title: "IT in Finance", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: null },
  { code: "BAC 3", title: "Taxation (Income Taxation)", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: null },

  // FOURTH YEAR - FIRST SEMESTER (9 Units)
  { code: "P2308", title: "Special Topics in Financial Management", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "Fin 2001", prerequisiteText: "Fin 2001 & BA 2001" },
  { code: "BMEC 2", title: "Strategic Financial Management", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: null },
  { code: "E2305", title: "Global Finance with Electronic Banking", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: null },

  // FOURTH YEAR - SECOND SEMESTER (6 Units)
  { code: "Practicum", title: "Internship", units: 6, yearLevel: "Fourth Year", semester: "Second Semester", prereq: "BAC 8", prerequisiteText: "All courses from 1st to 4th year" },
];

// ============================================================================
// 3. BSBA (Major in Human Resource Management) — Doc. Ref. No: PSU-CIM-CUR-007.3B (146 Units)
// ============================================================================
const bsbaHrmCourses: RawCourseDef[] = [
  // FIRST YEAR - FIRST SEMESTER (23 Units)
  { code: "GE-ET", title: "Ethics", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-MMW", title: "Mathematics in the Modern World", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "E2103", title: "Personal Finance", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-AA", title: "Art Appreciation", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "BA 2001", title: "Accounting for Non-Accountants", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "E2101", title: "Management", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "PATH-Fit 1", title: "Movement Enhancement", units: 2, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "NSTP 1", title: "ROTC/CWTS 1", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },

  // FIRST YEAR - SECOND SEMESTER (23 Units)
  { code: "BE 2002", title: "Oral Communication in Business", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "BAC 1", title: "Basic Microeconomics", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "E2104", title: "Essentials of Marketing", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-PC", title: "Purposive Communication", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-UTS", title: "Understanding the Self", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "HBO", title: "Human Behavior in Organizations", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: "E2101", prerequisiteText: "E2101" },
  { code: "PATH-Fit 2", title: "Fitness Exercises", units: 2, yearLevel: "First Year", semester: "Second Semester", prereq: "PATH-Fit 1", prerequisiteText: "PATH-Fit 1" },
  { code: "NSTP 2", title: "ROTC/CWTS 2", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: "NSTP 1", prerequisiteText: "NSTP 1" },

  // SECOND YEAR - FIRST SEMESTER (23 Units)
  { code: "BAC 5", title: "Human Resource Management", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "HBO", prerequisiteText: "E2101 & HBO" },
  { code: "BE 2001", title: "Technical Writing in Business", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "GE-PC", prerequisiteText: "GE PC" },
  { code: "BAC 3", title: "Taxation", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "BA 2001", prerequisiteText: "BA 2001" },
  { code: "GE-Elect: ES", title: "Environmental Science", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "BMEC 1", title: "Operations Management", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "E2101", prerequisiteText: "E2101" },
  { code: "GE-PH", title: "Readings in Philippine History", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "GE-Elect: EM", title: "Entrepreneurial Mind", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "PATH-Fit 3", title: "Dance and Sports", units: 2, yearLevel: "Second Year", semester: "First Semester", prereq: "PATH-Fit 1", prerequisiteText: "PATH-Fit 1" },

  // SECOND YEAR - SECOND SEMESTER (20 Units)
  { code: "GE-STS", title: "Science, Technology, and Society", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "P2101", title: "Recruitment and Selection", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "BAC 5", prerequisiteText: "BAC 5" },
  { code: "GE-CW", title: "The Contemporary World", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "E2102", title: "Managerial Accounting", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "GE-Elect: PES", title: "People and the Earth's Ecosystem", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "BAC 4", title: "Good Governance and Social Responsibility", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "E2101", prerequisiteText: "E2101" },
  { code: "PATH-Fit 4", title: "Recreation", units: 2, yearLevel: "Second Year", semester: "Second Semester", prereq: "PATH-Fit 1", prerequisiteText: "PATH-Fit 1" },

  // THIRD YEAR - FIRST SEMESTER (18 Units)
  { code: "P2102", title: "Training and Development", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "P2101", prerequisiteText: "P2101" },
  { code: "P2103", title: "Compensation Administration", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "P2101", prerequisiteText: "P2101" },
  { code: "BAC 7", title: "Business Research 1/Thesis 1", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "E2101", prerequisiteText: "E2101" },
  { code: "BMEC 2", title: "Strategic Management", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "E2101", prerequisiteText: "E2101" },
  { code: "BAC 2", title: "Business Law", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: null },
  { code: "IT-HRM", title: "Information Technology for HRM", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: null },

  // THIRD YEAR - SECOND SEMESTER (18 Units)
  { code: "BAC 8", title: "Business Research 1/Thesis 2", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "BAC 7", prerequisiteText: "BAC 7" },
  { code: "GE-PS", title: "Palawan Studies", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: null },
  { code: "TQM", title: "Total Quality Management", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "E2101", prerequisiteText: "E2101" },
  { code: "P2104", title: "Organizational Development", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "BAC 5", prerequisiteText: "E2101 & BAC 5" },
  { code: "GE-LWR", title: "Life and Works of Rizal", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "GE-PH", prerequisiteText: "GE-PH" },
  { code: "P2105", title: "Administrative and Office Management", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "P2101", prerequisiteText: "P2101" },

  // FOURTH YEAR - FIRST SEMESTER (15 Units)
  { code: "GE-IER", title: "Intensive English Review", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: null, prerequisiteText: "4th Year Standing" },
  { code: "P2106", title: "Labor Law and Legislations", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "BAC 2", prerequisiteText: "BAC 2" },
  { code: "P2107", title: "Special Topics in Human Resource Management", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "P2105", prerequisiteText: "BAC 5 & P2101, P2105" },
  { code: "P2108", title: "Labor Relations and Negotiations", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "BAC 5", prerequisiteText: "BAC 5" },
  { code: "BAC 6", title: "International Business and Trade", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "E2101", prerequisiteText: "E2101" },

  // FOURTH YEAR - SECOND SEMESTER (6 Units)
  { code: "Practicum", title: "Internship", units: 6, yearLevel: "Fourth Year", semester: "Second Semester", prereq: "BAC 8", prerequisiteText: "All courses from 1st to 4th year" },
];

// ============================================================================
// 4. BSBA (Major in Marketing Management) — Doc. Ref. No: PSU-CIM-CUR-007.4B (155 Units)
// ============================================================================
const bsbaMmCourses: RawCourseDef[] = [
  // FIRST YEAR - FIRST SEMESTER (23 Units)
  { code: "GE-Elect: ES", title: "Environmental Science", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-MMW", title: "Mathematics in the Modern World", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "MKTG 2001", title: "Essentials of Marketing", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "BAC 1", title: "Basic Microeconomics", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "BA 2001", title: "Accounting for Non-Accountants", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-PH", title: "Readings in Philippine History", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "PATH-Fit 1", title: "Movement Enhancement", units: 2, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "NSTP 1", title: "ROTC/CWTS 1", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },

  // FIRST YEAR - SECOND SEMESTER (26 Units)
  { code: "BE 2002", title: "Oral Communication in Business", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-UTS", title: "Understanding the Self", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-CW", title: "The Contemporary World", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "E2201", title: "Industrial, Agricultural and Cooperative Marketing", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "P2201", title: "Consumer Behavior and Customer Relations Management", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: "MKTG 2001", prerequisiteText: "Mktg 2001" },
  { code: "BA 2002", title: "Cost and Management Accounting", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: "BA 2001", prerequisiteText: "BA 2001" },
  { code: "GE-PS", title: "Palawan Studies", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "PATH-Fit 2", title: "Fitness Exercises", units: 2, yearLevel: "First Year", semester: "Second Semester", prereq: "PATH-Fit 1", prerequisiteText: "PATH-Fit 1" },
  { code: "NSTP 2", title: "ROTC/CWTS 2", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: "NSTP 1", prerequisiteText: "NSTP 1" },

  // SECOND YEAR - FIRST SEMESTER (26 Units)
  { code: "GE-Elect: EM", title: "Entrepreneurial Mind", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "BMEC 1", title: "Operations Management", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "BE 2001", title: "Technical Writing in Business", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "GE-PC", prerequisiteText: "GE PC" },
  { code: "P2202", title: "Sales Management and Professional Salesmanship", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "P2201", prerequisiteText: "P2201 & Mktg 2001" },
  { code: "E2202", title: "Environmental Marketing", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "GE-AA", title: "Art Appreciation", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "GE-ET", title: "Ethics", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "BAC 5", title: "Human Resource Management", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "PATH-Fit 3", title: "Dance and Sports", units: 2, yearLevel: "Second Year", semester: "First Semester", prereq: "PATH-Fit 1", prerequisiteText: "PATH-Fit 1" },

  // SECOND YEAR - SECOND SEMESTER (23 Units)
  { code: "GE-Elect: PES", title: "People and the Earth's Ecosystem", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "GE-LWR", title: "Life and Works of Rizal", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "GE-PH", prerequisiteText: "GE-PH" },
  { code: "BAC 4", title: "Good Governance and Social Responsibility", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "P2203", title: "Product Management", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "P2201", prerequisiteText: "P2201 & Mktg 2001" },
  { code: "GE-PC", title: "Purposive Communication", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "GE-STS", title: "Science, Technology, and Society", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "BAC 7", title: "Business Research 1", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "PATH-Fit 4", title: "Recreation", units: 2, yearLevel: "Second Year", semester: "Second Semester", prereq: "PATH-Fit 1", prerequisiteText: "PATH-Fit 1" },

  // THIRD YEAR - FIRST SEMESTER (18 Units)
  { code: "E2203", title: "Service Management", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: null },
  { code: "BAC 8", title: "Business Research 2/Thesis", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "BAC 7", prerequisiteText: "BAC 7 & P2201" },
  { code: "P2204", title: "Retail Management", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "P2201", prerequisiteText: "P2201 & Mktg 2001" },
  { code: "TQM", title: "Total Quality Management", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "BAC 5", prerequisiteText: "BAC 5" },
  { code: "BAC 3", title: "Taxation", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: null },
  { code: "P2205", title: "Distribution Marketing with Franchising & Networking", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "P2201", prerequisiteText: "P2201 & Mktg 2001" },

  // THIRD YEAR - SECOND SEMESTER (18 Units)
  { code: "P2206", title: "Purchasing and Pricing Strategy", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "BA 2002", prerequisiteText: "P2201 & Mktg 2001, BA 2002" },
  { code: "BAC 6", title: "International Business and Trade", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: null },
  { code: "BAC 2", title: "Business Law", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "BA 2002", prerequisiteText: "BA 2002" },
  { code: "P2207", title: "Marketing Management", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "P2201", prerequisiteText: "P2201 & Mktg 2001" },
  { code: "P2209", title: "Digital Marketing", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "P2201", prerequisiteText: "P2201 & Mktg 2001" },
  { code: "P2208", title: "Marketing Research", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "BAC 8", prerequisiteText: "P2201, Mktg 2001, BAC 7, BAC 8" },

  // FOURTH YEAR - FIRST SEMESTER (15 Units)
  { code: "BMEC 2", title: "Strategic Management", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: null },
  { code: "E2205", title: "Global Marketing", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "BAC 6", prerequisiteText: "BAC 6" },
  { code: "P2210", title: "Advertising and Integrated Marketing Communications", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "P2201", prerequisiteText: "P2201 & Mktg 2001" },
  { code: "E2204", title: "E-Commerce", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: null },
  { code: "GE-IER", title: "Intensive English Review", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: null },

  // FOURTH YEAR - SECOND SEMESTER (6 Units)
  { code: "Practicum", title: "Internship", units: 6, yearLevel: "Fourth Year", semester: "Second Semester", prereq: "BAC 8", prerequisiteText: "All courses from 1st to 4th year" },
];

// ============================================================================
// 5. BS Petroleum Engineering — Doc. Ref. No: PSU-CIM-CUR-015B (212 Units)
// ============================================================================
const bsPeteCourses: RawCourseDef[] = [
  // FIRST YEAR - FIRST SEMESTER (25 Units)
  { code: "GE-MMW", title: "Mathematics in the Modern World", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-Et", title: "Ethics", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "GE-AA", title: "Art Appreciation", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "PetE 11PO", title: "Petroleum Engineering Orientation", units: 2, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "Math 11/L", title: "Engineering Calculus 1", units: 4, unitsDisplay: "3/1", yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "Chem 11/L", title: "Chemistry for Engineers", units: 4, unitsDisplay: "3/1", yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "ED 1/L", title: "Engineering Drawing and Plans", units: 1, unitsDisplay: "0/1", yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "PATH Fit 1", title: "Movement Enhancement", units: 2, yearLevel: "First Year", semester: "First Semester", prereq: null },
  { code: "NSTP 1", title: "CWTS 1/ROTC 1", units: 3, yearLevel: "First Year", semester: "First Semester", prereq: null },

  // FIRST YEAR - SECOND SEMESTER (25 Units)
  { code: "GE-UTS", title: "Understanding the Self", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "GE-STS", title: "Science, Technology and Society", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: null },
  { code: "Chem 12/L", title: "Organic Chemistry", units: 5, unitsDisplay: "4/1", yearLevel: "First Year", semester: "Second Semester", prereq: "Chem 11/L", prerequisiteText: "Chem 11/L" },
  { code: "Math 12/L", title: "Engineering Calculus 2", units: 4, unitsDisplay: "3/1", yearLevel: "First Year", semester: "Second Semester", prereq: "Math 11/L", prerequisiteText: "Math 11/L" },
  { code: "Phy 11/L", title: "Physics for Engineers (Calculus Based)", units: 4, unitsDisplay: "3/1", yearLevel: "First Year", semester: "Second Semester", prereq: "Math 11/L", prerequisiteText: "Math 11/L, C - Math 12/L" },
  { code: "ED 2/L", title: "Computer Aided Drafting", units: 1, unitsDisplay: "0/1", yearLevel: "First Year", semester: "Second Semester", prereq: "ED 1/L", prerequisiteText: "ED 1/L" },
  { code: "PATH Fit 2", title: "Fitness Exercises", units: 2, yearLevel: "First Year", semester: "Second Semester", prereq: "PATH Fit 1", prerequisiteText: "PATH Fit 1" },
  { code: "NSTP 2", title: "CWTS/ROTC 2", units: 3, yearLevel: "First Year", semester: "Second Semester", prereq: "NSTP 1", prerequisiteText: "NSTP 1" },

  // FIRST YEAR - SUMMER (9 Units)
  { code: "BES 1", title: "Statics of Rigid Bodies", units: 3, yearLevel: "First Year", semester: "Summer", prereq: "Phy 11/L", prerequisiteText: "Math 12/L, Phy 11/L" },
  { code: "Math 22", title: "Engineering Data Analysis", units: 3, yearLevel: "First Year", semester: "Summer", prereq: "Math 11/L", prerequisiteText: "Math 11/L" },
  { code: "GE-CW", title: "The Contemporary World", units: 3, yearLevel: "First Year", semester: "Summer", prereq: null },

  // SECOND YEAR - FIRST SEMESTER (24 Units)
  { code: "GE-PH", title: "Readings in Philippine History", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: null },
  { code: "Math 21", title: "Differential Equations", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "Math 12/L", prerequisiteText: "Math 12/L" },
  { code: "Chem 21/L", title: "Analytical Chemistry", units: 5, unitsDisplay: "4/1", yearLevel: "Second Year", semester: "First Semester", prereq: "Chem 11/L", prerequisiteText: "Chem 11/L" },
  { code: "GS 21/L", title: "Physical and Structural Geology", units: 5, unitsDisplay: "4/1", yearLevel: "Second Year", semester: "First Semester", prereq: "PetE 11PO", prerequisiteText: "PetE 11PO" },
  { code: "ME 21", title: "Thermodynamics 1", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "Phy 11/L", prerequisiteText: "Phy 11/L" },
  { code: "BES 2", title: "Dynamics of Rigid Bodies", units: 3, yearLevel: "Second Year", semester: "First Semester", prereq: "BES 1", prerequisiteText: "BES 1" },
  { code: "PATH Fit 3", title: "Dance and Sports (Basic Swimming)", units: 2, yearLevel: "Second Year", semester: "First Semester", prereq: "PATH Fit 1", prerequisiteText: "PATH Fit 1" },

  // SECOND YEAR - SECOND SEMESTER (23 Units)
  { code: "GE-Elect: EM", title: "The Entrepreneurial Mind", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "Math 23 PetE", title: "Advanced Mathematics for PetE", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "Math 21", prerequisiteText: "Math 21" },
  { code: "PetE 22 DS1", title: "Petroleum Process Fundamentals I", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "Chem 21/L", prerequisiteText: "Chem 21/L" },
  { code: "GS 22/L", title: "Petroleum Geology", units: 3, unitsDisplay: "2/1", yearLevel: "Second Year", semester: "Second Semester", prereq: "GS 21/L", prerequisiteText: "GS 21/L" },
  { code: "BES 3", title: "Mechanics of Deformable Bodies", units: 3, yearLevel: "Second Year", semester: "Second Semester", prereq: "BES 1", prerequisiteText: "BES 1" },
  { code: "BES 4/L", title: "Fluid Mechanics", units: 4, unitsDisplay: "3/1", yearLevel: "Second Year", semester: "Second Semester", prereq: "ME 21", prerequisiteText: "ME 21" },
  { code: "ICT 1/L", title: "Computer Fundamentals and Programming", units: 2, unitsDisplay: "0/2", yearLevel: "Second Year", semester: "Second Semester", prereq: null },
  { code: "PATH Fit 4", title: "Recreation (Advanced Swimming)", units: 2, yearLevel: "Second Year", semester: "Second Semester", prereq: "PATH Fit 1", prerequisiteText: "PATH Fit 1" },

  // SECOND YEAR - SUMMER (9 Units)
  { code: "PetE 23MS", title: "Materials Science and Engineering for PetE", units: 3, unitsDisplay: "2/1", yearLevel: "Second Year", semester: "Summer", prereq: "BES 3", prerequisiteText: "BES 3, Chem 11/L" },
  { code: "PetE 23PF", title: "Reservoir Engineering", units: 3, yearLevel: "Second Year", semester: "Summer", prereq: null },
  { code: "GE-PS", title: "Palawan Studies", units: 3, yearLevel: "Second Year", semester: "Summer", prereq: null },

  // THIRD YEAR - FIRST SEMESTER (24 Units)
  { code: "GE-Elect: ES", title: "Environmental Science", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: null },
  { code: "BES 5", title: "Engineering Economics", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: null },
  { code: "BES 7", title: "Technopreneurship 101", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "GE-Elect: EM", prerequisiteText: "GE-Elect 3" },
  { code: "EE 21A/L", title: "Basic Electrical Engineering", units: 3, unitsDisplay: "2/1", yearLevel: "Third Year", semester: "First Semester", prereq: "Math 21", prerequisiteText: "Phy 11/L, Math 21" },
  { code: "PetE 31 DS2", title: "Petroleum Process Fundamentals II", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "PetE 22 DS1", prerequisiteText: "PetE 22 DS1, BES 4/L" },
  { code: "PetE 31R1/L", title: "Reservoir Engineering II with Well Testing", units: 3, unitsDisplay: "2/1", yearLevel: "Third Year", semester: "First Semester", prereq: "PetE 23PF", prerequisiteText: "PetE 23PF" },
  { code: "PetE 31D1/L", title: "Drilling Engineering I", units: 3, unitsDisplay: "2/1", yearLevel: "Third Year", semester: "First Semester", prereq: "PetE 23MS", prerequisiteText: "PetE 23MS" },
  { code: "PetE 31 FE", title: "Formation Evaluation with Well Logging", units: 3, yearLevel: "Third Year", semester: "First Semester", prereq: "GS 22/L", prerequisiteText: "GS 22/L" },

  // THIRD YEAR - SECOND SEMESTER (24 Units)
  { code: "GE-PC", title: "Purposive Communication", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: null },
  { code: "GE-LWR", title: "Life and Works of Rizal", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "GE-PH", prerequisiteText: "GE-PH" },
  { code: "EE 32A/L", title: "DC and AC Machinery", units: 3, unitsDisplay: "2/1", yearLevel: "Third Year", semester: "Second Semester", prereq: "EE 21A/L", prerequisiteText: "EE 21A/L" },
  { code: "PetE 32DS3", title: "Petroleum Process Fundamentals III", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "PetE 31 DS2", prerequisiteText: "PetE 31 DS2" },
  { code: "PetE 32DS4/L", title: "Petroleum Process Engineering", units: 3, unitsDisplay: "2/1", yearLevel: "Third Year", semester: "Second Semester", prereq: "PetE 32DS3", prerequisiteText: "Co-PetE 32DS3" },
  { code: "PetE 32R2/L", title: "Reservoir Engineering III with Simulation", units: 3, unitsDisplay: "2/1", yearLevel: "Third Year", semester: "Second Semester", prereq: "PetE 31R1/L", prerequisiteText: "PetE 31R1/L" },
  { code: "PetE 32HSE", title: "Health, Safety and Environment for PetE", units: 3, yearLevel: "Third Year", semester: "Second Semester", prereq: "PetE 31D1/L", prerequisiteText: "PetE 31D1/L, GE-Elect 1" },
  { code: "PetE 32P1/L", title: "Petroleum Production Engineering I", units: 3, unitsDisplay: "2/1", yearLevel: "Third Year", semester: "Second Semester", prereq: "PetE 31R1/L", prerequisiteText: "PetE 31R1/L" },

  // THIRD YEAR - SUMMER (2 Units)
  { code: "PetE 33OJT", title: "Petroleum Engineering Immersion (240 hrs)", units: 2, unitsDisplay: "0/2", yearLevel: "Third Year", semester: "Summer", prereq: "PetE 32P1/L", prerequisiteText: "3rd Year Standing" },

  // FOURTH YEAR - FIRST SEMESTER (24 Units)
  { code: "PetE 41ECO", title: "Economics for PetE", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "BES 5", prerequisiteText: "BES 5, Co-PetE 41P2/L" },
  { code: "Ssci 41", title: "Communication Skills in Human Relations", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: null, prerequisiteText: "4th Year Standing" },
  { code: "ECE 1/L", title: "Basic Electronics", units: 3, unitsDisplay: "2/1", yearLevel: "Fourth Year", semester: "First Semester", prereq: "EE 21A/L", prerequisiteText: "EE 21A/L" },
  { code: "Pet 41DS5", title: "Plant Design for PetE", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "PetE 32DS4/L", prerequisiteText: "PetE 32DS4/L" },
  { code: "PetE 41MR", title: "Methods of Research for PetE", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: "PetE 33OJT", prerequisiteText: "Math 22, PetE 33OJT" },
  { code: "GE-Elect: GS", title: "Gender and Society", units: 3, yearLevel: "Fourth Year", semester: "First Semester", prereq: null },
  { code: "PetE 41P2/L", title: "Petroleum Production Engineering II", units: 3, unitsDisplay: "2/1", yearLevel: "Fourth Year", semester: "First Semester", prereq: "PetE 32P1/L", prerequisiteText: "PetE 32P1/L" },
  { code: "PetE 41D2/L", title: "Drilling Engineering II", units: 3, unitsDisplay: "2/1", yearLevel: "Fourth Year", semester: "First Semester", prereq: "PetE 31D1/L", prerequisiteText: "PetE 31D1/L" },

  // FOURTH YEAR - SECOND SEMESTER (23 Units)
  { code: "ECE 2/L", title: "Control and Instrumentation", units: 3, unitsDisplay: "2/1", yearLevel: "Fourth Year", semester: "Second Semester", prereq: "ECE 1/L", prerequisiteText: "ECE 1/L" },
  { code: "PetE 42E1", title: "Elective I (Natural Gas Engineering)", units: 3, yearLevel: "Fourth Year", semester: "Second Semester", prereq: "PetE 41P2/L", prerequisiteText: "PetE 41P2/L" },
  { code: "PetE 42E2", title: "Elective II (Enhanced Oil Recovery / Offshore Engineering)", units: 3, yearLevel: "Fourth Year", semester: "Second Semester", prereq: "PetE 41P2/L", prerequisiteText: "PetE 41P2/L" },
  { code: "PetE 42T", title: "Project Study/Thesis for PetE", units: 3, yearLevel: "Fourth Year", semester: "Second Semester", prereq: "PetE 41MR", prerequisiteText: "PetE 41MR" },
  { code: "Pet42FDP", title: "Field Development Planning", units: 3, yearLevel: "Fourth Year", semester: "Second Semester", prereq: "PetE 41P2/L", prerequisiteText: "PetE 41P2/L" },
  { code: "BES 6", title: "Engineering Management", units: 2, yearLevel: "Fourth Year", semester: "Second Semester", prereq: "BES 5", prerequisiteText: "BES 5" },
  { code: "PetE 42INT/L", title: "PetE Integration", units: 3, unitsDisplay: "2/1", yearLevel: "Fourth Year", semester: "Second Semester", prereq: "PetE 41P2/L", prerequisiteText: "Graduating" },
  { code: "Ssci 52", title: "Human Behavior in Organization", units: 3, yearLevel: "Fourth Year", semester: "Second Semester", prereq: "Ssci 41", prerequisiteText: "Ssci 41" },
];

function buildCourseList() {
  const allCourses: any[] = [];

  const programCourseMap: { programId: string; prefix: string; defs: RawCourseDef[] }[] = [
    { programId: "prog_be", prefix: "crs_be_", defs: bsbaBeCourses },
    { programId: "prog_fm", prefix: "crs_fm_", defs: bsbaFmCourses },
    { programId: "prog_hrm", prefix: "crs_hrm_", defs: bsbaHrmCourses },
    { programId: "prog_mm", prefix: "crs_mm_", defs: bsbaMmCourses },
    { programId: "prog_pete", prefix: "crs_pete_", defs: bsPeteCourses },
  ];

  for (const { programId, prefix, defs } of programCourseMap) {
    defs.forEach((def, index) => {
      const id = prefix + (index + 1);
      allCourses.push({
        id,
        programId,
        code: def.code,
        title: def.title,
        units: def.units,
        unitsDisplay: def.unitsDisplay || null,
        yearLevel: def.yearLevel,
        semester: def.semester,
        prerequisiteText: def.prerequisiteText || def.prereq || null,
        prereqCode: def.prereq,
      });
    });
  }

  // Resolve prerequisiteCourseId
  return allCourses.map((c) => {
    let prerequisiteCourseId: string | null = null;
    if (c.prereqCode) {
      const match = allCourses.find(
        (other) => other.programId === c.programId && other.code === c.prereqCode
      );
      if (!match) {
        throw new Error(
          `Prerequisite '${c.prereqCode}' not found in program '${c.programId}' for course '${c.code}'`
        );
      }
      prerequisiteCourseId = match.id;
    }
    return {
      id: c.id,
      programId: c.programId,
      code: c.code,
      title: c.title,
      units: c.units,
      unitsDisplay: c.unitsDisplay,
      yearLevel: c.yearLevel,
      semester: c.semester,
      prerequisiteText: c.prerequisiteText,
      prerequisiteCourseId,
    };
  });
}

// 3. INSTITUTIONAL USERS (Core Staff, Faculty Assessors & Administrator)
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
      email: "admin@psu.palawan.edu.ph",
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
      email: "director@psu.palawan.edu.ph",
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
      email: "staff@psu.palawan.edu.ph",
      role: "OFFICE_STAFF",
      department: "Admissions Secretariat - ETEEAP Desk",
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
      email: "teacher@psu.palawan.edu.ph",
      role: "TEACHER",
      department: "College of Business & Accountancy",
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
      email: "teresa.aquino@psu.palawan.edu.ph",
      role: "TEACHER",
      department: "College of Engineering, Architecture & Technology / CBA",
      phone: "+63 917 400 0005",
      enrollmentStatus: null,
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      createdAt: "2024-02-05T08:00:00.000Z",
    },
  ];

  return users;
}

// 4. Requirements list (Empty for real candidate submissions)
function generateRequirements() {
  return [];
}

// 5. Build full seed-data.ts content
const courses = buildCourseList();
const users = generateAllUsers();
const requirements = generateRequirements();

// Helper to find course by program and code
function findCourseId(programId: string, code: string): string {
  const match = courses.find((c) => c.programId === programId && c.code === code);
  if (!match) {
    throw new Error(`Course not found for program ${programId} and code ${code}`);
  }
  return match.id;
}

// Ongoing Class Schedules for Block 1 and Upcoming Block 2 across all 5 programs
const schedules = [
  // Block 1 (Ongoing classes in session, Monday - Sunday)
  {
    id: "sch_1",
    courseId: findCourseId("prog_hrm", "HBO"),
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
    courseId: findCourseId("prog_mm", "P2209"),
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
    courseId: findCourseId("prog_hrm", "P2103"),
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
    courseId: findCourseId("prog_pete", "PetE 23PF"),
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
    courseId: findCourseId("prog_hrm", "P2106"),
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
    courseId: findCourseId("prog_be", "P2405"),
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
    courseId: findCourseId("prog_fm", "P2301"),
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
    courseId: findCourseId("prog_pete", "PetE 31D1/L"),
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
    courseId: findCourseId("prog_mm", "P2201"),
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
    courseId: findCourseId("prog_hrm", "P2101"),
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
    courseId: findCourseId("prog_hrm", "E2101"),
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
    courseId: findCourseId("prog_fm", "P2305"),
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
    courseId: findCourseId("prog_be", "P2409"),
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
    courseId: findCourseId("prog_mm", "P2210"),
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
    courseId: findCourseId("prog_hrm", "BAC 8"),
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
    courseId: findCourseId("prog_mm", "P2207"),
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
    courseId: findCourseId("prog_pete", "PetE 42T"),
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

// Sync schedule enrolledCount dynamically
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
console.log("Successfully regenerated lib/seed-data.ts with official PalSU Curricula:");
for (const p of programs) {
  const pCourses = courses.filter((c) => c.programId === p.id);
  const sumUnits = pCourses.reduce((sum, c) => sum + c.units, 0);
  console.log(`- ${p.code} (${p.title}): ${pCourses.length} courses, ${sumUnits} units (Expected: ${p.totalUnits})`);
}
console.log("- Total Courses:", courses.length);
