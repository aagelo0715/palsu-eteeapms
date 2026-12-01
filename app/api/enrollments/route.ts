import { readJson } from "@/lib/auth/http";
import { requireRole, ALL_ROLES } from "@/lib/auth/rbac";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  detectScheduleConflict,
  checkPrerequisites,
} from "@/lib/business-logic";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = requireRole(req, ALL_ROLES);
  if (auth instanceof Response) return auth;
  try {
    const { searchParams } = new URL(req.url);
    const reqStudent = searchParams.get("studentId") || undefined;
    if (auth.role === "STUDENT" && reqStudent && reqStudent !== auth.user.id) return NextResponse.json({ error: "Forbidden: you may only access your own records." }, { status: 403 });
    const studentId = auth.role === "STUDENT" ? auth.user.id : reqStudent;
    const enrollments = await db.getStudentSchedules(studentId);
    return NextResponse.json({ enrollments });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "OFFICE_STAFF", "STUDENT"]);
  if (auth instanceof Response) return auth;
  try {
    const parsed = await readJson(req);
    if (parsed instanceof Response) return parsed;
    const body = parsed.body;
    const { studentId, scheduleId } = body;
    if (typeof studentId !== "string" || typeof scheduleId !== "string") {
      return NextResponse.json({ error: "studentId and scheduleId are required" }, { status: 400 });
    }
    if (auth.role === "STUDENT" && studentId !== auth.user.id) return NextResponse.json({ error: "Forbidden: you may only access your own records." }, { status: 403 });

    if (!studentId || !scheduleId) {
      return NextResponse.json(
        { error: "studentId and scheduleId are required" },
        { status: 400 }
      );
    }

    // 0. ENROLLMENT GUARD: Students are only able to select class schedules after enrolled
    const student = await db.getUserById(studentId);
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    if (student.enrollmentStatus !== "ENROLLED") {
      return NextResponse.json(
        {
          error: `Schedule selection is locked. Only officially ENROLLED students can select class schedules. Current status: ${student.enrollmentStatus || "APPLICANT"}.`,
          code: "NOT_ENROLLED",
        },
        { status: 403 }
      );
    }

    // 1. Fetch candidate schedule
    const allSchedules = await db.getSchedules();
    const candidateSchedule = allSchedules.find((s) => s.id === scheduleId);
    if (!candidateSchedule) {
      return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
    }

    // 2. Fetch courses, assessments, and existing student schedules
    const allCourses = await db.getCourses();
    const targetCourse = allCourses.find((c) => c.id === candidateSchedule.courseId);
    if (!targetCourse) {
      return NextResponse.json({ error: "Associated course not found" }, { status: 404 });
    }

    const studentAssessments = await db.getAssessments(studentId);
    const existingEnrollments = await db.getStudentSchedules(studentId);

    // Check if targetCourse is already CREDITED via prior learning / TOR
    const isCredited = studentAssessments.some(
      (a) => a.courseId === targetCourse.id && a.status === "CREDITED"
    );
    if (isCredited) {
      return NextResponse.json(
        {
          error: `Cannot register for ${targetCourse.code}. This subject has already been CREDITED to you via recognized prior learning / TOR equivalency.`,
          code: "ALREADY_CREDITED",
        },
        { status: 400 }
      );
    }

    // Check if targetCourse is already PASSED
    const isAlreadyPassed = existingEnrollments.some(
      (e) => e.schedule?.courseId === targetCourse.id && e.passed
    );
    if (isAlreadyPassed) {
      return NextResponse.json(
        {
          error: `Cannot register for ${targetCourse.code}. You have already completed and passed this subject.`,
          code: "ALREADY_PASSED",
        },
        { status: 400 }
      );
    }

    // Check if already registered in this exact schedule
    const alreadyEnrolled = existingEnrollments.some(
      (e) => e.scheduleId === scheduleId
    );
    if (alreadyEnrolled) {
      return NextResponse.json(
        { error: "You are already registered for this schedule slot." },
        { status: 400 }
      );
    }

    // Check if already enrolled in the SAME course in another schedule slot
    const sameCourseEnrolled = existingEnrollments.some(
      (e) => e.schedule?.courseId === targetCourse.id
    );
    if (sameCourseEnrolled) {
      return NextResponse.json(
        { error: `You are already enrolled in ${targetCourse.code} in another section.` },
        { status: 400 }
      );
    }

    // 3. PREREQUISITE GUARD: Check if course prerequisite is satisfied
    const prereqCheck = checkPrerequisites(
      targetCourse,
      allCourses,
      studentAssessments,
      existingEnrollments
    );

    if (!prereqCheck.isSatisfied) {
      return NextResponse.json(
        {
          error: prereqCheck.reason,
          code: "PREREQUISITE_UNSATISFIED",
          details: prereqCheck,
        },
        { status: 400 }
      );
    }

    // 4. CONFLICT DETECTOR: Server-side validation rejecting schedule collisions
    // (Start_A < End_B AND Start_B < End_A) on matching day
    const existingEnrolledSchedules = existingEnrollments
      .map((e) => e.schedule)
      .filter((s): s is NonNullable<typeof s> => !!s);

    const conflictCheck = detectScheduleConflict(
      candidateSchedule,
      existingEnrolledSchedules
    );

    if (conflictCheck.hasConflict) {
      return NextResponse.json(
        {
          error: conflictCheck.reason,
          code: "SCHEDULE_COLLISION",
          details: conflictCheck,
        },
        { status: 409 } // 409 Conflict
      );
    }

    // 5. Check Block Max Subjects limit
    const blockEnrollments = existingEnrollments.filter(
      (e) => e.schedule?.blockId === candidateSchedule.blockId
    );
    const maxAllowed = candidateSchedule.block?.maxSubjects || 5;
    if (blockEnrollments.length >= maxAllowed) {
      return NextResponse.json(
        {
          error: `Maximum subject limit reached for this block (${maxAllowed} subjects max).`,
          code: "BLOCK_LIMIT_REACHED",
        },
        { status: 400 }
      );
    }

    // 6. Create StudentSchedule in PENDING status (Two-Key admission engine)
    const newEnrollment = await db.enrollStudentSchedule(studentId, scheduleId);

    return NextResponse.json({
      success: true,
      enrollment: newEnrollment,
      message: "Schedule slot reserved! Awaiting Director Approval and Faculty Admission.",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "OFFICE_STAFF", "STUDENT"]);
  if (auth instanceof Response) return auth;
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");
    const scheduleId = searchParams.get("scheduleId");
    if (auth.role === "STUDENT" && studentId !== auth.user.id) return NextResponse.json({ error: "Forbidden: you may only access your own records." }, { status: 403 });

    if (!studentId || !scheduleId) {
      return NextResponse.json(
        { error: "studentId and scheduleId are required" },
        { status: 400 }
      );
    }

    await db.removeStudentSchedule(studentId, scheduleId);
    return NextResponse.json({ success: true, message: "Course schedule dropped." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
