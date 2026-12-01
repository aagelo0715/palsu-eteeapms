import { readJson, clientIp } from "@/lib/auth/http";
import { loginBlockedFor, recordLoginFailure, clearLoginFailures } from "@/lib/auth/ratelimit";
import { NextResponse } from "next/server";
import { db, store } from "@/lib/db";
import { getPasswordHash, syncCredentials } from "@/lib/auth/credentials";
import { verifyPassword } from "@/lib/auth/password";
import {
  SESSION_COOKIE,
  createSessionToken,
  getSession,
  sessionCookieOptions,
} from "@/lib/auth/session";
import { stripPassword } from "@/lib/auth/credentials";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" };

export async function GET(req: Request) {
  try {
    syncCredentials();
    const session = getSession(req);
    const user = session ? store.users.find((u) => u.id === session.uid) : undefined;
    if (!user) {
      return NextResponse.json({ user: null, allUsers: [] }, { status: 401, headers: NO_STORE });
    }
    // Only privileged roles may enumerate all accounts (used by persona/admin UIs).
    const privileged = user.role === "SYSTEM_ADMIN" || user.role === "ETEEAP_DIRECTOR";
    const allUsers = privileged ? (await db.getUsers()).map(stripPassword) : [];
    return NextResponse.json({ user: stripPassword(user), allUsers }, { headers: NO_STORE });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

function startSession(user: any, extra: Record<string, unknown> = {}) {
  const res = NextResponse.json({ success: true, user: stripPassword(user), ...extra });
  res.cookies.set(SESSION_COOKIE, createSessionToken(user.id, user.role), sessionCookieOptions());
  return res;
}

export async function POST(req: Request) {
  try {
    syncCredentials();
    const parsed = await readJson(req);
    if (parsed instanceof Response) return parsed;
    const body = parsed.body;
    const { userId, email, password } = body;

    // Switching persona by userId: SYSTEM_ADMIN with a valid session only.
    if (userId) {
      const session = getSession(req);
      const actor = session ? store.users.find((u) => u.id === session.uid) : undefined;
      if (!actor) {
        return NextResponse.json({ error: "Authentication required." }, { status: 401 });
      }
      if (actor.role !== "SYSTEM_ADMIN") {
        return NextResponse.json({ error: "Forbidden: insufficient role." }, { status: 403 });
      }
      const target = store.users.find((u) => u.id === userId);
      if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
      return startSession(target);
    }

    if (email !== undefined && (typeof email !== "string" || email.length > 320)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    if (password !== undefined && (typeof password !== "string" || password.length > 200)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    if (email) {
      const ip = clientIp(req);
      const wait = loginBlockedFor(ip, email);
      if (wait > 0) {
        return NextResponse.json(
          { error: "Too many failed login attempts. Please try again later." },
          { status: 429, headers: { "Retry-After": String(wait) } }
        );
      }
      const inputEmail = String(email).toLowerCase().trim();
      const targetUser = store.users.find((u) => {
        const primary = u.email ? u.email.toLowerCase().trim() : "";
        const applicant = u.applicantEmail ? u.applicantEmail.toLowerCase().trim() : "";
        return primary === inputEmail || applicant === inputEmail;
      });
      const failLogin = () => {
        recordLoginFailure(ip, email);
        return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
      };
      if (!targetUser) return failLogin();

      if (targetUser.role === "STUDENT" && targetUser.enrollmentStatus === "APPLICANT" && !targetUser.passwordSet) {
        return NextResponse.json(
          {
            error:
              "Your application has been received, but your initial portal password has not been set yet by the University ETEEAP Director or Office Staff. You will be able to log in once your application is approved and your password is provided.",
          },
          { status: 403 }
        );
      }

      const demoOk = process.env.ALLOW_DEMO_LOGIN === "true" && process.env.NODE_ENV !== "production";
      const hasPassword = typeof password === "string" && password.length > 0 && password !== "••••••••";

      if (!hasPassword) {
        if (!demoOk) return failLogin();
      } else {
        const hash = getPasswordHash(targetUser.id);
        if (!hash || !verifyPassword(password, hash)) return failLogin();
      }

      clearLoginFailures(ip, email);
      return startSession(targetUser, { message: `Welcome back, ${targetUser.name}!` });
    }

    return NextResponse.json(
      { error: "Please provide email and password to authenticate." },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return res;
}
