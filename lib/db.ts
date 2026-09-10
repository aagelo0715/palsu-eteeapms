import { PrismaClient } from "@prisma/client";
import {
  INITIAL_USERS,
  INITIAL_PROGRAMS,
  INITIAL_COURSES,
  INITIAL_ACADEMIC_YEAR,
  INITIAL_SUBJECT_BLOCKS,
  INITIAL_SCHEDULES,
  INITIAL_APPLICATION_REQUIREMENTS,
  INITIAL_SUBJECT_ASSESSMENTS,
  INITIAL_STUDENT_SCHEDULES,
} from "./seed-data";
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
  RequirementStatus,
  AssessmentStatus,
  Role,
} from "./types";

// Prisma client initialization with global singleton pattern for Next.js hot reload
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/**
 * Resilient In-Memory State Store
 * Pre-populated with realistic university ETEEAP records.
 * Ensures zero build-time database dependency errors on Vercel.
 */
interface AppStore {
  users: User[];
  programs: Program[];
  courses: Course[];
  academicYears: AcademicYear[];
  subjectBlocks: SubjectBlock[];
  schedules: Schedule[];
  requirements: ApplicationRequirement[];
  assessments: SubjectAssessment[];
  studentSchedules: StudentSchedule[];
  currentSessionUserId: string;
}

const globalForStore = globalThis as unknown as {
  appStore: AppStore | undefined;
};

function createInitialStore(): AppStore {
  return {
    users: JSON.parse(JSON.stringify(INITIAL_USERS)),
    programs: JSON.parse(JSON.stringify(INITIAL_PROGRAMS)),
    courses: JSON.parse(JSON.stringify(INITIAL_COURSES)),
    academicYears: [JSON.parse(JSON.stringify(INITIAL_ACADEMIC_YEAR))],
    subjectBlocks: JSON.parse(JSON.stringify(INITIAL_SUBJECT_BLOCKS)),
    schedules: JSON.parse(JSON.stringify(INITIAL_SCHEDULES)),
    requirements: JSON.parse(JSON.stringify(INITIAL_APPLICATION_REQUIREMENTS)),
    assessments: JSON.parse(JSON.stringify(INITIAL_SUBJECT_ASSESSMENTS)),
    studentSchedules: JSON.parse(JSON.stringify(INITIAL_STUDENT_SCHEDULES)),
    currentSessionUserId: "usr_director", // default active persona
  };
}

export const store: AppStore =
  globalForStore.appStore ?? createInitialStore();

if (process.env.NODE_ENV !== "production") {
  globalForStore.appStore = store;
}

export const db = {
  // Reset store
  resetData: async () => {
    const fresh = createInitialStore();
    store.users = fresh.users;
    store.programs = fresh.programs;
    store.courses = fresh.courses;
    store.academicYears = fresh.academicYears;
    store.subjectBlocks = fresh.subjectBlocks;
    store.schedules = fresh.schedules;
    store.requirements = fresh.requirements;
    store.assessments = fresh.assessments;
    store.studentSchedules = fresh.studentSchedules;
    store.currentSessionUserId = fresh.currentSessionUserId;
    return true;
  },

  // Session & Users
  getCurrentUser: async (): Promise<User> => {
    const u = store.users.find((user) => user.id === store.currentSessionUserId);
    return u || store.users[1]; // fallback to Director
  },

  setCurrentUser: async (userId: string): Promise<User> => {
    const u = store.users.find((user) => user.id === userId);
    if (u) {
      store.currentSessionUserId = u.id;
      return u;
    }
    throw new Error("User not found");
  },

  getUsers: async (role?: Role): Promise<User[]> => {
    if (role) {
      return store.users.filter((u) => u.role === role);
    }
    return store.users;
  },

  getUserById: async (id: string): Promise<User | undefined> => {
    return store.users.find((u) => u.id === id);
  },

  createUser: async (userData: Partial<User>): Promise<User> => {
    const newUser: User = {
      id: "usr_" + Math.random().toString(36).substring(2, 9),
      name: userData.name || "New User",
      email: userData.email || `user_${Date.now()}@palsu.edu.ph`,
      role: userData.role || "STUDENT",
      department: userData.department || null,
      phone: userData.phone || null,
      enrollmentStatus: userData.enrollmentStatus || (userData.role === "STUDENT" ? "APPLICANT" : null),
      programId: userData.programId || null,
      studentIdNumber:
        userData.studentIdNumber ||
        (userData.role === "STUDENT" || !userData.role
          ? `${new Date().getFullYear()}-${userData.programId === "prog_mm" ? "02" : userData.programId === "prog_pe" ? "03" : "01"}-${String(Math.floor(1000 + Math.random() * 9000))}`
          : null),
      avatar: userData.avatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      createdAt: new Date().toISOString(),
    };
    store.users.unshift(newUser);

    if (newUser.role === "STUDENT") {
      const docTypes = [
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
      docTypes.forEach((docType) => {
        store.requirements.push({
          id: "req_" + Math.random().toString(36).substring(2, 9),
          studentId: newUser.id,
          documentType: docType,
          documentName: `${docType.toLowerCase().replace(/_/g, "-")}-document.pdf`,
          fileUrl: `/uploads/${newUser.id}/${docType.toLowerCase()}.pdf`,
          status: "PENDING",
          remarks: "Pending verification by Admissions Secretariat.",
          uploadedAt: new Date().toISOString(),
          verifiedAt: null,
        });
      });
    }

    return newUser;
  },

  updateUser: async (id: string, updateData: Partial<User>): Promise<User> => {
    const index = store.users.findIndex((u) => u.id === id);
    if (index === -1) throw new Error("User not found");
    store.users[index] = { ...store.users[index], ...updateData };
    return store.users[index];
  },

  deleteUser: async (id: string): Promise<boolean> => {
    const prevLen = store.users.length;
    store.users = store.users.filter((u) => u.id !== id);
    return store.users.length < prevLen;
  },

  // Programs & Courses
  getPrograms: async (): Promise<Program[]> => {
    return store.programs;
  },

  createProgram: async (progData: Omit<Program, "id">): Promise<Program> => {
    const newProg: Program = {
      id: "prog_" + Math.random().toString(36).substring(2, 9),
      ...progData,
    };
    store.programs.push(newProg);
    return newProg;
  },

  getCourses: async (programId?: string): Promise<Course[]> => {
    let courses = store.courses;
    if (programId) {
      courses = courses.filter((c) => c.programId === programId);
    }
    // hydrate prerequisite course
    return courses.map((c) => {
      const prereq = c.prerequisiteCourseId
        ? store.courses.find((p) => p.id === c.prerequisiteCourseId) || null
        : null;
      return { ...c, prerequisiteCourse: prereq };
    });
  },

  createCourse: async (courseData: Omit<Course, "id">): Promise<Course> => {
    const newCourse: Course = {
      id: "crs_" + Math.random().toString(36).substring(2, 9),
      ...courseData,
    };
    store.courses.push(newCourse);
    return newCourse;
  },

  // Academic Years & Subject Blocks
  getAcademicYears: async (): Promise<AcademicYear[]> => {
    return store.academicYears;
  },

  getSubjectBlocks: async (academicYearId?: string): Promise<SubjectBlock[]> => {
    if (academicYearId) {
      return store.subjectBlocks.filter((b) => b.academicYearId === academicYearId);
    }
    return store.subjectBlocks;
  },

  createSubjectBlock: async (
    blockData: Omit<SubjectBlock, "id">
  ): Promise<SubjectBlock> => {
    const newBlock: SubjectBlock = {
      id: "blk_" + Math.random().toString(36).substring(2, 9),
      ...blockData,
    };
    store.subjectBlocks.push(newBlock);
    return newBlock;
  },

  // Schedules
  getSchedules: async (blockId?: string): Promise<Schedule[]> => {
    let list = store.schedules;
    if (blockId) {
      list = list.filter((s) => s.blockId === blockId);
    }
    // hydrate relations
    return list.map((sched) => {
      const course = store.courses.find((c) => c.id === sched.courseId);
      const teacher = sched.teacherId
        ? store.users.find((u) => u.id === sched.teacherId) || null
        : null;
      const block = store.subjectBlocks.find((b) => b.id === sched.blockId);
      const enrolledCount = store.studentSchedules.filter(
        (ss) => ss.scheduleId === sched.id
      ).length;

      return {
        ...sched,
        course,
        teacher,
        block,
        enrolledCount,
      };
    });
  },

  createSchedule: async (schedData: Omit<Schedule, "id">): Promise<Schedule> => {
    const newSchedule: Schedule = {
      id: "sch_" + Math.random().toString(36).substring(2, 9),
      ...schedData,
      section: schedData.section || "Section A",
    };
    store.schedules.push(newSchedule);
    return newSchedule;
  },

  claimScheduleTeacher: async (
    scheduleId: string,
    teacherId: string | null
  ): Promise<Schedule> => {
    const sched = store.schedules.find((s) => s.id === scheduleId);
    if (!sched) throw new Error("Schedule not found");
    sched.teacherId = teacherId || null;
    return sched;
  },

  // Requirements (10 CHED Items)
  getRequirements: async (studentId?: string): Promise<ApplicationRequirement[]> => {
    if (studentId) {
      return store.requirements.filter((r) => r.studentId === studentId);
    }
    return store.requirements;
  },

  updateRequirementStatus: async (
    id: string,
    status: RequirementStatus,
    remarks?: string
  ): Promise<ApplicationRequirement> => {
    const item = store.requirements.find((r) => r.id === id);
    if (!item) throw new Error("Requirement not found");
    item.status = status;
    if (remarks !== undefined) item.remarks = remarks;
    item.verifiedAt = new Date().toISOString();
    return item;
  },

  uploadRequirement: async (
    studentId: string,
    documentType: string,
    documentName: string,
    fileUrl: string
  ): Promise<ApplicationRequirement> => {
    const existingIndex = store.requirements.findIndex(
      (r) => r.studentId === studentId && r.documentType === documentType
    );
    const item: ApplicationRequirement = {
      id: existingIndex >= 0 ? store.requirements[existingIndex].id : "req_" + Math.random().toString(36).substring(2, 9),
      studentId,
      documentType,
      documentName,
      fileUrl,
      status: "PENDING",
      remarks: null,
      uploadedAt: new Date().toISOString(),
      verifiedAt: null,
    };
    if (existingIndex >= 0) {
      store.requirements[existingIndex] = item;
    } else {
      store.requirements.push(item);
    }
    return item;
  },

  // Assessments (Equivalency & Crediting)
  getAssessments: async (studentId?: string): Promise<SubjectAssessment[]> => {
    let list = store.assessments;
    if (studentId) {
      list = list.filter((a) => a.studentId === studentId);
    }
    return list.map((a) => {
      const course = store.courses.find((c) => c.id === a.courseId);
      const assessor = a.assessorId
        ? store.users.find((u) => u.id === a.assessorId) || null
        : null;

      // Ensure creditSource is set for credited items
      let creditSource = a.creditSource;
      if (!creditSource && a.status === "CREDITED") {
        const text = ((a.basisExperience || "") + " " + (course?.code || "")).toLowerCase();
        if (text.includes("tor") || text.includes("transcript") || text.includes("transfer")) {
          creditSource = "PREVIOUS_TOR";
        } else {
          creditSource = "WORK_PORTFOLIO";
        }
      }

      return { ...a, creditSource, course, assessor };
    });
  },

  upsertAssessment: async (
    data: Omit<SubjectAssessment, "id">
  ): Promise<SubjectAssessment> => {
    const existingIndex = store.assessments.findIndex(
      (a) => a.studentId === data.studentId && a.courseId === data.courseId
    );

    const record: SubjectAssessment = {
      id: existingIndex >= 0 ? store.assessments[existingIndex].id : "asm_" + Math.random().toString(36).substring(2, 9),
      studentId: data.studentId,
      courseId: data.courseId,
      assessorId: data.assessorId || null,
      status: data.status,
      creditSource: data.creditSource || (data.status === "CREDITED" ? "WORK_PORTFOLIO" : null),
      basisExperience: data.basisExperience || null,
      grade: data.grade || null,
      assessedAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      store.assessments[existingIndex] = record;
    } else {
      store.assessments.push(record);
    }
    return record;
  },

  // Student Schedules & Two-Key Admission
  getStudentSchedules: async (
    studentId?: string
  ): Promise<(StudentSchedule & { schedule?: Schedule })[]> => {
    let list = store.studentSchedules;
    if (studentId) {
      list = list.filter((ss) => ss.studentId === studentId);
    }
    return list.map((ss) => {
      const sched = store.schedules.find((s) => s.id === ss.scheduleId);
      const course = sched ? store.courses.find((c) => c.id === sched.courseId) : undefined;
      const teacher = sched?.teacherId
        ? store.users.find((u) => u.id === sched.teacherId) || null
        : null;
      const block = sched ? store.subjectBlocks.find((b) => b.id === sched.blockId) : undefined;
      const student = store.users.find((u) => u.id === ss.studentId);

      return {
        ...ss,
        student,
        schedule: sched ? { ...sched, course, teacher, block } : undefined,
      };
    });
  },

  enrollStudentSchedule: async (
    studentId: string,
    scheduleId: string
  ): Promise<StudentSchedule> => {
    const existing = store.studentSchedules.find(
      (ss) => ss.studentId === studentId && ss.scheduleId === scheduleId
    );
    if (existing) return existing;

    const newEnrollment: StudentSchedule = {
      id: "ssch_" + Math.random().toString(36).substring(2, 9),
      studentId,
      scheduleId,
      directorApproved: false,
      teacherAdmitted: false,
      grade: null,
      passed: false,
      createdAt: new Date().toISOString(),
    };
    store.studentSchedules.push(newEnrollment);
    return newEnrollment;
  },

  removeStudentSchedule: async (
    studentId: string,
    scheduleId: string
  ): Promise<boolean> => {
    const prev = store.studentSchedules.length;
    store.studentSchedules = store.studentSchedules.filter(
      (ss) => !(ss.studentId === studentId && ss.scheduleId === scheduleId)
    );
    return store.studentSchedules.length < prev;
  },

  updateAdmissionKey: async (
    studentScheduleId: string,
    keyType: "DIRECTOR" | "TEACHER",
    value: boolean
  ): Promise<StudentSchedule> => {
    const item = store.studentSchedules.find((ss) => ss.id === studentScheduleId);
    if (!item) throw new Error("Student enrollment schedule not found");

    if (keyType === "DIRECTOR") {
      item.directorApproved = value;
    } else {
      item.teacherAdmitted = value;
    }
    return item;
  },

  submitGrade: async (
    studentScheduleId: string,
    grade: string
  ): Promise<StudentSchedule> => {
    const item = store.studentSchedules.find((ss) => ss.id === studentScheduleId);
    if (!item) throw new Error("Enrollment record not found");

    item.grade = grade;
    const numGrade = parseFloat(grade);
    // Passing grade in Philippine collegiate system is typically <= 3.00 (1.00 is highest)
    item.passed = !isNaN(numGrade) && numGrade <= 3.0;
    return item;
  },
};
