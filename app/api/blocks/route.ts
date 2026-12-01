import { readJson } from "@/lib/auth/http";
import { requireRole } from "@/lib/auth/rbac";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const ayId = searchParams.get("academicYearId") || undefined;
    const academicYears = await db.getAcademicYears();
    const blocks = await db.getSubjectBlocks(ayId);
    return NextResponse.json({ academicYears, blocks });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR"]);
  if (auth instanceof Response) return auth;
  try {
    const parsed = await readJson(req);
    if (parsed instanceof Response) return parsed;
    const body = parsed.body;
    const {
      academicYearId,
      blockNumber,
      startDate,
      endDate,
      maxSubjects,
      gradingDeadline,
    } = body;

    if (!academicYearId || !blockNumber || !startDate || !endDate || !gradingDeadline) {
      return NextResponse.json(
        { error: "Missing required block configuration fields" },
        { status: 400 }
      );
    }

    const block = await db.createSubjectBlock({
      academicYearId,
      blockNumber: parseInt(blockNumber, 10),
      startDate,
      endDate,
      maxSubjects: maxSubjects ? parseInt(maxSubjects, 10) : 5,
      gradingDeadline,
    });

    return NextResponse.json({ success: true, block });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
