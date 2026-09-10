import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { evaluateAdmissionStatus } from "@/lib/business-logic";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { studentScheduleId, studentScheduleIds, keyType, value } = body;

    if (!keyType || typeof value !== "boolean") {
      return NextResponse.json(
        { error: "keyType ('DIRECTOR' | 'TEACHER') and boolean value are required" },
        { status: 400 }
      );
    }

    // Batch admission support
    if (Array.isArray(studentScheduleIds) && studentScheduleIds.length > 0) {
      const results = [];
      for (const id of studentScheduleIds) {
        const updated = await db.updateAdmissionKey(id, keyType, value);
        results.push(updated);
      }
      return NextResponse.json({
        success: true,
        count: results.length,
        enrollments: results,
        message: `${results.length} candidate(s) successfully ${value ? "admitted to roster" : "updated"}!`,
      });
    }

    if (!studentScheduleId) {
      return NextResponse.json(
        { error: "studentScheduleId or studentScheduleIds is required" },
        { status: 400 }
      );
    }

    const updated = await db.updateAdmissionKey(
      studentScheduleId,
      keyType,
      value
    );

    const admissionStatus = evaluateAdmissionStatus(
      updated.directorApproved,
      updated.teacherAdmitted
    );

    return NextResponse.json({
      success: true,
      enrollment: updated,
      admissionStatus,
      message:
        keyType === "DIRECTOR"
          ? value
            ? "Director Key granted! Approved by ETEEAP Director."
            : "Director Key revoked."
          : value
          ? "Faculty Key granted! Student admitted to class roster."
          : "Faculty Key revoked.",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
