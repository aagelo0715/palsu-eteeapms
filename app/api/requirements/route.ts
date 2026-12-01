import { readJson, isSafeFileUrl, UPLOAD_MAX_BODY } from "@/lib/auth/http";
import { requireRole, ALL_ROLES } from "@/lib/auth/rbac";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit-log";
import { ETEEAP_10_REQUIREMENTS } from "@/lib/business-logic";
import { RequirementStatus, Role } from "@/lib/types";

export const dynamic = "force-dynamic";

interface RequirementUpdateItem {
  id: string;
  status: RequirementStatus;
  remarks?: string;
}

export async function GET(req: Request) {
  const auth = requireRole(req, ALL_ROLES);
  if (auth instanceof Response) return auth;
  try {
    const { searchParams } = new URL(req.url);
    let studentId = searchParams.get("studentId") || undefined;

    if (auth.role === "STUDENT") {
      if (studentId && studentId !== auth.user.id) return NextResponse.json({ error: "Forbidden: you may only access your own records." }, { status: 403 });
      studentId = auth.user.id;
    }

    const requirements = await db.getRequirements(studentId);

    // Compute checklist audit statistics if studentId is provided
    let dossierSummary = null;
    if (studentId) {
      const approvedCount = requirements.filter((r) => r.status === "APPROVED").length;
      const rejectedCount = requirements.filter((r) => r.status === "REJECTED").length;
      const pendingCount = requirements.filter((r) => r.status === "PENDING").length;
      const totalMandatory = ETEEAP_10_REQUIREMENTS.length; // 10 CHED items
      const isEligibleForAssessment = approvedCount >= totalMandatory;

      dossierSummary = {
        totalMandatory,
        submittedCount: requirements.length,
        approvedCount,
        rejectedCount,
        pendingCount,
        isEligibleForAssessment,
        completionPercentage: Math.min(100, Math.round((approvedCount / totalMandatory) * 100)),
      };
    }

    return NextResponse.json({
      requirements,
      dossierSummary,
      masterChecklist: ETEEAP_10_REQUIREMENTS,
    });
  } catch (error: any) {
    console.error("[GET_REQUIREMENTS_ERROR]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Candidate uploads or resubmits a requirement document
export async function POST(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "OFFICE_STAFF", "STUDENT"]);
  if (auth instanceof Response) return auth;
  try {
    const parsed = await readJson(req, { maxBytes: UPLOAD_MAX_BODY, longKeys: ["fileUrl"] });
    if (parsed instanceof Response) return parsed;
    const body = parsed.body;
    const { studentId, documentType, documentName, fileUrl } = body;
    if (typeof studentId !== "string" || typeof documentType !== "string" || typeof documentName !== "string" || documentName.length > 255) {
      return NextResponse.json({ error: "studentId, documentType, and documentName are required (documentName max 255 chars)." }, { status: 400 });
    }
    if (!isSafeFileUrl(fileUrl)) {
      return NextResponse.json({ error: "fileUrl must be an /uploads/ path or a PDF/image data URL." }, { status: 400 });
    }
    if (auth.role === "STUDENT" && studentId !== auth.user.id) return NextResponse.json({ error: "Forbidden: you may only access your own records." }, { status: 403 });

    if (!studentId || !documentType || !documentName) {
      return NextResponse.json(
        { error: "studentId, documentType, and documentName are required." },
        { status: 400 }
      );
    }

    // Verify documentType matches registered CHED 10 items
    const isValidType = ETEEAP_10_REQUIREMENTS.some((r) => r.type === documentType);
    if (!isValidType) {
      return NextResponse.json(
        { error: `Invalid documentType '${documentType}'. Must belong to the 10-point CHED requirements list.` },
        { status: 400 }
      );
    }

    const item = await db.uploadRequirement(
      studentId,
      documentType,
      documentName,
      fileUrl || `/uploads/${documentType.toLowerCase()}.pdf`
    );

    recordAuditLog({
      actorId: auth.user.id,
      actor: `${auth.user.name} (${auth.role})`,
      actorRole: auth.role,
      category: "VERIFICATION",
      action: "DOCUMENT_UPLOADED",
      targetId: studentId,
      details: `Uploaded ${documentType} (${documentName}) to ETEEAP digital repository.`,
      status: "INFO",
    });

    return NextResponse.json({
      success: true,
      requirement: item,
      message: "Document successfully uploaded and queued for Office Staff verification.",
    });
  } catch (error: any) {
    console.error("[POST_REQUIREMENT_ERROR]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Office Staff approves or rejects submitted documents
export async function PATCH(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "OFFICE_STAFF"]);
  if (auth instanceof Response) return auth;
  try {
    const actorRole = (req.headers.get("x-user-role") as Role) || "OFFICE_STAFF";

    if (actorRole !== "OFFICE_STAFF" && actorRole !== "ETEEAP_DIRECTOR" && actorRole !== "SYSTEM_ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Only Office Staff, Directors, or System Admins can verify candidate documents." },
        { status: 403 }
      );
    }

    const parsed = await readJson(req);
    if (parsed instanceof Response) return parsed;
    const body = parsed.body;
    const updates: RequirementUpdateItem[] = Array.isArray(body.updates)
      ? body.updates
      : [{ id: body.id, status: body.status, remarks: body.remarks }];

    if (updates.length === 0 || !updates[0].id) {
      return NextResponse.json(
        { error: "Payload must provide 'id' and 'status' or non-empty 'updates' array." },
        { status: 400 }
      );
    }

    const validStatuses: RequirementStatus[] = ["PENDING", "APPROVED", "REJECTED"];
    const results = [];
    const errors = [];

    for (const update of updates) {
      if (!update.id || !update.status) {
        errors.push({ id: update.id, error: "Missing id or status." });
        continue;
      }

      if (!validStatuses.includes(update.status)) {
        errors.push({ id: update.id, error: `Invalid status '${update.status}'. Must be PENDING, APPROVED, or REJECTED.` });
        continue;
      }

      // Mandatory feedback on document rejection
      if (update.status === "REJECTED" && (!update.remarks || update.remarks.trim().length < 10)) {
        errors.push({
          id: update.id,
          error: "Audit Requirement: A descriptive reason (min 10 characters) is required when rejecting a document.",
        });
        continue;
      }

      const updated = await db.updateRequirementStatus(update.id, update.status, update.remarks);
      results.push(updated);
    }

    if (results.length === 0 && errors.length > 0) {
      return NextResponse.json({ success: false, errors }, { status: 422 });
    }

    recordAuditLog({
      actorId: auth.user.id,
      actor: `${auth.user.name} (${auth.role})`,
      actorRole: auth.role,
      category: "VERIFICATION",
      action: "DOCUMENT_VERIFICATION_UPDATED",
      targetId: results[0]?.studentId || null,
      details: `Verified ${results.length} applicant requirement document(s) (${updates.map((u) => u.status).join(", ")}).`,
      status: "SUCCESS",
    });

    return NextResponse.json({
      success: true,
      processedCount: results.length,
      requirements: results,
      warnings: errors.length > 0 ? errors : undefined,
      message: `Successfully updated ${results.length} document verification record(s).`,
    });
  } catch (error: any) {
    console.error("[PATCH_REQUIREMENT_ERROR]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
