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
 * Returns true if a live PostgreSQL database connection string is provided.
 */
export function isPrismaConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(
    url &&
    !url.includes("[PROJECT-REF]") &&
    !url.includes("[YOUR-PASSWORD]") &&
    (url.startsWith("postgres://") || url.startsWith("postgresql://"))
  );
}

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
    if (isPrismaConfigured()) {
      try {
        const where = role ? { role: role as any } : {};
        const list = await prisma.user.findMany({
          where,
          include: { assignedAssessor: true },
          orderBy: { createdAt: "desc" },
        });
        if (list && list.length > 0) {
          return list.map((u) => ({
            id: u.id,
            name: u.name,
            prefixTitle: u.prefixTitle,
            firstName: u.firstName,
            middleName: u.middleName,
            lastName: u.lastName,
            nameExtension: u.nameExtension,
            suffixTitle: u.suffixTitle,
            email: u.email,
            role: u.role as Role,
            avatar: u.avatar,
            phone: u.phone,
            department: u.department,
            enrollmentStatus: u.enrollmentStatus as any,
            corReceiptNo: u.corReceiptNo,
            corPaidAmount: u.corPaidAmount,
            corPaidDate: u.corPaidDate ? u.corPaidDate.toISOString() : null,
            programId: u.programId,
            studentIdNumber: u.studentIdNumber,
            isApproved: u.isApproved,
            passwordSet: u.passwordSet,
            applicantEmail: u.applicantEmail,
            applicationData: u.applicationData as any,
            assignedAssessorId: u.assignedAssessorId,
            assignedAssessor: u.assignedAssessor ? (u.assignedAssessor as any) : null,
            createdAt: u.createdAt.toISOString(),
            updatedAt: u.updatedAt.toISOString(),
          }));
        }
      } catch (e) {
        console.warn("[db.getUsers] Prisma query failed, using in-memory store:", e);
      }
    }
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
    if (isPrismaConfigured()) {
      try {
        const u = await prisma.user.findUnique({
          where: { id },
          include: { assignedAssessor: true },
        });
        if (u) {
          return {
            id: u.id,
            name: u.name,
            prefixTitle: u.prefixTitle,
            firstName: u.firstName,
            middleName: u.middleName,
            lastName: u.lastName,
            nameExtension: u.nameExtension,
            suffixTitle: u.suffixTitle,
            email: u.email,
            role: u.role as Role,
            avatar: u.avatar,
            phone: u.phone,
            department: u.department,
            enrollmentStatus: u.enrollmentStatus as any,
            corReceiptNo: u.corReceiptNo,
            corPaidAmount: u.corPaidAmount,
            corPaidDate: u.corPaidDate ? u.corPaidDate.toISOString() : null,
            programId: u.programId,
            studentIdNumber: u.studentIdNumber,
            isApproved: u.isApproved,
            passwordSet: u.passwordSet,
            applicantEmail: u.applicantEmail,
            applicationData: u.applicationData as any,
            assignedAssessorId: u.assignedAssessorId,
            assignedAssessor: u.assignedAssessor ? (u.assignedAssessor as any) : null,
            createdAt: u.createdAt.toISOString(),
            updatedAt: u.updatedAt.toISOString(),
          };
        }
      } catch (e) {
        console.warn("[db.getUserById] Prisma query failed, using in-memory store:", e);
      }
    }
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
    if (isPrismaConfigured()) {
      try {
        const list = await prisma.program.findMany({
          include: { courses: true },
          orderBy: { code: "asc" },
        });
        if (list && list.length > 0) {
          return list.map((p) => {
            const calculatedUnits = p.courses.reduce((sum, c) => sum + (c.units || 0), 0);
            return {
              id: p.id,
              code: p.code,
              title: p.title,
              description: p.description,
              totalUnits: calculatedUnits > 0 ? calculatedUnits : p.totalUnits,
            };
          });
        }
      } catch (e) {
        console.warn("[db.getPrograms] Prisma query failed, using in-memory store:", e);
      }
    }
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
    if (isPrismaConfigured()) {
      try {
        const created = await prisma.program.create({
          data: {
            code: progData.code,
            title: progData.title,
            description: progData.description || null,
            totalUnits: progData.totalUnits,
          },
        });
        return {
          id: created.id,
          code: created.code,
          title: created.title,
          description: created.description,
          totalUnits: created.totalUnits,
        };
      } catch (e) {
        console.warn("[db.createProgram] Prisma create failed, saving to in-memory store:", e);
      }
    }
    const newProg: Program = {
      id: "prog_" + Math.random().toString(36).substring(2, 9),
      ...progData,
    };
    store.programs.push(newProg);
    return newProg;
  },

  getCourses: async (programId?: string): Promise<Course[]> => {
    if (isPrismaConfigured()) {
      try {
        const where = programId ? { programId } : {};
        const list = await prisma.course.findMany({
          where,
          include: { prerequisiteCourse: true },
          orderBy: { code: "asc" },
        });
        if (list && list.length > 0) {
          return list.map((c) => ({
            id: c.id,
            programId: c.programId,
            code: c.code,
            title: c.title,
            units: c.units,
            prerequisiteCourseId: c.prerequisiteCourseId,
            prerequisiteCourse: c.prerequisiteCourse
              ? {
                  id: c.prerequisiteCourse.id,
                  programId: c.prerequisiteCourse.programId,
                  code: c.prerequisiteCourse.code,
                  title: c.prerequisiteCourse.title,
                  units: c.prerequisiteCourse.units,
                }
              : null,
          }));
        }
      } catch (e) {
        console.warn("[db.getCourses] Prisma query failed, using in-memory store:", e);
      }
    }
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
    if (isPrismaConfigured()) {
      try {
        const list = await prisma.academicYear.findMany({
          orderBy: { createdAt: "desc" },
        });
        if (list && list.length > 0) {
          return list.map((ay) => ({
            id: ay.id,
            label: ay.label,
            isActive: ay.isActive,
          }));
        }
      } catch (e) {
        console.warn("[db.getAcademicYears] Prisma fallback to memory:", e);
      }
    }
    return store.academicYears;
  },

  getSubjectBlocks: async (academicYearId?: string): Promise<SubjectBlock[]> => {
    if (isPrismaConfigured()) {
      try {
        const where = academicYearId ? { academicYearId } : {};
        const list = await prisma.subjectBlock.findMany({
          where,
          orderBy: { blockNumber: "asc" },
        });
        if (list && list.length > 0) {
          return list.map((b) => ({
            id: b.id,
            academicYearId: b.academicYearId,
            blockNumber: b.blockNumber,
            startDate: b.startDate.toISOString(),
            endDate: b.endDate.toISOString(),
            maxSubjects: b.maxSubjects,
            gradingDeadline: b.gradingDeadline.toISOString(),
          }));
        }
      } catch (e) {
        console.warn("[db.getSubjectBlocks] Prisma fallback to memory:", e);
      }
    }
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
    if (isPrismaConfigured()) {
      try {
        const where = blockId ? { blockId } : {};
        const list = await prisma.schedule.findMany({
          where,
          include: {
            course: true,
            teacher: true,
            block: true,
            studentSchedules: true,
          },
          orderBy: [{ blockId: "asc" }, { dayOfWeek: "asc" }, { startTime: "asc" }],
        });
        if (list && list.length > 0) {
          return list.map((s) => ({
            id: s.id,
            courseId: s.courseId,
            blockId: s.blockId,
            dayOfWeek: s.dayOfWeek,
            startTime: s.startTime,
            endTime: s.endTime,
            teacherId: s.teacherId,
            maxCapacity: s.maxCapacity,
            room: s.room || "Google Classroom",
            section: s.section,
            googleClassroomUrl: s.googleClassroomUrl,
            course: s.course
              ? {
                  id: s.course.id,
                  programId: s.course.programId,
                  code: s.course.code,
                  title: s.course.title,
                  units: s.course.units,
                }
              : undefined,
            teacher: s.teacher ? (s.teacher as any) : null,
            block: s.block
              ? {
                  id: s.block.id,
                  academicYearId: s.block.academicYearId,
                  blockNumber: s.block.blockNumber,
                  startDate: s.block.startDate.toISOString(),
                  endDate: s.block.endDate.toISOString(),
                  maxSubjects: s.block.maxSubjects,
                  gradingDeadline: s.block.gradingDeadline.toISOString(),
                }
              : undefined,
            enrolledCount: s.studentSchedules?.length || 0,
          }));
        }
      } catch (e) {
        console.warn("[db.getSchedules] Prisma fallback to memory:", e);
      }
    }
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
    if (isPrismaConfigured()) {
      try {
        const where = studentId ? { studentId } : {};
        const list = await prisma.applicationRequirement.findMany({
          where,
          orderBy: { uploadedAt: "desc" },
        });
        if (list && list.length > 0) {
          return list.map((r) => ({
            id: r.id,
            studentId: r.studentId,
            documentType: r.documentType,
            documentName: r.documentName || "document.pdf",
            fileUrl: r.fileUrl,
            status: r.status as RequirementStatus,
            remarks: r.remarks,
            uploadedAt: r.uploadedAt.toISOString(),
            verifiedAt: r.verifiedAt ? r.verifiedAt.toISOString() : null,
          }));
        }
      } catch (e) {
        console.warn("[db.getRequirements] Prisma fallback to memory:", e);
      }
    }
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
    if (isPrismaConfigured()) {
      try {
        const where = studentId ? { studentId } : {};
        const list = await prisma.subjectAssessment.findMany({
          where,
          include: { course: true, assessor: true },
          orderBy: { assessedAt: "desc" },
        });
        if (list && list.length > 0) {
          return list.map((a) => {
            let creditSource = "WORK_PORTFOLIO";
            const text = ((a.basisExperience || "") + " " + (a.course?.code || "")).toLowerCase();
            if (text.includes("tor") || text.includes("transcript") || text.includes("transfer")) {
              creditSource = "PREVIOUS_TOR";
            }
            return {
              id: a.id,
              studentId: a.studentId,
              courseId: a.courseId,
              assessorId: a.assessorId,
              status: a.status as AssessmentStatus,
              creditSource,
              basisExperience: a.basisExperience,
              grade: a.grade,
              assessedAt: a.assessedAt ? a.assessedAt.toISOString() : null,
              course: a.course
                ? {
                    id: a.course.id,
                    programId: a.course.programId,
                    code: a.course.code,
                    title: a.course.title,
                    units: a.course.units,
                  }
                : undefined,
              assessor: a.assessor ? (a.assessor as any) : null,
            };
          });
        }
      } catch (e) {
        console.warn("[db.getAssessments] Prisma fallback to memory:", e);
      }
    }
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
    if (isPrismaConfigured()) {
      try {
        const where = studentId ? { studentId } : {};
        const list = await prisma.studentSchedule.findMany({
          where,
          include: {
            schedule: {
              include: { course: true, teacher: true, block: true },
            },
            student: true,
          },
          orderBy: { createdAt: "desc" },
        });
        if (list && list.length > 0) {
          return list.map((ss) => ({
            id: ss.id,
            studentId: ss.studentId,
            scheduleId: ss.scheduleId,
            directorApproved: ss.directorApproved,
            teacherAdmitted: ss.teacherAdmitted,
            grade: ss.grade,
            passed: ss.passed,
            createdAt: ss.createdAt.toISOString(),
            student: ss.student ? (ss.student as any) : undefined,
            schedule: ss.schedule
              ? {
                  id: ss.schedule.id,
                  courseId: ss.schedule.courseId,
                  blockId: ss.schedule.blockId,
                  dayOfWeek: ss.schedule.dayOfWeek,
                  startTime: ss.schedule.startTime,
                  endTime: ss.schedule.endTime,
                  teacherId: ss.schedule.teacherId,
                  maxCapacity: ss.schedule.maxCapacity,
                  room: ss.schedule.room || "Google Classroom",
                  section: ss.schedule.section,
                  googleClassroomUrl: ss.schedule.googleClassroomUrl,
                  course: ss.schedule.course
                    ? {
                        id: ss.schedule.course.id,
                        programId: ss.schedule.course.programId,
                        code: ss.schedule.course.code,
                        title: ss.schedule.course.title,
                        units: ss.schedule.course.units,
                      }
                    : undefined,
                  teacher: ss.schedule.teacher ? (ss.schedule.teacher as any) : null,
                  block: ss.schedule.block
                    ? {
                        id: ss.schedule.block.id,
                        academicYearId: ss.schedule.block.academicYearId,
                        blockNumber: ss.schedule.block.blockNumber,
                        startDate: ss.schedule.block.startDate.toISOString(),
                        endDate: ss.schedule.block.endDate.toISOString(),
                        maxSubjects: ss.schedule.block.maxSubjects,
                        gradingDeadline: ss.schedule.block.gradingDeadline.toISOString(),
                      }
                    : undefined,
                }
              : undefined,
          }));
        }
      } catch (e) {
        console.warn("[db.getStudentSchedules] Prisma fallback to memory:", e);
      }
    }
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
