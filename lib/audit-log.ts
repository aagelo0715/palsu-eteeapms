import type { Role } from "./types";

export type AuditCategory =
  | "USER"
  | "AUTH"
  | "REGISTRATION"
  | "VERIFICATION"
  | "ASSESSMENT"
  | "ADMISSION"
  | "CURRICULUM"
  | "SYSTEM";

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actor: string;
  actorRole: Role | "SYSTEM";
  category: AuditCategory;
  action: string;
  targetId?: string | null;
  details: string;
  status: "SUCCESS" | "INFO" | "WARNING";
}

const globalForAudit = globalThis as unknown as {
  palsuAuditLogs: AuditLogEntry[] | undefined;
};

function createInitialAuditLogs(): AuditLogEntry[] {
  const now = Date.now();
  return [
    {
      id: "log-seed-1",
      timestamp: new Date(now - 1000 * 60 * 8).toISOString(),
      actorId: "usr_admin",
      actor: "System Administrator",
      actorRole: "SYSTEM_ADMIN",
      category: "SYSTEM",
      action: "RBAC_HEALTH_VERIFIED",
      details: "PalSU-ETEEAP MIS 5-role RBAC guard, session HMAC, and audit store verified healthy.",
      status: "SUCCESS",
    },
    {
      id: "log-seed-2",
      timestamp: new Date(now - 1000 * 60 * 25).toISOString(),
      actorId: "usr_staff",
      actor: "Maria Clara Santos (Office Staff)",
      actorRole: "OFFICE_STAFF",
      category: "VERIFICATION",
      action: "CHECKLIST_VERIFIED",
      details: "Verified 10-point CHED portfolio requirements for ETEEAP applicant intake queue.",
      status: "SUCCESS",
    },
    {
      id: "log-seed-3",
      timestamp: new Date(now - 1000 * 60 * 50).toISOString(),
      actorId: "usr_director",
      actor: "Dr. Eduardo Santos (Director)",
      actorRole: "ETEEAP_DIRECTOR",
      category: "CURRICULUM",
      action: "CURRICULUM_MATRIX_LOADED",
      details: "Loaded 5 official PalSU curricula (BSBA-BE, BSBA-FM, BSBA-HRM, BSBA-MM, BSPetE) under BOR Res. No. 62, s. 2019.",
      status: "INFO",
    },
  ];
}

function getStore(): AuditLogEntry[] {
  if (!globalForAudit.palsuAuditLogs) {
    globalForAudit.palsuAuditLogs = createInitialAuditLogs();
  }
  return globalForAudit.palsuAuditLogs;
}

export function recordAuditLog(entry: Omit<AuditLogEntry, "id" | "timestamp">): AuditLogEntry {
  const logs = getStore();
  const created: AuditLogEntry = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  logs.unshift(created);
  if (logs.length > 500) logs.length = 500;
  return Object.freeze(created);
}

export function getAuditLogsForRole(actorId: string, role: Role): AuditLogEntry[] {
  const logs = getStore();
  if (role === "SYSTEM_ADMIN" || role === "ETEEAP_DIRECTOR") {
    return [...logs];
  }
  if (role === "OFFICE_STAFF") {
    return logs.filter(
      (l) =>
        l.actorId === actorId ||
        l.category === "REGISTRATION" ||
        l.category === "VERIFICATION"
    );
  }
  if (role === "TEACHER") {
    return logs.filter(
      (l) => l.actorId === actorId || l.category === "ASSESSMENT" || l.category === "ADMISSION"
    );
  }
  return logs.filter((l) => l.actorId === actorId || l.targetId === actorId);
}

export function auditLogsToCsv(logs: AuditLogEntry[]): string {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["ID", "Timestamp", "Actor", "Role", "Category", "Action", "Target ID", "Status", "Details"];
  const rows = logs.map((l) =>
    [l.id, l.timestamp, l.actor, l.actorRole, l.category, l.action, l.targetId || "", l.status, l.details]
      .map(esc)
      .join(",")
  );
  return [header.join(","), ...rows].join("\n");
}

export function resetAuditLogs(): void {
  globalForAudit.palsuAuditLogs = createInitialAuditLogs();
}
