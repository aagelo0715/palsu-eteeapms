import { readJson } from "@/lib/auth/http";
import { requireRole } from "@/lib/auth/rbac";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { canTeacherSubmitGrades } from "@/lib/business-logic";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "TEACHER"]);
  if (auth instanceof Response) return auth;
  try {
    const parsed = await readJson(req);
    if (parsed instanceof Response) return parsed;
    const body = parsed.body;
    const { studentScheduleId, grade, bypassDeadline, grades } = body;

    // Batch grading support
    if (Array.isArray(grades) && grades.length > 0) {
      const allEnrollments = await db.getStudentSchedules();
      const updatedList = [];

      for (const item of grades) {
        if (!item.studentScheduleId || item.grade === undefined) continue;
        const enrollment = allEnrollments.find((e) => e.id === item.studentScheduleId);
        if (!enrollment) continue;
        if (auth.role === "TEACHER" && enrollment.schedule?.teacherId !== auth.user.id) {
          return NextResponse.json({ error: "Forbidden: you may only grade your own schedules." }, { status: 403 });
        }

        if (enrollment.schedule?.block?.gradingDeadline && !bypassDeadline) {
          const deadlineCheck = canTeacherSubmitGrades(
            enrollment.schedule.block.gradingDeadline
          );
          if (!deadlineCheck.allowed) {
            return NextResponse.json(
              {
                error: `Grading deadline expired for ${enrollment.schedule.course?.code || "subject"}`,
                code: "GRADING_DEADLINE_EXPIRED",
                details: deadlineCheck,
              },
              { status: 403 }
            );
          }
        }

        const updated = await db.submitGrade(item.studentScheduleId, item.grade);
        updatedList.push(updated);
      }

      return NextResponse.json({
        success: true,
        count: updatedList.length,
        enrollments: updatedList,
        message: `Successfully saved ${updatedList.length} candidate grades!`,
      });
    }

    if (!studentScheduleId || grade === undefined) {
      return NextResponse.json(
        { error: "studentScheduleId and grade are required" },
        { status: 400 }
      );
    }

    // 1. Fetch enrollment to get schedule and block
    const allEnrollments = await db.getStudentSchedules();
    const enrollment = allEnrollments.find((e) => e.id === studentScheduleId);
    if (!enrollment) {
      return NextResponse.json({ error: "Enrollment record not found" }, { status: 404 });
    }
    if (auth.role === "TEACHER" && enrollment.schedule?.teacherId !== auth.user.id) {
      return NextResponse.json({ error: "Forbidden: you may only grade your own schedules." }, { status: 403 });
    }

    // 2. Enforce grading deadline based on block
    if (enrollment.schedule?.block?.gradingDeadline && !bypassDeadline) {
      const deadlineCheck = canTeacherSubmitGrades(
        enrollment.schedule.block.gradingDeadline
      );

      if (!deadlineCheck.allowed) {
        return NextResponse.json(
          {
            error: deadlineCheck.message,
            code: "GRADING_DEADLINE_EXPIRED",
            details: deadlineCheck,
          },
          { status: 403 }
        );
      }
    }

    const updated = await db.submitGrade(studentScheduleId, grade);

    return NextResponse.json({
      success: true,
      enrollment: updated,
      message: `Grade of ${grade} submitted successfully. Status: ${
        updated.passed ? "PASSED" : "FAILED / CONDITIONAL"
      }`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
