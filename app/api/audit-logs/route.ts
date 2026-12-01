import { NextResponse } from "next/server";
import { requireRole, ALL_ROLES } from "@/lib/auth/rbac";
import { auditLogsToCsv, getAuditLogsForRole } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

/**
 * GET /api/audit-logs
 * Role-scoped immutable RBAC audit trail endpoint.
 * Supports ?format=csv export for SYSTEM_ADMIN and ETEEAP_DIRECTOR (Table 3.2 compliance).
 */
export async function GET(req: Request) {
  const auth = requireRole(req, ALL_ROLES);
  if (auth instanceof Response) return auth;

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format");
  const logs = getAuditLogsForRole(auth.user.id, auth.role);

  if (format === "csv") {
    if (auth.role !== "SYSTEM_ADMIN" && auth.role !== "ETEEAP_DIRECTOR") {
      return NextResponse.json(
        { error: "Forbidden: Only System Administrators or the ETEEAP Director may export cohort audit trails." },
        { status: 403 }
      );
    }
    const csv = auditLogsToCsv(logs);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="psu-eteeap-audit-trail.csv"',
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json({
    logs,
    total: logs.length,
    scope: auth.role === "SYSTEM_ADMIN" || auth.role === "ETEEAP_DIRECTOR" ? "COHORT" : "ROLE_SCOPED",
  });
}
