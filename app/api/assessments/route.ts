import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId") || undefined;
    const assessments = await db.getAssessments(studentId);
    return NextResponse.json({ assessments });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      studentId,
      courseId,
      assessorId,
      status,
      creditSource,
      basisExperience,
      grade,
    } = body;

    if (!studentId || !courseId || !status) {
      return NextResponse.json(
        { error: "studentId, courseId, and status are required" },
        { status: 400 }
      );
    }

    const record = await db.upsertAssessment({
      studentId,
      courseId,
      assessorId: assessorId || null,
      status,
      creditSource: creditSource || (status === "CREDITED" ? "WORK_PORTFOLIO" : null),
      basisExperience: basisExperience || null,
      grade: grade || null,
    });

    return NextResponse.json({
      success: true,
      assessment: record,
      message: `Course equivalency recorded as ${status}.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
