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
  formatUserFullName,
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

const SEED_VERSION = "psu-cur-2018-2019-v2";

const globalForStore = globalThis as unknown as {
  appStore: (AppStore & { seedVersion?: string }) | undefined;
};

function createInitialStore(): AppStore & { seedVersion: string } {
  const initialCourses: Course[] = JSON.parse(JSON.stringify(INITIAL_COURSES));
  const initialPrograms: Program[] = JSON.parse(JSON.stringify(INITIAL_PROGRAMS)).map((p: Program) => {
    const progCourses = initialCourses.filter((c) => c.programId === p.id);
    const sumUnits = progCourses.reduce((sum, c) => sum + (c.units || 0), 0);
    return {
      ...p,
      totalUnits: sumUnits > 0 ? sumUnits : p.totalUnits,
    };
  });

  return {
    seedVersion: SEED_VERSION,
    users: JSON.parse(JSON.stringify(INITIAL_USERS)),
    programs: initialPrograms,
    courses: initialCourses,
    academicYears: [JSON.parse(JSON.stringify(INITIAL_ACADEMIC_YEAR))],
    subjectBlocks: JSON.parse(JSON.stringify(INITIAL_SUBJECT_BLOCKS)),
    schedules: JSON.parse(JSON.stringify(INITIAL_SCHEDULES)).map((s: Schedule) => ({
      ...s,
      room: "Google Classroom",
    })),
    requirements: JSON.parse(JSON.stringify(INITIAL_APPLICATION_REQUIREMENTS)),
    assessments: JSON.parse(JSON.stringify(INITIAL_SUBJECT_ASSESSMENTS)),
    studentSchedules: JSON.parse(JSON.stringify(INITIAL_STUDENT_SCHEDULES)),
    currentSessionUserId: "usr_director", // default active persona
  };
}

export const store: AppStore =
  globalForStore.appStore?.seedVersion === SEED_VERSION
    ? globalForStore.appStore
    : createInitialStore();

if (process.env.NODE_ENV !== "production") {
  globalForStore.appStore = store as AppStore & { seedVersion: string };
}

function getProgramTrackCode(programId?: string | null): string {
  switch (programId) {
    case "prog_be":
      return "01";
    case "prog_fm":
      return "02";
    case "prog_hrm":
      return "03";
    case "prog_mm":
      return "04";
    case "prog_pete":
      return "05";
    default:
      return "01";
  }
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
    let users = store.users;
    if (role) {
      users = users.filter((u) => u.role === role);
    }
    return users.map((u) => {
      if (u.assignedAssessorId) {
        const assessor = store.users.find((a) => a.id === u.assignedAssessorId) || null;
        return { ...u, assignedAssessor: assessor };
      }
      return u;
    });
  },

  getUserById: async (id: string): Promise<User | undefined> => {
    const u = store.users.find((user) => user.id === id);
    if (!u) return undefined;
    if (u.assignedAssessorId) {
      const assessor = store.users.find((a) => a.id === u.assignedAssessorId) || null;
      return { ...u, assignedAssessor: assessor };
    }
    return u;
  },

  createUser: async (userData: Partial<User>): Promise<User> => {
    const computedName =
      formatUserFullName({
        prefixTitle: userData.prefixTitle,
        firstName: userData.firstName,
        middleName: userData.middleName,
        lastName: userData.lastName,
        nameExtension: userData.nameExtension,
        suffixTitle: userData.suffixTitle,
        name: userData.name,
      }) ||
      userData.name ||
      "New User";

    const newUser: User = {
      id: "usr_" + Math.random().toString(36).substring(2, 9),
      name: computedName,
      prefixTitle: userData.prefixTitle || null,
      firstName: userData.firstName || null,
      middleName: userData.middleName || null,
      lastName: userData.lastName || null,
      nameExtension: userData.nameExtension || null,
      suffixTitle: userData.suffixTitle || null,
      email: userData.email || `user_${Date.now()}@psu.palawan.edu.ph`,
      role: userData.role || "STUDENT",
      department: userData.department || null,
      phone: userData.phone || null,
      enrollmentStatus: userData.enrollmentStatus || (userData.role === "STUDENT" ? "APPLICANT" : null),
      programId: userData.programId || null,
      studentIdNumber:
        userData.studentIdNumber ||
        (userData.role === "STUDENT" || !userData.role
          ? `${new Date().getFullYear()}-${getProgramTrackCode(userData.programId)}-${String(Math.floor(1000 + Math.random() * 9000))}`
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
    
    // Check if status is transitioning to ENROLLED and studentIdNumber exists
    let newEmail = updateData.email || store.users[index].email;
    const targetStatus = updateData.enrollmentStatus ?? store.users[index].enrollmentStatus;
    const studentId = updateData.studentIdNumber || store.users[index].studentIdNumber;
    
    if (targetStatus === "ENROLLED" && studentId) {
      const cleanId = studentId.replace(/[^0-9]/g, "");
      if (cleanId.length >= 4) {
        newEmail = `${cleanId}@psu.palawan.edu.ph`;
      }
    }

    const current = store.users[index];
    const merged = { ...current, ...updateData };
    const updatedName =
      updateData.firstName ||
      updateData.lastName ||
      updateData.prefixTitle !== undefined ||
      updateData.suffixTitle !== undefined ||
      updateData.nameExtension !== undefined
        ? formatUserFullName(merged)
        : updateData.name || current.name;

    store.users[index] = { 
      ...merged, 
      name: updatedName,
      email: newEmail,
      updatedAt: new Date().toISOString(),
    };
    if (store.users[index].assignedAssessorId) {
      store.users[index].assignedAssessor = store.users.find((u) => u.id === store.users[index].assignedAssessorId) || null;
    }
    return store.users[index];
  },

  createApplicant: async (formData: any): Promise<{ user: User; generatedEmail: string }> => {
    const currentYear = new Date().getFullYear(); // e.g. 2026
    
    // Determine program code for email
    let progCode = "ETEEAP";
    if (formData.firstPriorityProgramId) {
      const prog = store.programs.find((p) => p.id === formData.firstPriorityProgramId);
      if (prog) {
        progCode = prog.code.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
      }
    }

    // Count previous applicants in the store to determine sequential application counter
    const existingApplicantMatches = store.users.filter((u) => {
      const em = (u.applicantEmail || u.email || "").toUpperCase();
      return em.startsWith(`${currentYear}_`);
    });

    const nextCount = existingApplicantMatches.length + 1;
    const sequencePad = String(nextCount).padStart(3, "0");
    const generatedEmail = `${currentYear}_${progCode}${sequencePad}@psu.palawan.edu.ph`.toLowerCase();

    const fullName =
      formatUserFullName({
        prefixTitle: formData.prefixTitle,
        firstName: formData.firstName,
        middleName: formData.middleName,
        lastName: formData.lastName,
        nameExtension: formData.nameExtension,
        suffixTitle: formData.suffixTitle,
      }) ||
      `${formData.firstName} ${formData.middleName ? formData.middleName + " " : ""}${formData.lastName}`.trim();
    
    // Generate clean student id number for future use (YYYY-##-####)
    const trackCode = getProgramTrackCode(formData.firstPriorityProgramId);
    const studentIdNo = `${currentYear}-${trackCode}-${String(1000 + nextCount).padStart(4, "0")}`;

    const newApplicant: User = {
      id: "usr_app_" + Math.random().toString(36).substring(2, 9),
      name: fullName || "ETEEAP Applicant",
      prefixTitle: formData.prefixTitle || null,
      firstName: formData.firstName || null,
      middleName: formData.middleName || null,
      lastName: formData.lastName || null,
      nameExtension: formData.nameExtension || null,
      suffixTitle: formData.suffixTitle || null,
      email: generatedEmail,
      applicantEmail: generatedEmail,
      role: "STUDENT",
      phone: formData.telephoneNo || null,
      department: "ETEEAP Candidate Applicant",
      enrollmentStatus: "APPLICANT",
      programId: formData.firstPriorityProgramId || null,
      studentIdNumber: studentIdNo,
      password: null, // Password will be set by ETEEAP Director or Office Staff
      isApproved: false,
      passwordSet: false,
      applicationData: formData,
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
      createdAt: new Date().toISOString(),
    };

    store.users.unshift(newApplicant);

    // Initialize 10 standard requirements for this applicant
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
        studentId: newApplicant.id,
        documentType: docType,
        documentName: `${docType.toLowerCase().replace(/_/g, "-")}-document.pdf`,
        fileUrl: `/uploads/${newApplicant.id}/${docType.toLowerCase()}.pdf`,
        status: "PENDING",
        remarks: "Pending verification by Admissions Secretariat.",
        uploadedAt: new Date().toISOString(),
        verifiedAt: null,
      });
    });

    return { user: newApplicant, generatedEmail };
  },

  getApplicants: async (filter?: "PENDING" | "APPROVED" | "ALL"): Promise<User[]> => {
    let applicants = store.users.filter(
      (u) => u.role === "STUDENT" && (u.enrollmentStatus === "APPLICANT" || !!u.applicantEmail || !!u.applicationData)
    );

    if (filter === "PENDING") {
      applicants = applicants.filter((u) => !u.isApproved || !u.passwordSet);
    } else if (filter === "APPROVED") {
      applicants = applicants.filter((u) => u.isApproved && u.passwordSet);
    }

    return applicants;
  },

  approveApplicantAndSetPassword: async (
    applicantId: string,
    password: string
  ): Promise<User> => {
    const user = store.users.find((u) => u.id === applicantId);
    if (!user) throw new Error("Applicant not found");

    user.password = password;
    user.passwordSet = true;
    user.isApproved = true;
    if (!user.enrollmentStatus || user.enrollmentStatus === "APPLICANT") {
      user.enrollmentStatus = "FOR_INTERVIEW";
    }
    user.updatedAt = new Date().toISOString();

    return user;
  },

  deleteUser: async (id: string): Promise<boolean> => {
    const prevLen = store.users.length;
    store.users = store.users.filter((u) => u.id !== id);
    return store.users.length < prevLen;
  },

  // Programs & Courses
  getPrograms: async (): Promise<Program[]> => {
    return store.programs.map((p) => {
      const progCourses = store.courses.filter((c) => c.programId === p.id);
      const calculatedUnits = progCourses.reduce((sum, c) => sum + (c.units || 0), 0);
      return {
        ...p,
        totalUnits: calculatedUnits > 0 ? calculatedUnits : p.totalUnits,
      };
    });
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

    // Keep program totalUnits in sync with sum of curriculum course units
    const prog = store.programs.find((p) => p.id === courseData.programId);
    if (prog) {
      const progCourses = store.courses.filter((c) => c.programId === prog.id);
      prog.totalUnits = progCourses.reduce((sum, c) => sum + (c.units || 0), 0);
    }

    return newCourse;
  },

  updateCourse: async (id: string, updates: Partial<Course>): Promise<Course | null> => {
    const course = store.courses.find((c) => c.id === id);
    if (!course) return null;
    Object.assign(course, updates);

    if (updates.programId || updates.units !== undefined) {
      const progId = updates.programId || course.programId;
      const prog = store.programs.find((p) => p.id === progId);
      if (prog) {
        const progCourses = store.courses.filter((c) => c.programId === prog.id);
        prog.totalUnits = progCourses.reduce((sum, c) => sum + (c.units || 0), 0);
      }
    }

    return course;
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
        room: "Google Classroom",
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
      googleClassroomUrl: schedData.googleClassroomUrl || null,
    };
    store.schedules.push(newSchedule);
    return newSchedule;
  },

  updateSchedule: async (
    scheduleId: string,
    updateData: Partial<Schedule>
  ): Promise<Schedule> => {
    const sched = store.schedules.find((s) => s.id === scheduleId);
    if (!sched) throw new Error("Schedule not found");
    Object.assign(sched, updateData);
    return sched;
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
      const existing = store.requirements.filter((r) => r.studentId === studentId);
      if (existing.length > 0) return existing;

      // Auto-populate 10 CHED requirements if student exists
      const student = store.users.find((u) => u.id === studentId);
      if (student) {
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
        const isAdvanced = [
          "FOR_INTERVIEW",
          "FOR_ASSESSMENT",
          "ASSESSMENT",
          "COR_PAYMENT_PENDING",
          "ENROLLED",
          "GRADUATED",
        ].includes(student.enrollmentStatus || "");

        const newReqs: ApplicationRequirement[] = docTypes.map((docType) => ({
          id: `req_${student.id}_${docType.toLowerCase()}`,
          studentId: student.id,
          documentType: docType,
          documentName: `${student.name.replace(/[^a-zA-Z0-9]/g, "_")}_${docType.toLowerCase().replace(/_/g, "-")}.pdf`,
          fileUrl: `/uploads/${student.id}/${docType.toLowerCase()}.pdf`,
          status: isAdvanced ? "APPROVED" : "PENDING",
          remarks: isAdvanced
            ? "Authenticated with certified true copy."
            : "Pending secretariat review.",
          uploadedAt: student.createdAt || new Date().toISOString(),
          verifiedAt: isAdvanced ? new Date().toISOString() : null,
        }));
        store.requirements.push(...newReqs);
        return newReqs;
      }
      return [];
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

    // When all 10 requirements of this candidate are APPROVED, update status to FOR_INTERVIEW
    const studentReqs = store.requirements.filter((r) => r.studentId === item.studentId);
    if (studentReqs.length >= 10 && studentReqs.every((r) => r.status === "APPROVED")) {
      const student = store.users.find((u) => u.id === item.studentId);
      if (
        student &&
        (!student.enrollmentStatus ||
          student.enrollmentStatus === "APPLICANT" ||
          student.enrollmentStatus === "DOCUMENT_VERIFICATION")
      ) {
        student.enrollmentStatus = "FOR_INTERVIEW";
        student.updatedAt = new Date().toISOString();
      }
    }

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
        schedule: sched ? { ...sched, room: "Google Classroom", course, teacher, block } : undefined,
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
