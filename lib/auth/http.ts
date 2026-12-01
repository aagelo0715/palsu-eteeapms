import { NextResponse } from "next/server";

export const DEFAULT_MAX_BODY = 100 * 1024;
export const UPLOAD_MAX_BODY = 6 * 1024 * 1024; // data-URL document uploads
export const MAX_STRING = 5000;
const MAX_DEPTH = 8;
const MAX_ARRAY = 500;

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
export function isEmail(v: unknown): v is string {
  return typeof v === "string" && v.length <= 320 && EMAIL_RE.test(v);
}

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

function checkShape(v: unknown, depth: number, key: string, longKeys: string[]): string | null {
  if (depth > MAX_DEPTH) return "Request body is nested too deeply.";
  if (typeof v === "string") {
    if (!longKeys.includes(key) && v.length > MAX_STRING) return `Field '${key}' exceeds ${MAX_STRING} characters.`;
    return null;
  }
  if (Array.isArray(v)) {
    if (v.length > MAX_ARRAY) return `Field '${key}' has too many items.`;
    for (const item of v) {
      const e = checkShape(item, depth + 1, key, longKeys);
      if (e) return e;
    }
    return null;
  }
  if (v && typeof v === "object") {
    const entries = Object.entries(v as Record<string, unknown>);
    if (entries.length > 200) return "Request body has too many fields.";
    for (const [k, val] of entries) {
      const e = checkShape(val, depth + 1, k, longKeys);
      if (e) return e;
    }
  }
  return null;
}

/**
 * Safe JSON body reader. Returns 400 for malformed/non-object JSON, 413 for oversized bodies.
 *   const parsed = await readJson(req);
 *   if (parsed instanceof Response) return parsed;
 *   const body = parsed.body;
 */
export async function readJson(
  req: Request,
  opts: { maxBytes?: number; longKeys?: string[] } = {}
): Promise<{ body: any } | NextResponse> {
  const max = opts.maxBytes ?? DEFAULT_MAX_BODY;
  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > max) return bad("Request body too large.", 413);
  let text: string;
  try {
    text = await req.text();
  } catch {
    return bad("Unable to read request body.");
  }
  if (text.length > max) return bad("Request body too large.", 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return bad("Malformed JSON body.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return bad("JSON body must be an object.");
  const shapeError = checkShape(body, 0, "body", opts.longKeys ?? []);
  if (shapeError) return bad(shapeError);
  return { body };
}

/** Allowed document URL: short relative upload path or a bounded pdf/image data URL with verified magic bytes. */
export function isSafeFileUrl(v: unknown): boolean {
  if (v === undefined || v === null || v === "") return true;
  if (typeof v !== "string") return false;
  if (v.startsWith("/uploads/")) return v.length <= 500 && !v.includes("..");

  const match = v.match(/^data:(image\/(png|jpe?g|gif|webp)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/);
  if (!match || v.length > 5 * 1024 * 1024) return false;

  const mime = match[1];
  const b64 = match[3];

  // Verify binary magic bytes at the start of payload
  if (mime === "application/pdf" && !b64.startsWith("JVBERi0")) return false; // %PDF-
  if (mime === "image/png" && !b64.startsWith("iVBORw0K")) return false;       // \x89PNG
  if ((mime === "image/jpeg" || mime === "image/jpg") && !b64.startsWith("/9j/")) return false; // \xFF\xD8\xFF
  if (mime === "image/webp" && !b64.startsWith("UklGR")) return false;       // RIFF

  return true;
}

export function clientIp(req: Request): string {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
}
