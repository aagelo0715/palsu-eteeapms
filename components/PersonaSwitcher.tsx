"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { User, Role } from "@/lib/types";
import {
  ShieldCheck,
  GraduationCap,
  FileCheck,
  BookOpen,
  UserCheck,
  ChevronDown,
  RotateCcw,
  Sparkles,
  Search,
  Check,
  Users,
  UserPlus,
} from "lucide-react";

interface PersonaSwitcherProps {
  currentUser: User | null;
  onUserSwitch: (user: User) => void;
}

export const ROLE_CONFIGS: Record<
  Role,
  { label: string; short: string; color: string; bg: string; icon: any }
> = {
  SYSTEM_ADMIN: {
    label: "System Admin",
    short: "Admin",
    color: "text-rose-700 dark:text-rose-400",
    bg: "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950 dark:border-rose-800",
    icon: ShieldCheck,
  },
  ETEEAP_DIRECTOR: {
    label: "ETEEAP Director",
    short: "Director",
    color: "text-amber-700 dark:text-amber-400",
    bg: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:border-amber-800",
    icon: GraduationCap,
  },
  OFFICE_STAFF: {
    label: "Office Staff",
    short: "Staff",
    color: "text-emerald-700 dark:text-emerald-400",
    bg: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:border-emerald-800",
    icon: FileCheck,
  },
  TEACHER: {
    label: "Faculty / Assessor",
    short: "Faculty",
    color: "text-purple-700 dark:text-purple-400",
    bg: "bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950 dark:border-purple-800",
    icon: BookOpen,
  },
  STUDENT: {
    label: "ETEEAP Candidate",
    short: "Student",
    color: "text-blue-700 dark:text-blue-400",
    bg: "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950 dark:border-blue-800",
    icon: UserCheck,
  },
};

export default function PersonaSwitcher({
  currentUser,
  onUserSwitch,
}: PersonaSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [viewMode, setViewMode] = useState<"CORE" | "ALL">("CORE");
  const [searchQuery, setSearchQuery] = useState("");
  const [newlyAddedIds, setNewlyAddedIds] = useState<Set<string>>(new Set());

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session");
      const data = await res.json();
      if (data.allUsers) {
        setUsers(data.allUsers);
      }
    } catch (err) {
      console.error("Failed to fetch personas:", err);
    }
  }, []);

  // Fetch on mount
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Re-fetch when switcher opens
  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen, fetchUsers]);

  // Listen to global "users-updated" event
  useEffect(() => {
    const handleUsersUpdated = (e: any) => {
      fetchUsers();
      if (e.detail?.user?.id) {
        setNewlyAddedIds((prev) => {
          const next = new Set(prev);
          next.add(e.detail.user.id);
          return next;
        });
      }
    };

    window.addEventListener("users-updated", handleUsersUpdated);
    return () => {
      window.removeEventListener("users-updated", handleUsersUpdated);
    };
  }, [fetchUsers]);

  const handleSelect = async (userId: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (data.user) {
        setIsOpen(false);
        const rolePortalMap: Record<Role, string> = {
          SYSTEM_ADMIN: "/dashboard/admin",
          ETEEAP_DIRECTOR: "/dashboard/director",
          OFFICE_STAFF: "/dashboard/staff",
          TEACHER: "/dashboard/teacher",
          STUDENT: "/dashboard/student",
        };
        const targetPortal = rolePortalMap[data.user.role as Role] || "/dashboard/student";

        if (onUserSwitch) {
          onUserSwitch(data.user);
        } else {
          window.location.href = targetPortal;
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetData = async () => {
    if (!confirm("Restore default institutional records and reset records to default state?")) return;
    setResetting(true);
    try {
      const res = await fetch("/api/reset", { method: "POST" });
      if (res.ok) {
        window.location.reload();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setResetting(false);
    }
  };

  if (!currentUser) return null;

  const currentConfig = ROLE_CONFIGS[currentUser.role] || ROLE_CONFIGS.STUDENT;
  const CurrentIcon = currentConfig.icon;

  // Filter distinct personas for the 5 roles
  const primaryRoleUsers = useMemo(() => {
    const list: User[] = [];
    const admin = users.find((u) => u.role === "SYSTEM_ADMIN");
    if (admin) list.push(admin);

    const director = users.find((u) => u.role === "ETEEAP_DIRECTOR");
    if (director) list.push(director);

    const staff = users.find((u) => u.role === "OFFICE_STAFF");
    if (staff) list.push(staff);

    // Include all faculty assessors
    const teachers = users.filter((u) => u.role === "TEACHER");
    list.push(...teachers);

    // Primary candidate student
    const student =
      users.find((u) => u.role === "STUDENT" && u.enrollmentStatus === "ENROLLED") ||
      users.find((u) => u.role === "STUDENT");
    if (student) list.push(student);

    // Candidate in evaluation / assessment stage
    const evalCand = users.find((u) => u.enrollmentStatus === "FOR_ASSESSMENT");
    if (evalCand && !list.some((u) => u.id === evalCand.id)) {
      list.push(evalCand);
    }

    return list;
  }, [users]);

  // Filtered list for "ALL" accounts view
  const filteredAllUsers = users.filter((u) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      u.name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      u.role.toLowerCase().includes(query) ||
      (u.enrollmentStatus && u.enrollmentStatus.toLowerCase().includes(query))
    );
  });

  return (
    <div className="relative inline-block text-left">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 shadow-xs transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
          title="Quick Role Persona Switcher"
        >
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold border ${currentConfig.bg}`}
            >
              <CurrentIcon className="w-3.5 h-3.5" />
              {currentConfig.short}
            </span>
            <span className="font-semibold text-slate-900 hidden sm:inline">
              {currentUser.name}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-500" />
        </button>

        <button
          onClick={handleResetData}
          disabled={resetting}
          title="Reset institutional records to default state"
          className="p-1.5 text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-md border border-slate-200 transition-colors hidden md:flex items-center gap-1"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${resetting ? "animate-spin" : ""}`} />
          <span>Reset Records</span>
        </button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-transparent"
          onClick={() => setIsOpen(false)}
        />
      )}

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 max-w-[90vw] rounded-xl bg-white border border-slate-200 shadow-2xl z-50 py-2 divide-y divide-slate-100 text-slate-800">
          {/* Header */}
          <div className="px-3.5 py-2.5 bg-slate-50/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Institutional Account Switcher</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                {users.length} Account{users.length === 1 ? "" : "s"}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Switch to any institutional account instantly.
            </p>

            {/* View Mode Tabs */}
            <div className="flex items-center gap-1.5 mt-2.5 pt-1 border-t border-slate-200/60">
              <button
                onClick={() => setViewMode("CORE")}
                className={`flex-1 py-1 text-xs font-bold rounded-md transition-all ${
                  viewMode === "CORE"
                    ? "bg-blue-900 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                Core Personas ({primaryRoleUsers.length})
              </button>
              <button
                onClick={() => setViewMode("ALL")}
                className={`flex-1 py-1 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-1 ${
                  viewMode === "ALL"
                    ? "bg-blue-900 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                <Users className="w-3 h-3" />
                <span>All Users ({users.length})</span>
                {newlyAddedIds.size > 0 && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                )}
              </button>
            </div>
          </div>

          {/* Search bar for ALL users mode */}
          {viewMode === "ALL" && (
            <div className="p-2 border-b border-slate-100 bg-white">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  placeholder="Search user by name, email, or role..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1 text-xs rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500"
                  autoFocus
                />
              </div>
            </div>
          )}

          {/* User List */}
          <div className="py-1 max-h-72 overflow-y-auto">
            {viewMode === "CORE" ? (
              primaryRoleUsers.map((u) => {
                const cfg = ROLE_CONFIGS[u.role] || ROLE_CONFIGS.STUDENT;
                const Icon = cfg.icon;
                const isSelected = u.id === currentUser.id;

                return (
                  <button
                    key={u.id}
                    onClick={() => handleSelect(u.id)}
                    disabled={loading}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-slate-100 ${
                      isSelected ? "bg-blue-50/70" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          u.avatar ||
                          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                        }
                        alt={u.name}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <div className="font-medium text-slate-900 leading-tight flex items-center gap-1.5">
                          <span>{u.name}</span>
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                        </div>
                        <div className="text-xs text-slate-500 leading-tight mt-0.5">
                          {u.email}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${cfg.bg}`}
                    >
                      <Icon className="w-3 h-3" />
                      {cfg.short}
                    </span>
                  </button>
                );
              })
            ) : filteredAllUsers.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 italic">
                No users found matching "{searchQuery}".
              </div>
            ) : (
              filteredAllUsers.map((u) => {
                const cfg = ROLE_CONFIGS[u.role] || ROLE_CONFIGS.STUDENT;
                const Icon = cfg.icon;
                const isSelected = u.id === currentUser.id;
                const isNewlyAdded = newlyAddedIds.has(u.id);

                return (
                  <button
                    key={u.id}
                    onClick={() => handleSelect(u.id)}
                    disabled={loading}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-xs transition-colors hover:bg-slate-100 ${
                      isSelected ? "bg-blue-50/70" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <img
                        src={
                          u.avatar ||
                          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                        }
                        alt={u.name}
                        className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 leading-tight truncate flex items-center gap-1.5">
                          <span className="truncate">{u.name}</span>
                          {isNewlyAdded && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                              NEW
                            </span>
                          )}
                          {isSelected && (
                            <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 leading-tight mt-0.5 truncate">
                          {u.email}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-0.5 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${cfg.bg}`}
                      >
                        <Icon className="w-2.5 h-2.5" />
                        {cfg.short}
                      </span>
                      {u.enrollmentStatus && (
                        <span className="text-[9px] font-semibold text-slate-500">
                          {u.enrollmentStatus}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-2 bg-slate-50/50 flex justify-between items-center text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Auto-Sync Active</span>
            </span>
            <button
              onClick={handleResetData}
              className="text-blue-600 hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Records
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
