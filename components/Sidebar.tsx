"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Role } from "@/lib/types";
import { ROLE_CONFIGS } from "./PersonaSwitcher";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  Clock,
  FileCheck,
  CreditCard,
  Award,
  ClipboardList,
  CheckCircle2,
  FolderLock,
  Layers,
  Sparkles,
  Shield,
  KeyRound,
  FileText,
} from "lucide-react";

interface SidebarProps {
  currentUser: User | null;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({
  currentUser,
  isOpen = false,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  if (!currentUser) return null;

  const currentRole = currentUser.role;
  const config = ROLE_CONFIGS[currentRole] || ROLE_CONFIGS.STUDENT;

  // Role-specific primary navigation items
  const roleNavItems: Record<
    Role,
    { label: string; href: string; icon: any; badge?: string }[]
  > = {
    SYSTEM_ADMIN: [
      {
        label: "Admin Overview",
        href: "/dashboard/admin",
        icon: LayoutDashboard,
      },
      {
        label: "User Management",
        href: "/dashboard/admin#users",
        icon: Users,
      },
      {
        label: "Degree Programs",
        href: "/dashboard/admin#programs",
        icon: GraduationCap,
      },
      {
        label: "System Settings",
        href: "/dashboard/admin#config",
        icon: Shield,
      },
    ],
    ETEEAP_DIRECTOR: [
      {
        label: "Director Dashboard",
        href: "/dashboard/director",
        icon: LayoutDashboard,
      },
      {
        label: "Programs & Prerequisites",
        href: "/dashboard/director#curriculum",
        icon: GraduationCap,
      },
      {
        label: "Academic Blocks & Timeslots",
        href: "/dashboard/director#blocks",
        icon: Calendar,
      },
      {
        label: "Accreditation & Assessments",
        href: "/dashboard/director#assessments",
        icon: Award,
        badge: "Evaluation",
      },
      {
        label: "Two-Key Schedule Approvals",
        href: "/dashboard/director#approvals",
        icon: KeyRound,
        badge: "Director Key",
      },
      {
        label: "Graduation Audit Tool",
        href: "/dashboard/director#audit",
        icon: ClipboardList,
      },
    ],
    OFFICE_STAFF: [
      {
        label: "Office Staff Dashboard",
        href: "/dashboard/staff",
        icon: LayoutDashboard,
      },
      {
        label: "10-Item Document Queue",
        href: "/dashboard/staff#documents",
        icon: FileCheck,
        badge: "CHED List",
      },
      {
        label: "COR Payment & Enrollment",
        href: "/dashboard/staff#cor",
        icon: CreditCard,
        badge: "Encoder",
      },
      {
        label: "Student Roster",
        href: "/dashboard/staff#students",
        icon: Users,
      },
    ],
    TEACHER: [
      {
        label: "Faculty Dashboard",
        href: "/dashboard/teacher",
        icon: LayoutDashboard,
      },
      {
        label: "Faculty Schedule Bidding",
        href: "/dashboard/teacher#bidding",
        icon: Clock,
        badge: "Claim Slots",
      },
      {
        label: "Class Rosters & 1-Click Admit",
        href: "/dashboard/teacher#rosters",
        icon: Users,
        badge: "Faculty Key",
      },
      {
        label: "Grade Entry Matrix",
        href: "/dashboard/teacher#grades",
        icon: Award,
      },
    ],
    STUDENT: [
      {
        label: "Candidate Dashboard",
        href: "/dashboard/student",
        icon: LayoutDashboard,
      },
      {
        label: "10 ETEEAP Documents",
        href: "/dashboard/student#requirements",
        icon: FileText,
        badge: "Upload Hub",
      },
      {
        label: "Curriculum Roadmap",
        href: "/dashboard/student#roadmap",
        icon: Layers,
        badge: "Credited vs To-Take",
      },
      {
        label: "Schedule Selector",
        href: "/dashboard/student#selector",
        icon: Calendar,
        badge: "Conflict Guard",
      },
      {
        label: "My Classes & Admissions",
        href: "/dashboard/student#my-classes",
        icon: CheckCircle2,
      },
    ],
  };

  const currentNav = roleNavItems[currentRole] || [];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 border-r border-slate-200 bg-white flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="overflow-y-auto px-3 py-4 flex-1">
          {/* Active Persona Profile Card */}
          <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 shadow-sm">
            <div className="flex items-center gap-3">
              <img
                src={
                  currentUser.avatar ||
                  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                }
                alt={currentUser.name}
                className="w-10 h-10 rounded-full object-cover border border-slate-300 shadow-sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900 leading-tight">
                  {currentUser.name}
                </p>
                <span
                  className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${config.bg}`}
                >
                  <config.icon className="w-3 h-3" />
                  {config.label}
                </span>
              </div>
            </div>
            {currentUser.department && (
              <p className="mt-2 text-[11px] text-slate-500 line-clamp-1">
                {currentUser.department}
              </p>
            )}
          </div>

          {/* Navigation Section */}
          <div className="space-y-1">
            <div className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {config.short} Workspace
            </div>
            {currentNav.map((item) => {
              const isActive = pathname === item.href.split("#")[0];
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-900 text-white shadow-sm"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive
                          ? "text-amber-400"
                          : "text-slate-400 group-hover:text-slate-600"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${
                        isActive
                          ? "bg-blue-800 text-amber-300 border-blue-700"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Switch Role Quick Links */}
          <div className="mt-6 pt-4 border-t border-slate-200">
            <div className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>All Role Portals</span>
              <Sparkles className="w-3 h-3 text-amber-500" />
            </div>
            <div className="space-y-0.5 mt-1">
              {[
                { name: "System Admin", path: "/dashboard/admin", role: "SYSTEM_ADMIN" },
                { name: "Director Portal", path: "/dashboard/director", role: "ETEEAP_DIRECTOR" },
                { name: "Office Staff Portal", path: "/dashboard/staff", role: "OFFICE_STAFF" },
                { name: "Teacher Portal", path: "/dashboard/teacher", role: "TEACHER" },
                { name: "Student Portal", path: "/dashboard/student", role: "STUDENT" },
              ].map((p) => (
                <Link
                  key={p.path}
                  href={p.path}
                  onClick={onClose}
                  className="flex items-center justify-between px-3 py-1.5 rounded text-xs text-slate-600 hover:text-blue-900 hover:bg-blue-50 transition-colors"
                >
                  <span>{p.name}</span>
                  {currentUser.role === p.role && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  )}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/50">
          <div className="text-[11px] text-slate-500 flex items-center justify-between">
            <span>Vercel Edge Ready</span>
            <span className="font-semibold text-emerald-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              v1.0.0
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
