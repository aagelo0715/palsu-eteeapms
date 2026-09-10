import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { studentId, corReceiptNo, corPaidAmount, corPaidDate } = body;

    if (!studentId || !corReceiptNo || !corPaidAmount) {
      return NextResponse.json(
        { error: "studentId, corReceiptNo, and corPaidAmount are required" },
        { status: 400 }
      );
    }

    // Verify all 10 documents are approved
    const requirements = await db.getRequirements(studentId);
    const approvedCount = requirements.filter((r) => r.status === "APPROVED").length;

    if (approvedCount < 10) {
      return NextResponse.json(
        {
          error: `Cannot issue COR. Only ${approvedCount}/10 application requirements are APPROVED. All 10 must be approved first.`,
          approvedCount,
        },
        { status: 400 }
      );
    }

    const updatedUser = await db.updateUser(studentId, {
      corReceiptNo,
      corPaidAmount: parseFloat(corPaidAmount),
      corPaidDate: corPaidDate || new Date().toISOString(),
      enrollmentStatus: "ENROLLED",
    });

    return NextResponse.json({
      success: true,
      user: updatedUser,
      message: `Certificate of Registration (COR) confirmed with OR #${corReceiptNo}. Student is now officially ENROLLED.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
