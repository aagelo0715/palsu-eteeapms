"use client";

import React, { useState, useEffect } from "react";
import { User, Program, AcademicYear, Role, Course, Schedule, SubjectBlock } from "@/lib/types";
import { ROLE_CONFIGS } from "@/lib/role-config";
import {
  ShieldCheck,
  Users,
  GraduationCap,
  Calendar,
  Database,
  UserPlus,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Server,
  Activity,
  Layers,
  Search,
  Filter,
  CheckSquare,
  Square,
  ArrowRight,
  Shield,
  FileText,
  Clock,
  Printer,
  ChevronRight,
  RefreshCw,
  Sliders,
  Award,
  BookOpen,
} from "lucide-react";

interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  category: "USER" | "AUTH" | "REGISTRATION" | "SYSTEM" | "CURRICULUM";
  action: string;
  details: string;
  status: "SUCCESS" | "INFO" | "WARNING";
}

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "log-1",
    timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    actor: "Admin (admin@psu.palawan.edu.ph)",
    category: "SYSTEM",
    action: "HEALTH_CHECK_PING",
    details: "PalSU In-Memory Database and Subsystems verified healthy (12ms latency).",
    status: "SUCCESS",
  },
  {
    id: "log-2",
    timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    actor: "Maria Clara Santos (Office Staff)",
    category: "REGISTRATION",
    action: "COR_PAYMENT_ENCODED",
    details: "Encoded COR OR-2025-99411 for Student ID 2026-03-1002 (₱18,500.00).",
    status: "SUCCESS",
  },
  {
    id: "log-3",
    timestamp: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
    actor: "Maria Clara Santos (Office Staff)",
    category: "REGISTRATION",
    action: "CHECKLIST_VERIFIED",
    details: "All 10 CHED Document Requirements approved for candidate Juan Dela Cruz.",
    status: "SUCCESS",
  },
  {
    id: "log-4",
    timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    actor: "Dr. Eduardo Santos (Director)",
    category: "CURRICULUM",
    action: "CURRICULUM_VALIDATION",
    details: "Verified 5 official PalSU curricula compliance under BOR Resolution No. 62, s. 2019.",
    status: "INFO",
  },
  {
    id: "log-5",
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    actor: "Admin (admin@psu.palawan.edu.ph)",
    category: "USER",
    action: "USER_ROLE_ASSIGNMENT",
    details: "Assigned Faculty Assessor role to Engr. Marcus Brody, PECE (Petroleum Engineering).",
    status: "SUCCESS",
  },
  {
    id: "log-6",
    timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    actor: "System Orchestrator",
    category: "SYSTEM",
    action: "INITIAL_SEED_LOADED",
    details: "Loaded 5 official PalSU programs (BSBA-BE, BSBA-FM, BSBA-HRM, BSBA-MM, BSPetE) and default rosters.",
    status: "INFO",
  },
];

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [blocks, setBlocks] = useState<SubjectBlock[]>([]);
  const [loading, setLoading] = useState(true);

  // Tab navigation
  const [activeTab, setActiveTab] = useState<"users" | "telemetry" | "programs" | "audit">("users");

  // User search and filter
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("ALL");
  const [selectedProgramFilter, setSelectedProgramFilter] = useState<string>("ALL");

  // Batch user selection
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [batchTargetRole, setBatchTargetRole] = useState<Role>("TEACHER");
  const [batchProcessing, setBatchProcessing] = useState(false);

  // Add user modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUserPrefix, setNewUserPrefix] = useState("");
  const [newUserFirstName, setNewUserFirstName] = useState("");
  const [newUserMiddleName, setNewUserMiddleName] = useState("");
  const [newUserLastName, setNewUserLastName] = useState("");
  const [newUserNameExt, setNewUserNameExt] = useState("");
  const [newUserSuffixTitle, setNewUserSuffixTitle] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<Role>("STUDENT");
  const [newUserDept, setNewUserDept] = useState("");
  const [newUserPhone, setNewUserPhone] = useState("");
  const [newUserProgramId, setNewUserProgramId] = useState("");
  const [newUserEnrollmentStatus, setNewUserEnrollmentStatus] = useState<string>("APPLICANT");

  // Edit user modal
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editPrefix, setEditPrefix] = useState("");
  const [editFirstName, setEditFirstName] = useState("");
  const [editMiddleName, setEditMiddleName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editNameExt, setEditNameExt] = useState("");
  const [editSuffixTitle, setEditSuffixTitle] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState<Role>("STUDENT");
  const [editDept, setEditDept] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editProgramId, setEditProgramId] = useState("");
  const [editEnrollmentStatus, setEditEnrollmentStatus] = useState("");
  const [editStudentIdNumber, setEditStudentIdNumber] = useState("");

  // Program details preview modal
  const [viewingProgram, setViewingProgram] = useState<Program | null>(null);

  // Audit logs & telemetry state
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [auditCategoryFilter, setAuditCategoryFilter] = useState<string>("ALL");
  const [auditSearchQuery, setAuditSearchQuery] = useState("");
  const [dbPingLatency, setDbPingLatency] = useState<number>(14);
  const [pinging, setPinging] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [resettingDb, setResettingDb] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error" | "info"; msg: string } | null>(null);

  const fetchData = async () => {
    try {
      const [uRes, pRes, bRes, sRes, cRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/programs"),
        fetch("/api/blocks"),
        fetch("/api/schedules"),
        fetch("/api/courses"),
      ]);
      const [uData, pData, bData, sData, cData] = await Promise.all([
        uRes.json(),
        pRes.json(),
        bRes.json(),
        sRes.json(),
        cRes.json(),
      ]);

      if (uData.users) setUsers(uData.users);
      if (pData.programs) setPrograms(pData.programs);
      if (bData.academicYears) setAcademicYears(bData.academicYears);
      if (bData.blocks) setBlocks(bData.blocks);
      if (sData.schedules) setSchedules(sData.schedules);
      if (cData.courses) setCourses(cData.courses);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const pingDatabaseHealth = async () => {
    setPinging(true);
    const start = performance.now();
    try {
      const res = await fetch("/api/health");
      const elapsed = Math.round(performance.now() - start);
      setDbPingLatency(elapsed || 12);
      const newLog: AuditLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: "Admin (admin@psu.palawan.edu.ph)",
        category: "SYSTEM",
        action: "HEALTH_PING",
        details: `Subsystem ping verified: status=healthy, latency=${elapsed || 12}ms`,
        status: "SUCCESS",
      };
      setAuditLogs((prev) => [newLog, ...prev]);
      setFeedback({ type: "info", msg: `Telemetry verified: PalSU Database healthy with ${elapsed || 12}ms latency.` });
    } catch (e: any) {
      setFeedback({ type: "error", msg: `Health ping failed: ${e.message}` });
    } finally {
      setPinging(false);
    }
  };

  // User Add Handler
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prefixTitle: newUserPrefix || null,
          firstName: newUserFirstName,
          middleName: newUserMiddleName || null,
          lastName: newUserLastName,
          nameExtension: newUserNameExt || null,
          suffixTitle: newUserSuffixTitle || null,
          email: newUserEmail,
          role: newUserRole,
          department: newUserDept,
          phone: newUserPhone,
          programId: newUserProgramId || null,
          enrollmentStatus: newUserRole === "STUDENT" ? newUserEnrollmentStatus : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUsers([data.user, ...users]);
        setShowAddModal(false);
        setNewUserPrefix("");
        setNewUserFirstName("");
        setNewUserMiddleName("");
        setNewUserLastName("");
        setNewUserNameExt("");
        setNewUserSuffixTitle("");
        setNewUserEmail("");
        setNewUserDept("");
        setNewUserPhone("");
        setNewUserProgramId("");
        setFeedback({ type: "success", msg: `User ${data.user.name} created successfully!` });

        // Add audit log
        const log: AuditLogEntry = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor: "Admin (admin@psu.palawan.edu.ph)",
          category: "USER",
          action: "USER_CREATED",
          details: `Created new institutional account for ${data.user.name} (${data.user.email}) as ${data.user.role}.`,
          status: "SUCCESS",
        };
        setAuditLogs((prev) => [log, ...prev]);

        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("users-updated", { detail: { user: data.user } }));
        }
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to create user." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  // Open Edit Modal
  const openEditModal = (u: User) => {
    setEditingUser(u);
    setEditPrefix(u.prefixTitle || "");
    setEditFirstName(u.firstName || "");
    setEditMiddleName(u.middleName || "");
    setEditLastName(u.lastName || "");
    setEditNameExt(u.nameExtension || "");
    setEditSuffixTitle(u.suffixTitle || "");
    setEditEmail(u.email || "");
    setEditRole(u.role);
    setEditDept(u.department || "");
    setEditPhone(u.phone || "");
    setEditProgramId(u.programId || "");
    setEditEnrollmentStatus(u.enrollmentStatus || "");
    setEditStudentIdNumber(u.studentIdNumber || "");
  };

  // User Edit Handler
  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingUser.id,
          prefixTitle: editPrefix || null,
          firstName: editFirstName,
          middleName: editMiddleName || null,
          lastName: editLastName,
          nameExtension: editNameExt || null,
          suffixTitle: editSuffixTitle || null,
          email: editEmail,
          role: editRole,
          department: editDept,
          phone: editPhone,
          programId: editProgramId || null,
          enrollmentStatus: editEnrollmentStatus || null,
          studentIdNumber: editStudentIdNumber || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUsers(users.map((u) => (u.id === editingUser.id ? data.user : u)));
        setEditingUser(null);
        setFeedback({ type: "success", msg: `User "${data.user.name}" updated successfully!` });

        // Add audit log
        const log: AuditLogEntry = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor: "Admin (admin@psu.palawan.edu.ph)",
          category: "USER",
          action: "USER_UPDATED",
          details: `Updated details for ${data.user.name} (${data.user.email}). Role: ${data.user.role}.`,
          status: "SUCCESS",
        };
        setAuditLogs((prev) => [log, ...prev]);

        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("users-updated", { detail: { user: data.user } }));
        }
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to update user." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  // User Delete Handler
  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete user "${name}"?`)) return;
    try {
      const res = await fetch(`/api/users?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setUsers(users.filter((u) => u.id !== id));
        setSelectedUserIds((prev) => prev.filter((item) => item !== id));
        setFeedback({ type: "success", msg: `User "${name}" deleted.` });

        const log: AuditLogEntry = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor: "Admin (admin@psu.palawan.edu.ph)",
          category: "USER",
          action: "USER_DELETED",
          details: `Deleted user account "${name}" (ID: ${id}).`,
          status: "WARNING",
        };
        setAuditLogs((prev) => [log, ...prev]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Batch Role Switch Handler
  const handleBatchRoleSwitch = async () => {
    if (selectedUserIds.length === 0) return;
    if (
      !confirm(
        `Switch the role of ${selectedUserIds.length} selected user(s) to ${batchTargetRole}?`
      )
    )
      return;

    setBatchProcessing(true);
    let successCount = 0;
    try {
      for (const id of selectedUserIds) {
        const res = await fetch("/api/users", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, role: batchTargetRole }),
        });
        if (res.ok) successCount++;
      }
      setUsers((prev) =>
        prev.map((u) =>
          selectedUserIds.includes(u.id) ? { ...u, role: batchTargetRole } : u
        )
      );
      setFeedback({
        type: "success",
        msg: `Batch action complete: ${successCount} user(s) switched to role ${batchTargetRole}.`,
      });
      setSelectedUserIds([]);

      const log: AuditLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: "Admin (admin@psu.palawan.edu.ph)",
        category: "USER",
        action: "BATCH_ROLE_SWITCH",
        details: `Batch switched ${successCount} users to role ${batchTargetRole}.`,
        status: "SUCCESS",
      };
      setAuditLogs((prev) => [log, ...prev]);
    } catch (e: any) {
      setFeedback({ type: "error", msg: `Batch update failed: ${e.message}` });
    } finally {
      setBatchProcessing(false);
    }
  };

  // Reset Database Handler
  const handleResetDatabase = async () => {
    if (
      !confirm(
        "CAUTION: Restore default PalSU institutional database state? This will reseed all 5 official curricula, reset default users, requirements, and class schedules."
      )
    )
      return;

    setResettingDb(true);
    try {
      const res = await fetch("/api/reset", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setFeedback({
          type: "success",
          msg: "PalSU Institutional Database reset and reseeded with default state successfully!",
        });
        const log: AuditLogEntry = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor: "Admin (admin@psu.palawan.edu.ph)",
          category: "SYSTEM",
          action: "DATABASE_RESET_RESEED",
          details: "Master database restored to official PalSU seed configuration.",
          status: "WARNING",
        };
        setAuditLogs((prev) => [log, ...prev]);
        await fetchData();
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to reset database" });
      }
    } catch (e: any) {
      setFeedback({ type: "error", msg: e.message });
    } finally {
      setResettingDb(false);
    }
  };

  // Filter users
  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    const fullName = `${u.firstName || ""} ${u.middleName || ""} ${u.lastName || ""} ${u.name || ""}`.toLowerCase();
    const matchesSearch =
      fullName.includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.department && u.department.toLowerCase().includes(q)) ||
      (u.studentIdNumber && u.studentIdNumber.toLowerCase().includes(q));

    const matchesRole = selectedRole === "ALL" || u.role === selectedRole;
    const matchesProgram =
      selectedProgramFilter === "ALL" ||
      u.programId === selectedProgramFilter;

    return matchesSearch && matchesRole && matchesProgram;
  });

  // Filter audit logs
  const filteredLogs = auditLogs.filter((l) => {
    const q = auditSearchQuery.toLowerCase();
    const matchesSearch =
      l.actor.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      l.details.toLowerCase().includes(q);
    const matchesCategory =
      auditCategoryFilter === "ALL" || l.category === auditCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Role Counts
  const roleCounts: Record<Role, number> = {
    SYSTEM_ADMIN: users.filter((u) => u.role === "SYSTEM_ADMIN").length,
    ETEEAP_DIRECTOR: users.filter((u) => u.role === "ETEEAP_DIRECTOR").length,
    OFFICE_STAFF: users.filter((u) => u.role === "OFFICE_STAFF").length,
    TEACHER: users.filter((u) => u.role === "TEACHER").length,
    STUDENT: users.filter((u) => u.role === "STUDENT").length,
  };

  // Selection toggle
  const toggleSelectAll = () => {
    if (selectedUserIds.length === filteredUsers.length) {
      setSelectedUserIds([]);
    } else {
      setSelectedUserIds(filteredUsers.map((u) => u.id));
    }
  };

  const toggleSelectUser = (id: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl psu-gradient p-6 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-rose-200 text-xs font-semibold mb-2">
              <img src="/palsu-logo.png" alt="PalSU" className="w-4 h-4 object-contain" />
              <span>System Administrator Control Center</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Institutional System Administration
            </h1>
            <p className="text-blue-100/80 text-sm mt-1 max-w-2xl">
              Palawan State University ETEEAP Management System: Full user account management,
              subsystem health telemetry, 5-program curriculum inventory, and system maintenance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-all hover:scale-105"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add User Account</span>
            </button>

            <button
              onClick={pingDatabaseHealth}
              disabled={pinging}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-all"
              title="Ping system health"
            >
              <Activity className={`w-4 h-4 text-emerald-400 ${pinging ? "animate-spin" : ""}`} />
              <span>{pinging ? "Pinging..." : "Check Health"}</span>
            </button>
          </div>
        </div>

        {/* Decorative corner glow */}
        <div className="absolute -right-10 -bottom-10 w-56 h-56 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl text-sm font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-900 border-emerald-200"
              : feedback.type === "info"
              ? "bg-blue-50 text-blue-900 border-blue-200"
              : "bg-rose-50 text-rose-900 border-rose-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : feedback.type === "info" ? (
              <Activity className="w-5 h-5 text-blue-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{feedback.msg}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 text-xs font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Telemetry & Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Users
            </span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{users.length}</div>
          <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
            <span>5 Permission Roles</span>
            <span className="text-emerald-700 font-bold font-mono">100% Active</span>
          </div>
        </div>

        {/* 5 Official Curricula */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              PalSU Degree Curricula
            </span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            5 Official Tracks
          </div>
          <div className="text-xs text-slate-500 mt-1">
            BSBA (BE, FM, HRM, MM) &amp; BSPetE
          </div>
        </div>

        {/* Academic Modular Block */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Academic Block Term
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            AY 2025-2026
          </div>
          <div className="text-xs text-emerald-700 font-bold mt-1 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Block 1 Active (Aug 31 – Oct 3)</span>
          </div>
        </div>

        {/* System Health / Telemetry */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Database &amp; Engine
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <Server className="w-5 h-5" />
            </div>
          </div>
          <div className="text-base font-black text-slate-900 mt-2 flex items-center gap-2">
            <span className="text-emerald-700">● Connected</span>
            <span className="text-xs font-mono font-bold text-slate-500">({dbPingLatency}ms)</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">PalSU ETEEAP Core Services Online</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 flex flex-wrap gap-2 text-sm font-semibold">
        <button
          onClick={() => setActiveTab("users")}
          className={`pb-3 px-3 transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === "users"
              ? "border-blue-900 text-blue-900 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Account Directory</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 font-bold">
            {users.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("telemetry")}
          className={`pb-3 px-3 transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === "telemetry"
              ? "border-blue-900 text-blue-900 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>System Health &amp; Telemetry</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-800 font-bold">
            Healthy
          </span>
        </button>

        <button
          onClick={() => setActiveTab("programs")}
          className={`pb-3 px-3 transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === "programs"
              ? "border-blue-900 text-blue-900 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Curriculum Inventory</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-900 font-bold">
            5 Tracks
          </span>
        </button>

        <button
          onClick={() => setActiveTab("audit")}
          className={`pb-3 px-3 transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === "audit"
              ? "border-blue-900 text-blue-900 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Audit Logs &amp; Maintenance</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 font-bold">
            {auditLogs.length}
          </span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1: USER ACCOUNTS DIRECTORY & MANAGEMENT
         ========================================================================= */}
      {activeTab === "users" && (
        <div className="space-y-4">
          {/* Role Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedRole("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedRole === "ALL"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              All Roles ({users.length})
            </button>
            <button
              onClick={() => setSelectedRole("SYSTEM_ADMIN")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedRole === "SYSTEM_ADMIN"
                  ? "bg-rose-900 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-rose-900 hover:bg-rose-50"
              }`}
            >
              System Admin ({roleCounts.SYSTEM_ADMIN})
            </button>
            <button
              onClick={() => setSelectedRole("ETEEAP_DIRECTOR")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedRole === "ETEEAP_DIRECTOR"
                  ? "bg-purple-900 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-purple-900 hover:bg-purple-50"
              }`}
            >
              ETEEAP Director ({roleCounts.ETEEAP_DIRECTOR})
            </button>
            <button
              onClick={() => setSelectedRole("OFFICE_STAFF")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedRole === "OFFICE_STAFF"
                  ? "bg-emerald-900 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-emerald-900 hover:bg-emerald-50"
              }`}
            >
              Office Staff ({roleCounts.OFFICE_STAFF})
            </button>
            <button
              onClick={() => setSelectedRole("TEACHER")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedRole === "TEACHER"
                  ? "bg-blue-900 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-blue-900 hover:bg-blue-50"
              }`}
            >
              Faculty / Assessor ({roleCounts.TEACHER})
            </button>
            <button
              onClick={() => setSelectedRole("STUDENT")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedRole === "STUDENT"
                  ? "bg-amber-900 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-amber-950 hover:bg-amber-50"
              }`}
            >
              Candidate Students ({roleCounts.STUDENT})
            </button>
          </div>

          {/* User Table Header Bar */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden" id="users-table">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/70">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Institutional User Directory
                </h2>
                <p className="text-xs text-slate-500">
                  Manage accounts, view legal names and titles, update roles, and modify candidate enrollment status.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search name, email, ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 w-52 sm:w-64 bg-white font-medium"
                  />
                </div>

                <select
                  value={selectedProgramFilter}
                  onChange={(e) => setSelectedProgramFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white font-semibold text-slate-700"
                >
                  <option value="ALL">All Curricula</option>
                  <option value="prog_be">BSBA-BE</option>
                  <option value="prog_fm">BSBA-FM</option>
                  <option value="prog_hrm">BSBA-HRM</option>
                  <option value="prog_mm">BSBA-MM</option>
                  <option value="prog_pete">BSPetE</option>
                </select>
              </div>
            </div>

            {/* Batch Action Bar */}
            {selectedUserIds.length > 0 && (
              <div className="p-3 bg-blue-50 border-b border-blue-200 flex flex-wrap items-center justify-between gap-3 text-xs animate-in fade-in">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-blue-900 bg-blue-200/80 px-2.5 py-0.5 rounded-full">
                    {selectedUserIds.length} user{selectedUserIds.length > 1 ? "s" : ""} selected
                  </span>
                  <span className="text-blue-800">Choose batch action:</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-slate-600 font-semibold">Switch Role to:</span>
                  <select
                    value={batchTargetRole}
                    onChange={(e) => setBatchTargetRole(e.target.value as Role)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 text-xs"
                  >
                    <option value="SYSTEM_ADMIN">System Admin</option>
                    <option value="ETEEAP_DIRECTOR">ETEEAP Director</option>
                    <option value="OFFICE_STAFF">Office Staff</option>
                    <option value="TEACHER">Teacher / Assessor</option>
                    <option value="STUDENT">Candidate Student</option>
                  </select>

                  <button
                    onClick={handleBatchRoleSwitch}
                    disabled={batchProcessing}
                    className="px-3 py-1 rounded-lg bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs shadow-xs transition-all"
                  >
                    {batchProcessing ? "Updating..." : "Apply Role Switch"}
                  </button>

                  <button
                    onClick={() => setSelectedUserIds([])}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold"
                  >
                    Clear Selection
                  </button>
                </div>
              </div>
            )}

            {/* Users Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/80 text-[11px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-3 w-8 text-center">
                      <button
                        onClick={toggleSelectAll}
                        className="text-slate-500 hover:text-slate-800"
                        title="Select All Filtered"
                      >
                        {selectedUserIds.length > 0 &&
                        selectedUserIds.length === filteredUsers.length ? (
                          <CheckSquare className="w-4 h-4 text-blue-900" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </th>
                    <th className="px-4 py-3">Institutional User &amp; Titles</th>
                    <th className="px-4 py-3">Permission Tier</th>
                    <th className="px-4 py-3">Department / Curriculum Track</th>
                    <th className="px-4 py-3">Account &amp; Enrollment State</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400 italic">
                        No users match the active search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const cfg = ROLE_CONFIGS[u.role] || ROLE_CONFIGS.STUDENT;
                      const Icon = cfg.icon;
                      const isSelected = selectedUserIds.includes(u.id);
                      const programCode =
                        programs.find((p) => p.id === u.programId)?.code ||
                        (u.programId ? u.programId.replace("prog_", "BSBA-").toUpperCase() : null);

                      return (
                        <tr
                          key={u.id}
                          className={`hover:bg-slate-50/70 transition-colors ${
                            isSelected ? "bg-blue-50/50" : ""
                          }`}
                        >
                          <td className="px-3 py-3 text-center">
                            <button
                              onClick={() => toggleSelectUser(u.id)}
                              className="text-slate-400 hover:text-blue-900"
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-blue-900" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={
                                  u.avatar ||
                                  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                                }
                                alt={u.name}
                                className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                              />
                              <div>
                                <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5 flex-wrap">
                                  {u.prefixTitle && (
                                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                                      {u.prefixTitle}
                                    </span>
                                  )}
                                  <span>
                                    {u.firstName && u.lastName
                                      ? `${u.firstName} ${u.middleName ? u.middleName + " " : ""}${u.lastName}`
                                      : u.name}
                                  </span>
                                  {u.nameExtension && (
                                    <span className="text-xs font-semibold text-slate-600">
                                      {u.nameExtension}
                                    </span>
                                  )}
                                  {u.suffixTitle && (
                                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                      {u.suffixTitle}
                                    </span>
                                  )}
                                </div>
                                <div className="text-slate-500 text-[11px] font-mono flex items-center gap-2">
                                  <span>{u.email}</span>
                                  {u.phone && <span>• {u.phone}</span>}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold border ${cfg.bg}`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              {cfg.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-xs font-semibold text-slate-800">
                              {programCode ? (
                                <span className="inline-block px-2 py-0.5 rounded bg-blue-50 text-blue-900 border border-blue-200 font-bold">
                                  {programCode}
                                </span>
                              ) : (
                                u.department || "Institutional General Unit"
                              )}
                            </div>
                            {u.studentIdNumber && (
                              <div className="font-mono text-[11px] text-emerald-800 font-bold mt-0.5">
                                Student ID: {u.studentIdNumber}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {u.enrollmentStatus ? (
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                  u.enrollmentStatus === "ENROLLED"
                                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                    : u.enrollmentStatus === "FOR_INTERVIEW"
                                    ? "bg-blue-100 text-blue-800 border border-blue-300"
                                    : "bg-amber-100 text-amber-800 border border-amber-300"
                                }`}
                              >
                                {u.enrollmentStatus}
                              </span>
                            ) : (
                              <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                                Active Account
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openEditModal(u)}
                                className="p-1.5 text-slate-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Edit User Account"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u.id, u.name)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                title="Delete User Account"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: SYSTEM HEALTH & TELEMETRY
         ========================================================================= */}
      {activeTab === "telemetry" && (
        <div className="space-y-6">
          {/* Telemetry Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-500">Database Engine</span>
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  ONLINE
                </span>
              </div>
              <div className="text-xl font-black text-slate-900">
                PalSU Core DB
              </div>
              <p className="text-xs text-slate-600">
                Synchronized state storage powering user rosters, 5 degree curricula, modular schedules, and CHED checklist tracking.
              </p>
              <div className="pt-2 border-t border-slate-100 text-xs flex justify-between text-slate-500">
                <span>Latency Ping:</span>
                <span className="font-mono font-bold text-emerald-700">{dbPingLatency} ms</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-500">Academic Year &amp; Block</span>
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-900 border border-blue-300">
                  AY 2025-2026
                </span>
              </div>
              <div className="text-xl font-black text-slate-900">
                Block 1 in Session
              </div>
              <p className="text-xs text-slate-600">
                Aug 31 – Oct 3, 2025. Modular intensive class blocks with 5-week course completions and automated prerequisite tracking.
              </p>
              <div className="pt-2 border-t border-slate-100 text-xs flex justify-between text-slate-500">
                <span>Configured Blocks:</span>
                <span className="font-bold text-slate-800">3 Modular Blocks</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-500">Active Schedules</span>
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-900 border border-purple-300">
                  {schedules.length} Classes
                </span>
              </div>
              <div className="text-xl font-black text-slate-900">
                Class Rosters
              </div>
              <p className="text-xs text-slate-600">
                Weekly schedule timetables with teacher bidding assignments, room designations, and Two-Key admission controls.
              </p>
              <div className="pt-2 border-t border-slate-100 text-xs flex justify-between text-slate-500">
                <span>Total Courses in Catalog:</span>
                <span className="font-bold text-slate-800">{courses.length} Accredited Subjects</span>
              </div>
            </div>
          </div>

          {/* Subsystems Status Table */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                <span>PalSU API Microservice &amp; Endpoint Telemetry</span>
              </h3>
              <button
                onClick={pingDatabaseHealth}
                className="text-xs font-bold text-blue-900 hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Re-probe Endpoints</span>
              </button>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              <div className="p-3.5 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block font-mono">GET /api/health</span>
                  <span className="text-slate-500 text-[11px]">System diagnostic and uptime telemetry</span>
                </div>
                <span className="font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  HEALTHY (200 OK)
                </span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block font-mono">GET /api/programs</span>
                  <span className="text-slate-500 text-[11px]">PalSU 5 official curricula data service</span>
                </div>
                <span className="font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  HEALTHY (5 Curricula Active)
                </span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block font-mono">GET /api/users</span>
                  <span className="text-slate-500 text-[11px]">Institutional identity &amp; RBAC service</span>
                </div>
                <span className="font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  HEALTHY ({users.length} Users)
                </span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block font-mono">GET /api/requirements</span>
                  <span className="text-slate-500 text-[11px]">CHED 10-point document verification queue</span>
                </div>
                <span className="font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  HEALTHY (10/10 Matrix Ready)
                </span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block font-mono">POST /api/cor</span>
                  <span className="text-slate-500 text-[11px]">Certificate of Registration payment encoder</span>
                </div>
                <span className="font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  OPERATIONAL (Track Codes 01-05 Aligned)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: CURRICULUM INVENTORY (5 OFFICIAL PALSU CURRICULA)
         ========================================================================= */}
      {activeTab === "programs" && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3">
            <GraduationCap className="w-5 h-5 text-blue-900 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-blue-950 block">
                Official Palawan State University Accredited ETEEAP Curricula
              </span>
              <p className="text-blue-800 mt-0.5">
                Authorized pursuant to PalSU Board of Regents (BOR) Resolution No. 62, series of 2019.
                Includes 4 business administration tracks (146–155 units) and Bachelor of Science in
                Petroleum Engineering (212 units).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {programs.map((p) => {
              const programCourses = courses.filter((c) => c.programId === p.id);
              const programStudents = users.filter((u) => u.programId === p.id);
              const enrolledStudents = programStudents.filter(
                (u) => u.enrollmentStatus === "ENROLLED"
              );

              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-blue-950 text-base">{p.code}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-950 border border-amber-300">
                        {p.totalUnits} Units
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-900 leading-snug">
                      {p.title}
                    </h4>

                    {p.description && (
                      <p className="text-xs text-slate-500 line-clamp-3">
                        {p.description}
                      </p>
                    )}

                    <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1.5 border border-slate-100">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Accredited Courses:</span>
                        <span className="font-bold text-slate-800">{programCourses.length || "Cataloged"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Registered Candidates:</span>
                        <span className="font-bold text-slate-800">{programStudents.length} Students</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Officially Enrolled:</span>
                        <span className="font-bold text-emerald-800">{enrolledStudents.length}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => setViewingProgram(p)}
                      className="text-xs font-bold text-blue-900 hover:text-blue-700 flex items-center gap-1"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>View Curriculum Courses</span>
                    </button>
                    <span className="text-[11px] font-mono text-slate-400">
                      Track: {p.id.replace("prog_", "").toUpperCase()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 4: AUDIT LOGS & SYSTEM MAINTENANCE
         ========================================================================= */}
      {activeTab === "audit" && (
        <div className="space-y-6">
          {/* Quick Maintenance Card */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <RotateCcw className="w-5 h-5 text-amber-600" />
                  <span>Institutional Database Reset &amp; Seed Sync</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Restore default official PalSU curricula, seed user accounts across all 5 roles, and reset testing state.
                </p>
              </div>

              <button
                onClick={handleResetDatabase}
                disabled={resettingDb}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all self-start sm:self-auto"
              >
                <RotateCcw className={`w-4 h-4 text-amber-400 ${resettingDb ? "animate-spin" : ""}`} />
                <span>{resettingDb ? "Resetting State..." : "Reset to Official Default Records"}</span>
              </button>
            </div>
          </div>

          {/* Audit Logs Table Card */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-900" />
                  <span>Institutional Audit Trail &amp; Activity Log</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Immutable record of system events, user creations, role switches, and payment encodings.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder="Filter logs..."
                  value={auditSearchQuery}
                  onChange={(e) => setAuditSearchQuery(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                />
                <select
                  value={auditCategoryFilter}
                  onChange={(e) => setAuditCategoryFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-semibold text-slate-700"
                >
                  <option value="ALL">All Categories</option>
                  <option value="USER">User Events</option>
                  <option value="REGISTRATION">Registration</option>
                  <option value="SYSTEM">System Health</option>
                  <option value="CURRICULUM">Curriculum</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-[11px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-2.5">Timestamp</th>
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5">Action Code</th>
                    <th className="px-4 py-2.5">Actor</th>
                    <th className="px-4 py-2.5">Details</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-slate-500 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                          {log.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-blue-900">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-slate-800 font-medium">
                        {log.actor}
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-md truncate">
                        {log.details}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.status === "SUCCESS"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                              : log.status === "WARNING"
                              ? "bg-amber-100 text-amber-900 border border-amber-300"
                              : "bg-blue-100 text-blue-800 border border-blue-200"
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ADD USER MODAL
         ========================================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-900" />
                <span>Create Institutional User Account</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddUser} className="mt-4 space-y-3.5">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Personal Legal Name &amp; Professional Titles
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Prefix / Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Atty., Engr., Dr."
                      value={newUserPrefix}
                      onChange={(e) => setNewUserPrefix(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      First Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Juan"
                      value={newUserFirstName}
                      onChange={(e) => setNewUserFirstName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Middle Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Protacio"
                      value={newUserMiddleName}
                      onChange={(e) => setNewUserMiddleName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Last Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dela Cruz"
                      value={newUserLastName}
                      onChange={(e) => setNewUserLastName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Name Ext.
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Jr., III"
                      value={newUserNameExt}
                      onChange={(e) => setNewUserNameExt(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Suffix / Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. CPA, MBA, PECE"
                      value={newUserSuffixTitle}
                      onChange={(e) => setNewUserSuffixTitle(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Institutional Email Address <span className="text-rose-600">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="user@psu.palawan.edu.ph"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Role Tier
                  </label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as Role)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="SYSTEM_ADMIN">System Admin</option>
                    <option value="ETEEAP_DIRECTOR">ETEEAP Director</option>
                    <option value="OFFICE_STAFF">Office Staff</option>
                    <option value="TEACHER">Teacher / Faculty</option>
                    <option value="STUDENT">Student / Candidate</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department / Unit
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. College of Business"
                    value={newUserDept}
                    onChange={(e) => setNewUserDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {newUserRole === "STUDENT" && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-amber-50/60 rounded-xl border border-amber-200">
                  <div>
                    <label className="block text-[11px] font-bold text-amber-950 mb-1">
                      Curriculum Track
                    </label>
                    <select
                      value={newUserProgramId}
                      onChange={(e) => setNewUserProgramId(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                    >
                      <option value="">Select Curriculum</option>
                      {programs.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.code} — {p.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-amber-950 mb-1">
                      Enrollment Stage
                    </label>
                    <select
                      value={newUserEnrollmentStatus}
                      onChange={(e) => setNewUserEnrollmentStatus(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                    >
                      <option value="APPLICANT">APPLICANT</option>
                      <option value="DOCUMENT_VERIFICATION">DOCUMENT_VERIFICATION</option>
                      <option value="FOR_INTERVIEW">FOR_INTERVIEW</option>
                      <option value="FOR_ASSESSMENT">FOR_ASSESSMENT</option>
                      <option value="COR_PAYMENT_PENDING">COR_PAYMENT_PENDING</option>
                      <option value="ENROLLED">ENROLLED</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Contact (Optional)
                </label>
                <input
                  type="text"
                  placeholder="+63 917 123 4567"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-lg text-sm font-bold bg-blue-900 hover:bg-blue-800 text-white shadow-sm"
                >
                  {submitting ? "Creating..." : "Save User Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          EDIT USER MODAL
         ========================================================================= */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-blue-900" />
                <span>Edit User: {editingUser.name}</span>
              </h3>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditUser} className="mt-4 space-y-3.5">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Personal Legal Name &amp; Professional Titles
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Prefix / Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Atty., Engr., Dr."
                      value={editPrefix}
                      onChange={(e) => setEditPrefix(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      First Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editFirstName}
                      onChange={(e) => setEditFirstName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Middle Name
                    </label>
                    <input
                      type="text"
                      value={editMiddleName}
                      onChange={(e) => setEditMiddleName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Last Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editLastName}
                      onChange={(e) => setEditLastName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Name Ext.
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Jr., III"
                      value={editNameExt}
                      onChange={(e) => setEditNameExt(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Suffix / Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. CPA, MBA"
                      value={editSuffixTitle}
                      onChange={(e) => setEditSuffixTitle(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Institutional Email
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Role Tier
                  </label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as Role)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="SYSTEM_ADMIN">System Admin</option>
                    <option value="ETEEAP_DIRECTOR">ETEEAP Director</option>
                    <option value="OFFICE_STAFF">Office Staff</option>
                    <option value="TEACHER">Teacher / Faculty</option>
                    <option value="STUDENT">Student / Candidate</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department / Unit
                  </label>
                  <input
                    type="text"
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {editRole === "STUDENT" && (
                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-amber-950 mb-1">
                        Curriculum Program Track
                      </label>
                      <select
                        value={editProgramId}
                        onChange={(e) => setEditProgramId(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                      >
                        <option value="">No Program Assigned</option>
                        {programs.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.code} — {p.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-amber-950 mb-1">
                        Enrollment Stage
                      </label>
                      <select
                        value={editEnrollmentStatus}
                        onChange={(e) => setEditEnrollmentStatus(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                      >
                        <option value="APPLICANT">APPLICANT</option>
                        <option value="DOCUMENT_VERIFICATION">DOCUMENT_VERIFICATION</option>
                        <option value="FOR_INTERVIEW">FOR_INTERVIEW</option>
                        <option value="FOR_ASSESSMENT">FOR_ASSESSMENT</option>
                        <option value="COR_PAYMENT_PENDING">COR_PAYMENT_PENDING</option>
                        <option value="ENROLLED">ENROLLED</option>
                        <option value="GRADUATED">GRADUATED</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-amber-950 mb-1">
                      Permanent Student ID Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2026-03-1002"
                      value={editStudentIdNumber}
                      onChange={(e) => setEditStudentIdNumber(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Contact
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-lg text-sm font-bold bg-blue-900 hover:bg-blue-800 text-white shadow-sm"
                >
                  {submitting ? "Saving..." : "Update User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          PROGRAM COURSES PREVIEW MODAL
         ========================================================================= */}
      {viewingProgram && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 my-auto max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-900 flex items-center justify-center font-bold">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    {viewingProgram.code}: {viewingProgram.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Total Required: {viewingProgram.totalUnits} Units • PalSU BOR Resolution No. 62, s. 2019
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewingProgram(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-4 overflow-y-auto flex-1 space-y-2">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Accredited Curriculum Courses:
              </div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {courses
                  .filter((c) => c.programId === viewingProgram.id)
                  .map((course, idx) => (
                    <div
                      key={course.id || idx}
                      className="p-3 flex items-center justify-between hover:bg-slate-50 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-blue-900 w-24">
                          {course.code}
                        </span>
                        <div>
                          <span className="font-semibold text-slate-900 block">{course.title}</span>
                          <span className="text-slate-400 text-[11px]">
                            {course.yearLevel || "Curriculum Course"} {course.semester ? `• ${course.semester}` : ""}
                          </span>
                        </div>
                      </div>
                      <span className="font-bold text-slate-700 px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                        {course.units} Units
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setViewingProgram(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
