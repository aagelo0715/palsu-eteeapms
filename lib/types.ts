export type Role =
  | "SYSTEM_ADMIN"
  | "ETEEAP_DIRECTOR"
  | "OFFICE_STAFF"
  | "TEACHER"
  | "STUDENT";

export type RequirementStatus = "PENDING" | "APPROVED" | "REJECTED";

export type AssessmentStatus = "CREDITED" | "TO_TAKE" | "PENDING";

export type EnrollmentStatus =
  | "APPLICANT"
  | "DOCUMENT_VERIFICATION"
  | "FOR_INTERVIEW"
  | "FOR_ASSESSMENT"
  | "ASSESSMENT"
  | "COR_PAYMENT_PENDING"
  | "ENROLLED"
  | "GRADUATED";

export interface FormalEducationItem {
  courseDegree: string;
  schoolNameAddress: string;
  inclusiveDates: string;
}

export interface NonFormalEducationItem {
  trainingTitle: string;
  certificateTitle: string;
  inclusiveDates: string;
}

export interface CertificationExamItem {
  examTitle: string;
  certifyingAgency: string;
  dateCertified: string;
  rating: string;
}

export interface WorkExperienceItem {
  designation: string;
  fromDate: string;
  toDate: string;
  companyNameAddress: string;
  employmentStatus: string;
  immediateSupervisor: string;
  reasonForLeaving: string;
  actualFunctions: string;
}

export interface AwardItem {
  category: "ACADEMIC" | "COMMUNITY" | "WORK";
  awardConferred: string;
  conferringOrg: string;
  dateAwarded: string;
}

export interface CreativeWorkItem {
  description: string;
  dateAccomplished: string;
  publishingAgency: string;
}

export interface ETEEAPApplicationFormData {
  // Personal Information
  prefixTitle?: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  nameExtension?: string;
  suffixTitle?: string;
  address: string;
  zipCode: string;
  telephoneNo: string;
  birthDate: string;
  birthPlace: string;
  civilStatus: string;
  sex: string;
  nationality: string;
  languages: string;
  
  // Program choices
  firstPriorityProgramId: string;
  firstPriorityProgramTitle?: string;
  secondPriority: string;
  thirdPriority: string;
  
  // Goals & Learning Commitments
  goalsStatement: string;
  learningTimeCommitment: string;
  overseasPlan?: string;
  completionTimeline: "LESS_THAN_1_YEAR" | "1_YEAR" | "2_YEARS" | "3_YEARS" | "";
  
  // Education
  formalEducation: FormalEducationItem[];
  nonFormalEducation: NonFormalEducationItem[];
  certificationExams: CertificationExamItem[];
  
  // Experience
  workExperiences: WorkExperienceItem[];
  selfEmploymentReferences?: string[];
  
  // Honors & Creative
  awards: AwardItem[];
  creativeWorks: CreativeWorkItem[];
  
  // Lifelong Learning
  hobbies: string;
  specialSkills: string;
  workRelatedActivities: string;
  volunteerActivities: string;
  travels: string;
  synthesisEssay: string;
  
  // Declaration Under Oath
  declarationLocation: string;
  declarationDate: string;
  ctcNumber: string;
  ctcIssuedDate: string;
  ctcIssuedPlace: string;
}

export interface User {
  id: string;
  name: string; // Full formatted display name
  prefixTitle?: string | null;  // e.g. "Atty.", "Engr.", "Dr.", "Prof.", "Mr.", "Ms."
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  nameExtension?: string | null; // e.g. "Jr.", "Sr.", "III", "IV"
  suffixTitle?: string | null;  // e.g. "CPA", "MBA", "PhD", "RN", "PECE"
  email: string;
  role: Role;
  avatar?: string | null;
  phone?: string | null;
  department?: string | null;
  enrollmentStatus?: EnrollmentStatus | null;
  corReceiptNo?: string | null;
  corPaidAmount?: number | null;
  corPaidDate?: string | null;
  programId?: string | null;
  studentIdNumber?: string | null;
  password?: string | null;
  isApproved?: boolean;
  passwordSet?: boolean;
  applicantEmail?: string | null;
  applicationData?: ETEEAPApplicationFormData | null;
  interviewDate?: string | null;
  interviewTime?: string | null;
  interviewVenue?: string | null;
  interviewNotes?: string | null;
  assignedAssessorId?: string | null;
  assignedAssessor?: User | null;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Formats a user's full name from distinct name components:
 * Example: [prefixTitle] [firstName] [middleName] [lastName] [nameExtension][, suffixTitle]
 * E.g.: "Engr. Marcus T. Brody, PECE" or "Atty. Clarissa M. Fernandez, CPA"
 */
export function formatUserFullName(user?: {
  name?: string | null;
  prefixTitle?: string | null;
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  nameExtension?: string | null;
  suffixTitle?: string | null;
} | null): string {
  if (!user) return "";
  if (user.firstName || user.lastName) {
    const parts: string[] = [];
    if (user.prefixTitle?.trim()) parts.push(user.prefixTitle.trim());
    if (user.firstName?.trim()) parts.push(user.firstName.trim());
    if (user.middleName?.trim()) {
      const mn = user.middleName.trim();
      parts.push(mn.length === 1 ? `${mn}.` : mn);
    }
    if (user.lastName?.trim()) parts.push(user.lastName.trim());
    if (user.nameExtension?.trim()) parts.push(user.nameExtension.trim());
    let formatted = parts.join(" ");
    if (user.suffixTitle?.trim()) {
      formatted += `, ${user.suffixTitle.trim()}`;
    }
    return formatted || user.name || "";
  }
  return user.name || "";
}

export interface Program {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  totalUnits: number;
}

export interface Course {
  id: string;
  programId: string;
  code: string;
  title: string;
  units: number;
  unitsDisplay?: string | null;
  yearLevel?: string | null;
  semester?: string | null;
  prerequisiteText?: string | null;
  prerequisiteCourseId?: string | null;
  prerequisiteCourse?: Course | null;
}

export interface AcademicYear {
  id: string;
  label: string;
  isActive: boolean;
}

export interface SubjectBlock {
  id: string;
  academicYearId: string;
  blockNumber: number;
  startDate: string;
  endDate: string;
  maxSubjects: number;
  gradingDeadline: string;
}

export interface Schedule {
  id: string;
  courseId: string;
  course?: Course;
  blockId: string;
  block?: SubjectBlock;
  dayOfWeek: string; // e.g. "Monday", "Saturday", "M-F"
  startTime: string; // e.g. "19:00"
  endTime: string;   // e.g. "21:00"
  teacherId?: string | null;
  teacher?: User | null;
  maxCapacity: number;
  room?: string | null;
  section?: string;
  enrolledCount?: number;
  googleClassroomUrl?: string | null;
}

export interface ApplicationRequirement {
  id: string;
  studentId: string;
  documentType: string;
  documentName: string;
  fileUrl: string;
  status: RequirementStatus;
  remarks?: string | null;
  uploadedAt: string;
  verifiedAt?: string | null;
}

export type CreditSource = "WORK_PORTFOLIO" | "PREVIOUS_TOR";

export interface SubjectAssessment {
  id: string;
  studentId: string;
  courseId: string;
  course?: Course;
  assessorId?: string | null;
  assessor?: User | null;
  status: AssessmentStatus;
  creditSource?: CreditSource | string | null;
  basisExperience?: string | null;
  grade?: string | null;
  assessedAt?: string | null;
}

export interface StudentSchedule {
  id: string;
  studentId: string;
  student?: User;
  scheduleId: string;
  schedule?: Schedule;
  directorApproved: boolean;
  teacherAdmitted: boolean;
  grade?: string | null;
  passed: boolean;
  createdAt?: string;
}

export type TwoKeyAdmissionStatus =
  | "PENDING_REVIEW"
  | "DIRECTOR_APPROVED_ONLY"
  | "TEACHER_ADMITTED_ONLY"
  | "CONFIRMED";

export interface GraduationAuditItem {
  course: Course;
  status: "CREDITED" | "PASSED" | "ENROLLED" | "NOT_TAKEN";
  grade?: string | null;
  units: number;
  isCreditedOrPassed: boolean;
  prerequisiteSatisfied: boolean;
}

export interface GraduationAuditResult {
  studentId: string;
  studentName: string;
  programCode: string;
  programTitle: string;
  totalRequiredUnits: number;
  earnedUnits: number;
  completionPercentage: number;
  isClearedForGraduation: boolean;
  courses: GraduationAuditItem[];
}
