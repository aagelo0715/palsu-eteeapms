import { readJson } from "@/lib/auth/http";
import { requireRole } from "@/lib/auth/rbac";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const programs = await db.getPrograms();
    return NextResponse.json({ programs });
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
    const { code, title, description, totalUnits } = body;
    if (!code || !title || !totalUnits) {
      return NextResponse.json(
        { error: "code, title, and totalUnits are required" },
        { status: 400 }
      );
    }
    const program = await db.createProgram({
      code,
      title,
      description: description || null,
      totalUnits: parseInt(totalUnits, 10),
    });
    return NextResponse.json({ success: true, program });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
