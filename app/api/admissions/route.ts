import { readJson } from "@/lib/auth/http";
import { requireRole, ALL_ROLES } from "@/lib/auth/rbac";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  evaluateAdmissionStatus,
  validateAdmissionTransition,
  AdmissionAction,
} from "@/lib/business-logic";
import { Role } from "@/lib/types";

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
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "OFFICE_STAFF", "TEACHER"]);
  if (auth instanceof Response) return auth;
  try {
    const parsed = await readJson(req);
    if (parsed instanceof Response) return parsed;
    const body = parsed.body;
    const {
      studentScheduleId,
      studentScheduleIds,
      keyType,
      value,
    } = body;

    // Secure persona resolution: Use verified auth session
    const sessionRole = auth.role;
    const sessionUserId = auth.user.id;

    if (sessionRole === "STUDENT") {
      return NextResponse.json(
        { error: "Forbidden: Candidates cannot manipulate institutional admission keys." },
        { status: 403 }
      );
    }

    // 1. Input Validation
    if (!keyType || (keyType !== "DIRECTOR" && keyType !== "TEACHER") || typeof value !== "boolean") {
      return NextResponse.json(
        { error: "Invalid payload: keyType ('DIRECTOR' | 'TEACHER') and boolean 'value' are required." },
        { status: 400 }
      );
    }

    const targetIds: string[] = Array.isArray(studentScheduleIds) && studentScheduleIds.length > 0
      ? studentScheduleIds
      : studentScheduleId ? [studentScheduleId] : [];

    if (targetIds.length === 0) {
      return NextResponse.json(
        { error: "Target missing: Provide either 'studentScheduleId' or non-empty 'studentScheduleIds'." },
        { status: 400 }
      );
    }

    // Determine semantic action
    let action: AdmissionAction;
    if (keyType === "DIRECTOR") {
      action = value ? "GRANT_KEY_1" : "REVOKE_KEY_1";
    } else {
      action = value ? "GRANT_KEY_2" : "REVOKE_KEY_2";
    }

    const allEnrollments = await db.getStudentSchedules();
    const processedResults = [];
    const rejectionErrors = [];

    // 2. State Validation & Atomic Execution
    for (const id of targetIds) {
      const enrollment = allEnrollments.find((ss) => ss.id === id);
      if (!enrollment) {
        rejectionErrors.push({ id, error: `StudentSchedule record '${id}' not found.` });
        continue;
      }

      // Check teacher assignment match if actor is faculty
      const isAssigned =
        sessionRole === "SYSTEM_ADMIN" ||
        sessionRole === "ETEEAP_DIRECTOR" ||
        (enrollment.schedule && enrollment.schedule.teacherId === sessionUserId);

      const check = validateAdmissionTransition(
        { directorApproved: enrollment.directorApproved, teacherAdmitted: enrollment.teacherAdmitted },
        action,
        sessionRole,
        isAssigned
      );

      if (!check.allowed) {
        rejectionErrors.push({ id, error: check.reason });
        continue;
      }

      // Apply transition to persistence layer
      const updated = await db.updateAdmissionKey(id, keyType, value);

      // If Director revoked Key 1, ensure Key 2 is also revoked for data consistency
      if (action === "REVOKE_KEY_1" && updated.teacherAdmitted) {
        await db.updateAdmissionKey(id, "TEACHER", false);
        updated.teacherAdmitted = false;
      }

      const admissionStatus = evaluateAdmissionStatus(
        updated.directorApproved,
        updated.teacherAdmitted
      );

      processedResults.push({
        id: updated.id,
        studentId: updated.studentId,
        scheduleId: updated.scheduleId,
        directorApproved: updated.directorApproved,
        teacherAdmitted: updated.teacherAdmitted,
        admissionStatus,
      });
    }

    // 3. Response Dispatch
    if (processedResults.length === 0 && rejectionErrors.length > 0) {
      return NextResponse.json(
        { success: false, errors: rejectionErrors },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      count: processedResults.length,
      admitted: processedResults,
      warnings: rejectionErrors.length > 0 ? rejectionErrors : undefined,
      message: `${processedResults.length} enrollment record(s) successfully processed for ${keyType} Key.`
    }, { status: 200 });

  } catch (error: any) {
    console.error("[ADMISSION_ENGINE_ERROR]:", error);
    return NextResponse.json(
      { error: "Internal Server Error during admission clearance.", details: error.message },
      { status: 500 }
    );
  }
}
