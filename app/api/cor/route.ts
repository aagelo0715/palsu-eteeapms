import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { studentId, corReceiptNo, corPaidAmount, corPaidDate, studentIdNumber } = body;

    if (!studentId || !corReceiptNo || !corPaidAmount) {
      return NextResponse.json(
        { error: "studentId, corReceiptNo, and corPaidAmount are required" },
        { status: 400 }
      );
    }

    // Verify all 10 documents are approved unless the student is already officially enrolled
    const existingUser = await db.getUserById(studentId);
    if (!existingUser) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    if (existingUser.enrollmentStatus !== "ENROLLED") {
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
    }

    const updatedUser = await db.updateUser(studentId, {
      corReceiptNo,
      corPaidAmount: parseFloat(corPaidAmount),
      corPaidDate: corPaidDate || new Date().toISOString(),
      studentIdNumber: studentIdNumber ? studentIdNumber.trim() : (existingUser.studentIdNumber || undefined),
      enrollmentStatus: "ENROLLED",
    });

    return NextResponse.json({
      success: true,
      user: updatedUser,
      message: `Certificate of Registration (COR) confirmed with OR #${corReceiptNo}. Student ID #${updatedUser.studentIdNumber || "Assigned"} officially ENROLLED. Institutional email transitioned to: ${updatedUser.email}`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
