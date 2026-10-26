import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ETEEAP_10_REQUIREMENTS } from "@/lib/business-logic";
import { RequirementStatus, Role } from "@/lib/types";

export const dynamic = "force-dynamic";

interface RequirementUpdateItem {
  id: string;
  status: RequirementStatus;
  remarks?: string;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    let studentId = searchParams.get("studentId") || undefined;

    if (!studentId) {
      const currentUser = await db.getCurrentUser();
      if (currentUser && currentUser.role === "STUDENT") {
        studentId = currentUser.id;
      }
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
  try {
    const body = await req.json();
    const { studentId, documentType, documentName, fileUrl } = body;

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
  try {
    const actorRole = (req.headers.get("x-user-role") as Role) || "OFFICE_STAFF";

    if (actorRole !== "OFFICE_STAFF" && actorRole !== "ETEEAP_DIRECTOR" && actorRole !== "SYSTEM_ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Only Office Staff, Directors, or System Admins can verify candidate documents." },
        { status: 403 }
      );
    }

    const body = await req.json();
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
