import { readJson } from "@/lib/auth/http";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth/rbac";
import { syncCredentials, stripPassword, setPassword } from "@/lib/auth/credentials";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const role = (searchParams.get("role") as any) || undefined;
    const users = await db.getUsers(role);
    return NextResponse.json(
      { users: users.map(stripPassword) },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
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
    const { id, action } = body;

    if (action === "update" && id) {
      const updated = await db.updateUser(id, body);
      syncCredentials();
    return NextResponse.json({ success: true, user: stripPassword(updated) });
    }

    const created = await db.createUser(body);
    syncCredentials();
    return NextResponse.json({ success: true, user: stripPassword(created) });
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
    const { id } = body;
    if (!id) {
      return NextResponse.json({ error: "User id is required" }, { status: 400 });
    }
    const updated = await db.updateUser(id, body);
    syncCredentials();
    return NextResponse.json({ success: true, user: stripPassword(updated) });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const auth = requireRole(req, ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR"]);
  if (auth instanceof Response) return auth;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }
    const success = await db.deleteUser(id);
    return NextResponse.json({ success });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
