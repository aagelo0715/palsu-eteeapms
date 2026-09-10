import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { canTeacherSubmitGrades } from "@/lib/business-logic";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { studentScheduleId, grade, bypassDeadline } = body;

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
