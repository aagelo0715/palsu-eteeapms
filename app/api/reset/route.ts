import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { clearCredentials } from "@/lib/auth/credentials";
import { requireRole } from "@/lib/auth/rbac";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production." }, { status: 403 });
  }
  const auth = requireRole(req, ["SYSTEM_ADMIN"]);
  if (auth instanceof Response) return auth;
  try {
    await db.resetData();
    clearCredentials();
    return NextResponse.json({
      success: true,
      message: "Database & state reset to initial seed values successfully!",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
