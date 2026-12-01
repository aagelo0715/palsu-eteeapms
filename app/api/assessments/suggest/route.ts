import { NextResponse } from "next/server";
import { readJson } from "@/lib/auth/http";
import { requireRole } from "@/lib/auth/rbac";
import { db } from "@/lib/db";
import { generatePlaCompetencySuggestions } from "@/lib/pla-mapper";
import { recordAuditLog } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

/**
 * POST /api/assessments/suggest
 * Rule-based Prior Learning Assessment (PLA) Competency Mapping Engine.
 * Analyzes an applicant's documented experience, trainings, and verified CHED artifacts
 * against curriculum courses and optionally applies high-confidence matches.
 */
export async function POST(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "TEACHER"]);
  if (auth instanceof Response) return auth;

  try {
    const parsed = await readJson(req);
    if (parsed instanceof Response) return parsed;
    const { studentId, applySuggested = false, minConfidence = 65 } = parsed.body as {
      studentId?: string;
      applySuggested?: boolean;
      minConfidence?: number;
    };

    if (!studentId || typeof studentId !== "string") {
      return NextResponse.json({ error: "studentId is required." }, { status: 400 });
    }

    const student = await db.getUserById(studentId);
    if (!student) {
      return NextResponse.json({ error: "Candidate not found." }, { status: 404 });
    }

    const programs = await db.getPrograms();
    const programId = student.programId || programs[0]?.id;
    const courses = programId ? await db.getCourses(programId) : [];
    const requirements = await db.getRequirements(student.id);
    const existingAssessments = await db.getAssessments(student.id);

    const summary = generatePlaCompetencySuggestions(
      student,
      courses,
      requirements,
      existingAssessments
    );

    let appliedCount = 0;
    if (applySuggested) {
      const threshold = typeof minConfidence === "number" ? minConfidence : 65;
      for (const s of summary.suggestions) {
        if (s.recommendedStatus === "CREDITED" && s.confidenceScore >= threshold) {
          await db.upsertAssessment({
            studentId: student.id,
            courseId: s.courseId,
            assessorId: auth.user.id,
            status: "CREDITED",
            creditSource: s.creditSource || "WORK_PORTFOLIO",
            basisExperience: s.suggestedBasis,
            grade: s.suggestedGrade || "1.75",
          });
          appliedCount++;
        }
      }
    }

    recordAuditLog({
      actorId: auth.user.id,
      actor: `${auth.user.name} (${auth.role})`,
      actorRole: auth.role,
      category: "ASSESSMENT",
      action: applySuggested ? "PLA_COMPETENCY_AUTO_APPLIED" : "PLA_COMPETENCY_MAPPED",
      targetId: student.id,
      details: applySuggested
        ? `Auto-applied ${appliedCount} rule-based PLA course credit(s) (${summary.projectedCreditedUnits} units) for ${student.name}.`
        : `Generated ${summary.suggestedCreditedCount} PLA credit suggestions (${summary.projectedCreditedUnits} units) for ${student.name}.`,
      status: "SUCCESS",
    });

    return NextResponse.json({
      success: true,
      appliedCount,
      mapping: summary,
    });
  } catch (error: any) {
    console.error("[POST_PLA_SUGGEST_ERROR]:", error);
    return NextResponse.json(
      { error: "Failed to run PLA competency mapping.", details: error.message },
      { status: 500 }
    );
  }
}
