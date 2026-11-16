import { Role } from "@/lib/types";
import {
  ShieldCheck,
  GraduationCap,
  FileCheck,
  BookOpen,
  UserCheck,
} from "lucide-react";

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

