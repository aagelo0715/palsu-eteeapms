"use client";

import React, { useState, useEffect } from "react";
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

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data.allUsers) setUsers(data.allUsers);
      })
      .catch(console.error);
  }, []);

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
        onUserSwitch(data.user);
        setIsOpen(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetData = async () => {
    if (!confirm("Reset database store to default seed records?")) return;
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
  const roleOrder: Role[] = [
    "SYSTEM_ADMIN",
    "ETEEAP_DIRECTOR",
    "OFFICE_STAFF",
    "TEACHER",
    "STUDENT",
  ];

  const primaryRoleUsers = roleOrder
    .map((r) => users.find((u) => u.role === r))
    .filter((u): u is User => !!u);

  return (
    <div className="relative inline-block text-left">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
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
          title="Reset database to seed state"
          className="p-1.5 text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-md border border-slate-200 transition-colors hidden md:flex items-center gap-1"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${resetting ? "animate-spin" : ""}`} />
          <span>Reset Demo</span>
        </button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-transparent"
          onClick={() => setIsOpen(false)}
        />
      )}

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white border border-slate-200 shadow-xl z-50 py-2 divide-y divide-slate-100 text-slate-800">
          <div className="px-3.5 py-2.5 bg-slate-50/80">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>1-Click Role Persona Switcher</span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Simulate any of the 5 institutional user roles instantly.
            </p>
          </div>

          <div className="py-1">
            {primaryRoleUsers.map((u) => {
              const cfg = ROLE_CONFIGS[u.role];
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
                      <div className="font-medium text-slate-900 leading-tight">
                        {u.name}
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
            })}
          </div>

          <div className="p-2 bg-slate-50/50 flex justify-between items-center text-xs text-slate-500">
            <span>Status: Connected (Dual-Mode)</span>
            <button
              onClick={handleResetData}
              className="text-blue-600 hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Reset All
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
