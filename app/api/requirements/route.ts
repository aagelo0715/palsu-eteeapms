import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { RequirementStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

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
    return NextResponse.json({ requirements });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Student uploads or submits a requirement document
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { studentId, documentType, documentName, fileUrl } = body;

    if (!studentId || !documentType || !documentName) {
      return NextResponse.json(
        { error: "studentId, documentType, and documentName are required" },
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
      message: "Document submitted for Office Staff verification.",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Office staff approves or rejects with remarks
export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, status, remarks } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: "id and status are required" },
        { status: 400 }
      );
    }

    const validStatuses: RequirementStatus[] = ["PENDING", "APPROVED", "REJECTED"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Status must be one of: ${validStatuses.join(", ")}` },
        { status: 400 }
      );
    }

    const updated = await db.updateRequirementStatus(id, status, remarks);
    return NextResponse.json({
      success: true,
      requirement: updated,
      message: `Document status updated to ${status}.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
