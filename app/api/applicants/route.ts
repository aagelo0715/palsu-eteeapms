import { readJson } from "@/lib/auth/http";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth/rbac";
import { syncCredentials, stripPassword } from "@/lib/auth/credentials";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "OFFICE_STAFF"]);
  if (auth instanceof Response) return auth;
  try {
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter") as "PENDING" | "APPROVED" | "ALL" | null;

    const applicants = await db.getApplicants(filter || undefined);
    const pendingApplicants = await db.getApplicants("PENDING");

    return NextResponse.json({
      applicants,
      pendingCount: pendingApplicants.length,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "OFFICE_STAFF"]);
  if (auth instanceof Response) return auth;
  try {
    const parsed = await readJson(req);
    if (parsed instanceof Response) return parsed;
    const body = parsed.body;
    const { applicantId, password } = body;

    if (!applicantId) {
      return NextResponse.json(
        { error: "Applicant ID is required." },
        { status: 400 }
      );
    }

    if (!password || password.trim().length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const updatedUser = await db.approveApplicantAndSetPassword(
      applicantId,
      password.trim()
    );

    syncCredentials(); // hash the new password into the vault, off the user record
    return NextResponse.json({
      success: true,
      applicant: stripPassword(updatedUser),
      message: `Applicant ${updatedUser.name} has been approved. Initial portal password has been set successfully.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
