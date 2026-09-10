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
  | "ASSESSMENT"
  | "COR_PAYMENT_PENDING"
  | "ENROLLED"
  | "GRADUATED";

export interface User {
  id: string;
  name: string;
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
  createdAt?: string;
  updatedAt?: string;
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
