import { NextRequest, NextResponse } from "next/server";

// Edge-compatible session verification (Web Crypto). Mirrors lib/auth/session.ts.
const COOKIE = "palsu_session";
const DEV_SECRET = "dev-only-insecure-session-secret-change-me";

function secret(): string | null {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  return process.env.NODE_ENV === "production" ? null : DEV_SECRET;
}

function fromB64url(s: string): string {
  const b = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b + "=".repeat((4 - (b.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

async function verify(token: string | undefined): Promise<{ uid: string; role: string } | null> {
  const key = secret();
  if (!token || !key) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const k = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(body)));
  const hex = Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join("");
  if (hex.length !== sig.length) return null;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ sig.charCodeAt(i);
  if (diff !== 0) return null;
  try {
    const p = JSON.parse(fromB64url(body));
    if (!p.uid || typeof p.exp !== "number" || p.exp < Date.now() / 1000) return null;
    return { uid: p.uid, role: p.role };
  } catch {
    return null;
  }
}

// Reads that are public (everything else under /api needs a session for any method).
const PUBLIC_API = [/^\/api\/health$/, /^\/api\/auth\/session$/];
// Reads that stay open (reference data used by public pages).
const OPEN_GET = [/^\/api\/programs$/, /^\/api\/courses$/, /^\/api\/blocks$/, /^\/api\/schedules$/];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verify(req.cookies.get(COOKIE)?.value);

  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // /api: always strip client-supplied identity headers, then inject verified ones.
  const headers = new Headers(req.headers);
  headers.delete("x-user-id");
  headers.delete("x-user-role");
  if (session) {
    headers.set("x-user-id", session.uid);
    headers.set("x-user-role", session.role);
  }

  const isPublic =
    PUBLIC_API.some((r) => r.test(pathname)) ||
    (req.method === "POST" && pathname === "/api/apply") || (req.method === "GET" && OPEN_GET.some((r) => r.test(pathname)));
  if (!session && !isPublic && req.method !== "OPTIONS") {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/api/:path*", "/dashboard/:path*"],
};
