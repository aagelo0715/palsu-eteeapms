"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Role } from "@/lib/types";
import { ROLE_CONFIGS } from "@/lib/role-config";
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
  Shield,
  KeyRound,
  FileText,
  UserPlus,
  Building,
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
  const [currentHash, setCurrentHash] = useState("");
  const [pendingCount, setPendingCount] = useState<number>(0);

  useEffect(() => {
    const handleHash = () => {
      if (typeof window !== "undefined") {
        setCurrentHash(window.location.hash);
      }
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [pathname]);

  const currentRole = currentUser?.role;

  useEffect(() => {
    if (currentRole === "OFFICE_STAFF" || currentRole === "ETEEAP_DIRECTOR") {
      const fetchApplicantsCount = async () => {
        try {
          const res = await fetch("/api/applicants");
          if (res.ok) {
            const data = await res.json();
            if (typeof data.pendingCount === "number") {
              setPendingCount(data.pendingCount);
            }
          }
        } catch (err) {
          // ignore
        }
      };
      fetchApplicantsCount();

      const listener = () => fetchApplicantsCount();
      window.addEventListener("applicants-updated", listener);
      window.addEventListener("users-updated", listener);
      return () => {
        window.removeEventListener("applicants-updated", listener);
        window.removeEventListener("users-updated", listener);
      };
    }
  }, [currentRole]);

  if (!currentUser) return null;

  const config = ROLE_CONFIGS[currentUser.role] || ROLE_CONFIGS.STUDENT;

  // Role-specific primary navigation items
  const roleNavItems: Record<
    Role,
    { label: string; href: string; icon: any; badge?: string; highlight?: boolean }[]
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
        label: "New Applicants",
        href: "/dashboard/director#applicants",
        icon: UserPlus,
        badge: pendingCount > 0 ? `${pendingCount}` : undefined,
        highlight: pendingCount > 0,
      },
      {
        label: "Candidate Interviews",
        href: "/dashboard/director#interviews",
        icon: Calendar,
        badge: "Interviews",
      },
      {
        label: "10-Point Checklist",
        href: "/dashboard/director#documents",
        icon: FileCheck,
        badge: "CHED List",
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
        label: "Class Schedules",
        href: "/dashboard/director#schedules",
        icon: Clock,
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
        label: "New Applicants",
        href: "/dashboard/staff#applicants",
        icon: UserPlus,
        badge: pendingCount > 0 ? `${pendingCount}` : undefined,
        highlight: pendingCount > 0,
      },
      {
        label: "10-Point Checklist",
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
        label: "Class Sections & Rosters",
        href: "/dashboard/staff#sections",
        icon: Building,
        badge: "Rosters",
      },
      {
        label: "Student Directory",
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
        label: "Accreditation & Assessments",
        href: "/dashboard/teacher#assessments",
        icon: Award,
        badge: "Assessor",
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

  const currentNav = roleNavItems[currentUser.role] || [];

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
              const [itemPath, itemHash] = item.href.split("#");
              const isPathMatch = pathname === itemPath;
              let isActive = false;
              if (isPathMatch) {
                if (itemHash) {
                  isActive = currentHash === `#${itemHash}`;
                } else {
                  isActive = !currentHash || currentHash === "#";
                }
              }
              const Icon = item.icon;
              const isHighlighted = !!item.highlight;

              const handleItemClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
                if (pathname === itemPath && typeof window !== "undefined") {
                  e.preventDefault();
                  if (itemHash) {
                    setCurrentHash(`#${itemHash}`);
                    if (window.location.hash !== `#${itemHash}`) {
                      window.location.hash = itemHash;
                    }
                    window.dispatchEvent(new CustomEvent("tab-navigation", { detail: { hash: itemHash } }));
                    window.dispatchEvent(new Event("hashchange"));
                    setTimeout(() => {
                      const targetEl = document.getElementById(itemHash);
                      if (targetEl) {
                        targetEl.scrollIntoView({ behavior: "smooth" });
                      }
                    }, 50);
                  } else {
                    setCurrentHash("");
                    window.history.pushState(null, "", itemPath);
                    window.dispatchEvent(new CustomEvent("tab-navigation", { detail: { hash: "" } }));
                    window.dispatchEvent(new Event("hashchange"));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                } else if (itemHash) {
                  setCurrentHash(`#${itemHash}`);
                } else {
                  setCurrentHash("");
                }
                if (onClose) onClose();
              };

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleItemClick}
                  className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? isHighlighted
                        ? "bg-amber-600 text-white shadow-sm font-bold"
                        : "bg-blue-900 text-white shadow-sm font-semibold"
                      : isHighlighted
                      ? "bg-amber-50/90 border border-amber-300 text-amber-950 font-bold hover:bg-amber-100"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive
                          ? isHighlighted
                            ? "text-amber-100"
                            : "text-amber-400"
                          : isHighlighted
                          ? "text-amber-600"
                          : "text-slate-400 group-hover:text-slate-600"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border transition-all ${
                        isActive
                          ? isHighlighted
                            ? "bg-white text-amber-900 border-white font-black shadow-xs"
                            : "bg-blue-800 text-amber-300 border-blue-700 font-extrabold"
                          : isHighlighted
                          ? "bg-amber-500 text-slate-950 border-amber-400 font-black shadow-xs animate-pulse"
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
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/50">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <img src="/palsu-logo.png" alt="PalSU" className="w-6 h-6 object-contain" />
              <img src="/eteeap-logo.png?v=3" alt="ETEEAP" className="w-6 h-6 object-contain" />
            </div>
            <Link
              href="/about"
              className="text-[11px] font-bold text-blue-900 hover:text-blue-700 hover:underline flex items-center gap-1"
              title="PalSU Vision, Mission & Core Values"
            >
              <span>About PalSU</span>
            </Link>
          </div>
          <div className="text-[11px] text-slate-500 flex items-center justify-between">
            <span>Palawan State University</span>
            <span className="font-semibold text-emerald-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              ETEEAP Center
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
