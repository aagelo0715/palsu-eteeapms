import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyGraduationAudit } from "@/lib/business-logic";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");

    if (!studentId) {
      return NextResponse.json({ error: "studentId is required" }, { status: 400 });
    }

    const student = await db.getUserById(studentId);
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const programs = await db.getPrograms();
    const studentProgram =
      programs.find((p) => p.id === student.programId) || programs[0];

    const courses = await db.getCourses(studentProgram.id);
    const assessments = await db.getAssessments(student.id);
    const studentSchedules = await db.getStudentSchedules(student.id);

    const auditResult = verifyGraduationAudit(
      student,
      studentProgram,
      courses,
      assessments,
      studentSchedules
    );

    return NextResponse.json({ audit: auditResult });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
