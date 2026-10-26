import {
  Course,
  Schedule,
  SubjectAssessment,
  StudentSchedule,
  TwoKeyAdmissionStatus,
  GraduationAuditResult,
  GraduationAuditItem,
  User,
  Program,
  Role,
} from "./types";

export const ETEEAP_10_REQUIREMENTS = [
  {
    type: "RESUME_CV",
    title: "1. Comprehensive Curriculum Vitae",
    description: "Detailed resume with chronological job descriptions and organizational charts.",
    required: true,
  },
  {
    type: "COE_SERVICE_RECORD",
    title: "2. Certificate of Employment / Service Record",
    description: "Official COE indicating minimum 5 years cumulative work experience with detailed duties.",
    required: true,
  },
  {
    type: "TOR_DIPLOMA",
    title: "3. Transcript of Records / Form 137 / Diploma",
    description: "Certified True Copy of TOR or high school/vocational diploma.",
    required: true,
  },
  {
    type: "PSA_BIRTH_CERT",
    title: "4. PSA Authenticated Birth Certificate",
    description: "Original copy issued by the Philippine Statistics Authority (PSA).",
    required: true,
  },
  {
    type: "NBI_CLEARANCE",
    title: "5. NBI or Police Clearance",
    description: "Valid National Bureau of Investigation (NBI) or PNP police clearance certificate.",
    required: true,
  },
  {
    type: "TRAININGS_SEMINARS",
    title: "6. Certificates of Relevant Seminars & Trainings",
    description: "Documentation of non-formal education, professional seminars, and certifications.",
    required: true,
  },
  {
    type: "GOV_VALID_ID",
    title: "7. Valid Government-Issued ID",
    description: "Passport, PRC ID, UMID, Driver's License, or Postal ID with photo.",
    required: true,
  },
  {
    type: "LETTER_OF_INTENT",
    title: "8. Letter of Intent to ETEEAP Director",
    description: "Formal letter stating motivation, chosen degree program, and career equivalency objectives.",
    required: true,
  },
  {
    type: "EMPLOYER_ENDORSEMENT",
    title: "9. Employer Recommendation / Endorsement",
    description: "Signed recommendation from current employer or direct supervisor endorsing ETEEAP candidacy.",
    required: true,
  },
  {
    type: "PORTFOLIO_OF_EVIDENCE",
    title: "10. Comprehensive Portfolio of Evidence",
    description: "Work samples, published articles, patents, project reports, or licensed work proving competencies.",
    required: true,
  },
];

/**
 * Converts "19:00" or "07:00 PM" into total minutes from midnight (0..1439)
 */
export function timeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const clean = timeStr.trim();
  const is12Hour = /pm|am/i.test(clean);

  if (is12Hour) {
    const parts = clean.split(/[:\s]+/);
    let hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10) || 0;
    const modifier = parts[2]?.toUpperCase();

    if (modifier === "PM" && hours < 12) hours += 12;
    if (modifier === "AM" && hours === 12) hours = 0;
    return hours * 60 + minutes;
  } else {
    const [h, m] = clean.split(":").map((v) => parseInt(v, 10));
    return (h || 0) * 60 + (m || 0);
  }
}

/**
 * Checks if two day labels overlap.
 * e.g., "M-F" overlaps with "Monday", "Wednesday", etc.
 * "Saturday" overlaps only with "Saturday" or "Weekends".
 */
export function daysOverlap(dayA: string, dayB: string): boolean {
  if (!dayA || !dayB) return false;
  const a = dayA.toLowerCase().trim();
  const b = dayB.toLowerCase().trim();

  if (a === b) return true;

  const weekdays = ["monday", "tuesday", "wednesday", "thursday", "friday"];
  const isWeekdaysA = a === "m-f" || a === "mon-fri" || a === "weekdays";
  const isWeekdaysB = b === "m-f" || b === "mon-fri" || b === "weekdays";

  if (isWeekdaysA && weekdays.includes(b)) return true;
  if (isWeekdaysB && weekdays.includes(a)) return true;
  if (isWeekdaysA && isWeekdaysB) return true;

  const weekends = ["saturday", "sunday"];
  const isWeekendsA = a === "weekends" || a === "sat-sun";
  const isWeekendsB = b === "weekends" || b === "sat-sun";

  if (isWeekendsA && weekends.includes(b)) return true;
  if (isWeekendsB && weekends.includes(a)) return true;

  return false;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  conflictingSchedule?: Schedule;
  reason?: string;
}

/**
 * Core Conflict Detector:
 * Server-side validation rejecting schedule submissions where:
 * Day matches and (Start_A < End_B AND Start_B < End_A)
 */
export function detectScheduleConflict(
  candidate: Schedule,
  existingSchedules: Schedule[]
): ConflictCheckResult {
  const candStart = timeToMinutes(candidate.startTime);
  const candEnd = timeToMinutes(candidate.endTime);

  for (const existing of existingSchedules) {
    // skip comparing with self
    if (existing.id === candidate.id) continue;

    if (daysOverlap(candidate.dayOfWeek, existing.dayOfWeek)) {
      const existStart = timeToMinutes(existing.startTime);
      const existEnd = timeToMinutes(existing.endTime);

      // Overlap formula: Start_A < End_B AND Start_B < End_A
      const overlaps = candStart < existEnd && existStart < candEnd;

      if (overlaps) {
        return {
          hasConflict: true,
          conflictingSchedule: existing,
          reason: `Schedule conflict detected! ${candidate.dayOfWeek} (${candidate.startTime}-${candidate.endTime}) collides with ${existing.course?.code || "enrolled class"} on ${existing.dayOfWeek} (${existing.startTime}-${existing.endTime}).`,
        };
      }
    }
  }

  return { hasConflict: false };
}

export interface PrerequisiteCheckResult {
  isSatisfied: boolean;
  prerequisiteCourse?: Course;
  status?: "CREDITED" | "PASSED" | "UNSATISFIED";
  reason?: string;
}

/**
 * Prerequisite Guard:
 * Prevents selecting a subject unless its prerequisite is marked as CREDITED or passed.
 */
export function checkPrerequisites(
  targetCourse: Course,
  allCourses: Course[],
  studentAssessments: SubjectAssessment[],
  studentSchedules: (StudentSchedule & { schedule?: Schedule })[]
): PrerequisiteCheckResult {
  if (!targetCourse.prerequisiteCourseId) {
    return { isSatisfied: true };
  }

  const prereq = allCourses.find((c) => c.id === targetCourse.prerequisiteCourseId);
  const prereqCode = prereq ? `${prereq.code} (${prereq.title})` : "Prerequisite Course";

  // 1. Check if credited via ETEEAP assessment
  const assessment = studentAssessments.find(
    (a) => a.courseId === targetCourse.prerequisiteCourseId && a.status === "CREDITED"
  );
  if (assessment) {
    return {
      isSatisfied: true,
      prerequisiteCourse: prereq,
      status: "CREDITED",
    };
  }

  // 2. Check if taken and passed
  const passedSchedule = studentSchedules.find(
    (ss) => ss.schedule?.courseId === targetCourse.prerequisiteCourseId && ss.passed === true
  );
  if (passedSchedule) {
    return {
      isSatisfied: true,
      prerequisiteCourse: prereq,
      status: "PASSED",
    };
  }

  return {
    isSatisfied: false,
    prerequisiteCourse: prereq,
    status: "UNSATISFIED",
    reason: `Prerequisite Guard: Cannot enroll in ${targetCourse.code}. Required prerequisite ${prereqCode} has not yet been CREDITED or passed.`,
  };
}

/**
 * Two-Key Admission:
 * Schedule slot stays in "PENDING" until both directorApproved === true AND teacherAdmitted === true.
 */
export function evaluateAdmissionStatus(
  directorApproved: boolean,
  teacherAdmitted: boolean
): {
  status: TwoKeyAdmissionStatus;
  label: string;
  badgeClass: string;
  isConfirmed: boolean;
} {
  if (directorApproved && teacherAdmitted) {
    return {
      status: "CONFIRMED",
      label: "Enrolled & Confirmed",
      badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300",
      isConfirmed: true,
    };
  }

  if (directorApproved && !teacherAdmitted) {
    return {
      status: "DIRECTOR_APPROVED_ONLY",
      label: "Director Approved (Awaiting Faculty Key)",
      badgeClass: "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300",
      isConfirmed: false,
    };
  }

  if (!directorApproved && teacherAdmitted) {
    return {
      status: "TEACHER_ADMITTED_ONLY",
      label: "Faculty Admitted (Awaiting Director Key)",
      badgeClass: "bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300",
      isConfirmed: false,
    };
  }

  return {
    status: "PENDING_REVIEW",
    label: "Pending Review (0/2 Keys)",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300",
    isConfirmed: false,
  };
}

export type AdmissionAction = "GRANT_KEY_1" | "REVOKE_KEY_1" | "GRANT_KEY_2" | "REVOKE_KEY_2";

export interface AdmissionTransitionCheck {
  allowed: boolean;
  reason?: string;
  resultingState?: {
    directorApproved: boolean;
    teacherAdmitted: boolean;
  };
}

/**
 * Enforces business constraints and role permissions across two-key admission transitions.
 */
export function validateAdmissionTransition(
  currentState: { directorApproved: boolean; teacherAdmitted: boolean },
  action: AdmissionAction,
  actorRole: Role,
  isAssignedTeacher: boolean = false
): AdmissionTransitionCheck {
  const { directorApproved, teacherAdmitted } = currentState;

  switch (action) {
    case "GRANT_KEY_1": {
      if (actorRole !== "ETEEAP_DIRECTOR" && actorRole !== "SYSTEM_ADMIN") {
        return { allowed: false, reason: "Forbidden: Only the ETEEAP Director or System Administrator can grant Key 1 (Director Clearance)." };
      }
      return {
        allowed: true,
        resultingState: { directorApproved: true, teacherAdmitted }
      };
    }

    case "REVOKE_KEY_1": {
      if (actorRole !== "ETEEAP_DIRECTOR" && actorRole !== "SYSTEM_ADMIN") {
        return { allowed: false, reason: "Forbidden: Only the ETEEAP Director or System Administrator can revoke Key 1." };
      }
      // Revoking Key 1 cascades and automatically invalidates Key 2 for data consistency
      return {
        allowed: true,
        resultingState: { directorApproved: false, teacherAdmitted: false }
      };
    }

    case "GRANT_KEY_2": {
      if (actorRole !== "SYSTEM_ADMIN" && (actorRole !== "TEACHER" || !isAssignedTeacher)) {
        return { allowed: false, reason: "Forbidden: Only the designated section Faculty or System Admin can grant Key 2." };
      }
      if (!directorApproved) {
        return { allowed: false, reason: "Precondition Failed: Cannot admit student to roster. Key 1 (Director Approval) must be granted first." };
      }
      return {
        allowed: true,
        resultingState: { directorApproved: true, teacherAdmitted: true }
      };
    }

    case "REVOKE_KEY_2": {
      if (actorRole !== "SYSTEM_ADMIN" && (actorRole !== "TEACHER" || !isAssignedTeacher)) {
        return { allowed: false, reason: "Forbidden: Only the designated section Faculty or System Admin can revoke Key 2." };
      }
      return {
        allowed: true,
        resultingState: { directorApproved, teacherAdmitted: false }
      };
    }

    default:
      return { allowed: false, reason: "Invalid admission action requested." };
  }
}

/**
 * Grading Deadline Enforcement:
 * Teachers can only encode/modify grades while within the subject block's grading deadline.
 */
export function canTeacherSubmitGrades(gradingDeadline: string | Date): {
  allowed: boolean;
  daysRemaining: number;
  message: string;
} {
  const deadline = new Date(gradingDeadline);
  const now = new Date();
  const diffMs = deadline.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (daysRemaining < 0) {
    return {
      allowed: false,
      daysRemaining,
      message: `Grading locked. The deadline was ${deadline.toLocaleDateString()}. Contact the ETEEAP Director for authorization.`,
    };
  }

  return {
    allowed: true,
    daysRemaining,
    message: `Grading active. ${daysRemaining} day${daysRemaining === 1 ? "" : "s"} remaining before deadline (${deadline.toLocaleDateString()}).`,
  };
}

/**
 * Graduation Audit Engine:
 * Compares student's curriculum against Credited assessments and Passed modules.
 */
export function verifyGraduationAudit(
  student: User,
  program: Program,
  courses: Course[],
  assessments: SubjectAssessment[],
  studentSchedules: (StudentSchedule & { schedule?: Schedule })[]
): GraduationAuditResult {
  const auditItems: GraduationAuditItem[] = courses.map((course) => {
    // 1. Check if credited
    const assessment = assessments.find(
      (a) => a.studentId === student.id && a.courseId === course.id
    );

    if (assessment && assessment.status === "CREDITED") {
      return {
        course,
        status: "CREDITED",
        grade: assessment.grade || "CREDITED",
        units: course.units,
        isCreditedOrPassed: true,
        prerequisiteSatisfied: true,
      };
    }

    // 2. Check if passed in schedule
    const scheduleEnrollment = studentSchedules.find(
      (ss) => ss.studentId === student.id && ss.schedule?.courseId === course.id
    );

    if (scheduleEnrollment) {
      if (scheduleEnrollment.passed) {
        return {
          course,
          status: "PASSED",
          grade: scheduleEnrollment.grade || "PASSED",
          units: course.units,
          isCreditedOrPassed: true,
          prerequisiteSatisfied: true,
        };
      }
      return {
        course,
        status: "ENROLLED",
        grade: scheduleEnrollment.grade || "In Progress",
        units: 0,
        isCreditedOrPassed: false,
        prerequisiteSatisfied: true,
      };
    }

    return {
      course,
      status: "NOT_TAKEN",
      grade: null,
      units: 0,
      isCreditedOrPassed: false,
      prerequisiteSatisfied: !course.prerequisiteCourseId,
    };
  });

  const earnedUnits = auditItems
    .filter((item) => item.isCreditedOrPassed)
    .reduce((sum, item) => sum + item.course.units, 0);

  // Sum units of the listed courses in this curriculum matrix
  const curriculumTotalUnits = courses.reduce((sum, c) => sum + (c.units || 0), 0);
  const totalRequiredUnits = curriculumTotalUnits > 0 ? curriculumTotalUnits : (program.totalUnits || 0);
  const completionPercentage = totalRequiredUnits > 0
    ? Math.min(100, Math.round((earnedUnits / totalRequiredUnits) * 100))
    : 0;

  const allPassed = auditItems.length > 0 && auditItems.every((item) => item.isCreditedOrPassed);
  const isClearedForGraduation = allPassed && earnedUnits >= totalRequiredUnits;

  return {
    studentId: student.id,
    studentName: student.name,
    programCode: program.code,
    programTitle: program.title,
    totalRequiredUnits,
    earnedUnits,
    completionPercentage,
    isClearedForGraduation,
    courses: auditItems,
  };
}
