import { readJson } from "@/lib/auth/http";
import { requireRole, ALL_ROLES } from "@/lib/auth/rbac";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit-log";
import { Role, Course } from "@/lib/types";

export const dynamic = "force-dynamic";

// Valid Philippine collegiate grade scale
const VALID_GRADES = new Set([
  "1.00", "1.25", "1.50", "1.75", "2.00", "2.25", "2.50", "2.75", "3.00", "P"
]);

interface AssessmentItemPayload {
  studentId: string;
  courseId: string;
  status: "CREDITED" | "TO_TAKE" | "PENDING";
  assessorId?: string | null;
  creditSource?: "WORK_PORTFOLIO" | "PREVIOUS_TOR" | "PROFESSIONAL_CERT" | null;
  basisExperience?: string | null;
  grade?: string | null;
}

/**
 * Validates a single course equivalency record
 */
function validateAssessmentItem(item: AssessmentItemPayload): { valid: boolean; error?: string } {
  if (!item.studentId || !item.courseId || !item.status) {
    return { valid: false, error: "Missing required fields: studentId, courseId, and status are mandatory." };
  }

  if (!["CREDITED", "TO_TAKE", "PENDING"].includes(item.status)) {
    return { valid: false, error: `Invalid status '${item.status}'. Must be CREDITED, TO_TAKE, or PENDING.` };
  }

  if (item.status === "CREDITED") {
    // 1. Mandatory Competency Justification
    if (!item.basisExperience || item.basisExperience.trim().length < 15) {
      return {
        valid: false,
        error: "Accreditation justification required: When crediting a course, 'basisExperience' must cite experiential evidence (min 15 chars)."
      };
    }

    // 2. Grade Validation
    if (item.grade && !VALID_GRADES.has(item.grade.trim())) {
      return {
        valid: false,
        error: `Invalid grade '${item.grade}'. Must conform to Philippine collegiate scale (1.00 - 3.00 in 0.25 steps, or 'P').`
      };
    }
  }

  return { valid: true };
}

export async function GET(req: Request) {
  const auth = requireRole(req, ALL_ROLES);
  if (auth instanceof Response) return auth;
  try {
    const { searchParams } = new URL(req.url);
    const reqStudent = searchParams.get("studentId") || undefined;
    if (auth.role === "STUDENT" && reqStudent && reqStudent !== auth.user.id) return NextResponse.json({ error: "Forbidden: you may only access your own records." }, { status: 403 });
    const studentId = auth.role === "STUDENT" ? auth.user.id : reqStudent;
    
    const assessments = await db.getAssessments(studentId);

    // Compute student aggregate metrics if studentId is provided
    let metrics = null;
    if (studentId) {
      const student = await db.getUserById(studentId);
      const allPrograms = await db.getPrograms();
      const studentProgram = student?.programId
        ? allPrograms.find((p) => p.id === student.programId) || null
        : null;
      const programCourses: Course[] = student?.programId
        ? await db.getCourses(student.programId)
        : [];

      const totalCurriculumUnits = programCourses.reduce(
        (sum: number, c: Course) => sum + (c.units || 0),
        0
      );
      const creditedCourseIds = new Set(
        assessments
          .filter((a) => a.studentId === studentId && a.status === "CREDITED")
          .map((a) => a.courseId)
      );

      const creditedUnits = programCourses
        .filter((c: Course) => creditedCourseIds.has(c.id))
        .reduce((sum: number, c: Course) => sum + (c.units || 0), 0);

      const requiredUnits =
        totalCurriculumUnits > 0
          ? totalCurriculumUnits
          : studentProgram?.totalUnits || 120;
      const remainingUnits = Math.max(0, requiredUnits - creditedUnits);
      const creditPercentage =
        requiredUnits > 0
          ? Math.round((creditedUnits / requiredUnits) * 100)
          : 0;

      metrics = {
        totalRequiredUnits: requiredUnits,
        creditedUnits,
        remainingUnits,
        creditPercentage,
      };
    }

    return NextResponse.json({ assessments, metrics });
  } catch (error: any) {
    console.error("[GET_ASSESSMENTS_ERROR]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "TEACHER"]);
  if (auth instanceof Response) return auth;
  try {
    // Role-based security check via verified session
    const actorRole = auth.role;
    const sessionUserId = auth.user.id;

    if (actorRole !== "ETEEAP_DIRECTOR" && actorRole !== "TEACHER" && actorRole !== "SYSTEM_ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Only ETEEAP Assessors, Directors, or System Admins may evaluate competencies." },
        { status: 403 }
      );
    }

    const parsed = await readJson(req);
    if (parsed instanceof Response) return parsed;
    const body = parsed.body;
    const items: AssessmentItemPayload[] = Array.isArray(body.assessments)
      ? body.assessments
      : [body];

    if (items.length === 0) {
      return NextResponse.json({ error: "Payload must contain at least one assessment item." }, { status: 400 });
    }

    const savedRecords = [];
    const validationErrors = [];

    for (const item of items) {
      const validation = validateAssessmentItem(item);
      if (!validation.valid) {
        validationErrors.push({ courseId: item.courseId, error: validation.error });
        continue;
      }

      // Default assessor to session actor if omitted
      const effectiveAssessorId = item.assessorId || sessionUserId;

      const record = await db.upsertAssessment({
        studentId: item.studentId,
        courseId: item.courseId,
        assessorId: effectiveAssessorId,
        status: item.status,
        creditSource: item.creditSource || (item.status === "CREDITED" ? "WORK_PORTFOLIO" : null),
        basisExperience: item.basisExperience || null,
        grade: item.status === "CREDITED" ? (item.grade || "CREDITED") : null,
      });

      savedRecords.push(record);
    }

    if (savedRecords.length === 0 && validationErrors.length > 0) {
      return NextResponse.json(
        { success: false, errors: validationErrors },
        { status: 422 }
      );
    }

    recordAuditLog({
      actorId: auth.user.id,
      actor: `${auth.user.name} (${auth.role})`,
      actorRole: auth.role,
      category: "ASSESSMENT",
      action: "COMPETENCY_ASSESSMENT_SAVED",
      targetId: savedRecords[0]?.studentId || null,
      details: `Recorded competency equivalency evaluation for ${savedRecords.length} course(s).`,
      status: "SUCCESS",
    });

    return NextResponse.json({
      success: true,
      processedCount: savedRecords.length,
      assessment: savedRecords[0] || null,
      assessments: savedRecords,
      warnings: validationErrors.length > 0 ? validationErrors : undefined,
      message: `Equivalency evaluation successfully recorded for ${savedRecords.length} course(s).`,
    });
  } catch (error: any) {
    console.error("[POST_ASSESSMENT_ERROR]:", error);
    return NextResponse.json(
      { error: "Failed to process competency assessment.", details: error.message },
      { status: 500 }
    );
  }
}
