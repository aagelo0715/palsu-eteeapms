import { readJson } from "@/lib/auth/http";
import { requireRole } from "@/lib/auth/rbac";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const programId = searchParams.get("programId") || undefined;
    const courses = await db.getCourses(programId);
    return NextResponse.json({ courses });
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
    const { programId, code, title, units, prerequisiteCourseId } = body;
    if (!programId || !code || !title || !units) {
      return NextResponse.json(
        { error: "programId, code, title, and units are required" },
        { status: 400 }
      );
    }
    const course = await db.createCourse({
      programId,
      code,
      title,
      units: parseInt(units, 10),
      prerequisiteCourseId: prerequisiteCourseId || null,
    });
    return NextResponse.json({ success: true, course });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR"]);
  if (auth instanceof Response) return auth;
  try {
    const parsed = await readJson(req);
    if (parsed instanceof Response) return parsed;
    const body = parsed.body;
    const { id, prerequisiteCourseId, units, unitsDisplay, title, code, yearLevel, semester, prerequisiteText } = body;
    if (!id) {
      return NextResponse.json({ error: "Course id is required" }, { status: 400 });
    }
    const updates: any = {};
    if (prerequisiteCourseId !== undefined) updates.prerequisiteCourseId = prerequisiteCourseId || null;
    if (prerequisiteText !== undefined) updates.prerequisiteText = prerequisiteText || null;
    if (units !== undefined) updates.units = parseInt(units, 10);
    if (unitsDisplay !== undefined) updates.unitsDisplay = unitsDisplay || null;
    if (title !== undefined) updates.title = title;
    if (code !== undefined) updates.code = code;
    if (yearLevel !== undefined) updates.yearLevel = yearLevel || null;
    if (semester !== undefined) updates.semester = semester || null;

    const updated = await db.updateCourse(id, updates);
    if (!updated) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, course: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
