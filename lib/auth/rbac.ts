import { NextResponse } from "next/server";
import { store } from "@/lib/db";
import type { Role, User } from "@/lib/types";
import { getSession } from "./session";

export const ALL_ROLES: Role[] = ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "OFFICE_STAFF", "TEACHER", "STUDENT"];
export const ALL_STAFF: Role[] = ["SYSTEM_ADMIN", "ETEEAP_DIRECTOR", "OFFICE_STAFF"];

export interface AuthContext {
  user: User;
  role: Role;
}

/**
 * Usage:
 *   const auth = requireRole(req, ["SYSTEM_ADMIN"]);
 *   if (auth instanceof Response) return auth;
 */
export function requireRole(req: Request, roles: Role[]): AuthContext | NextResponse {
  let session;
  try {
    session = getSession(req);
  } catch (e: any) {
    return NextResponse.json({ error: "Authentication unavailable." }, { status: 500 });
  }
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const user = store.users.find((u) => u.id === session.uid);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!roles.includes(user.role)) {
    return NextResponse.json({ error: "Forbidden: insufficient role." }, { status: 403 });
  }
  return { user, role: user.role };
}
