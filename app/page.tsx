"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  ShieldCheck,
  FileCheck,
  BookOpen,
  UserCheck,
  ArrowRight,
  Sparkles,
  Calendar,
  Layers,
  Award,
  CheckCircle2,
  Clock,
  KeyRound,
  Server,
  Zap,
  FileText,
} from "lucide-react";

const PERSONAS = [
  {
    id: "usr_admin",
    role: "SYSTEM_ADMIN",
    name: "Engr. Marcus Brody",
    title: "System Administrator",
    desc: "Manage users, multi-tier permissions, degree programs, and global system configs.",
    badge: "Admin Control",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-300",
    icon: ShieldCheck,
    href: "/dashboard/admin",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "usr_director",
    role: "ETEEAP_DIRECTOR",
    name: "Dr. Eleanor Vance",
    title: "ETEEAP University Director",
    desc: "Curriculum builder, prerequisite chains, equivalency assessments, 2-key approvals, and graduation audit.",
    badge: "Director Key",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    icon: GraduationCap,
    href: "/dashboard/director",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "usr_staff",
    role: "OFFICE_STAFF",
    name: "Maria Santos",
    title: "Admissions & Registrar Staff",
    desc: "10-point CHED document checklist verification queue, COR payment encoder, and enrollment confirmation.",
    badge: "Document Queue",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    icon: FileCheck,
    href: "/dashboard/staff",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "usr_teacher",
    role: "TEACHER",
    name: "Prof. Roberto Cruz, MBA",
    title: "College of Business Faculty Assessor",
    desc: "Modular schedule bidding, official class rosters with 1-click admit (Key 2), and candidate competency accreditation.",
    badge: "Faculty Assessor (Business)",
    badgeColor: "bg-purple-100 text-purple-800 border-purple-300",
    icon: BookOpen,
    href: "/dashboard/teacher",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "usr_teacher_2",
    role: "TEACHER",
    name: "Dr. Teresa Aquino, CPA",
    title: "Accountancy & Finance Faculty Assessor",
    desc: "Faculty Assessor Workstation, candidate prior work accreditation, CHED credit equivalency matrix, and grade submission.",
    badge: "Faculty Assessor (Accountancy)",
    badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-300",
    icon: BookOpen,
    href: "/dashboard/teacher",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "candidate_apply",
    role: "STUDENT",
    name: "ETEEAP Candidate Hub",
    title: "Application & Student Portal",
    desc: "Submit your comprehensive online application, upload documentary requirements, track equivalency evaluation, and manage enrollment.",
    badge: "Apply / Candidate Portal",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
    icon: UserCheck,
    href: "/apply",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [switching, setSwitching] = useState<string | null>(null);

  const handleLaunchPersona = async (persona: typeof PERSONAS[0]) => {
    if (persona.href === "/apply") {
      router.push("/apply");
      return;
    }
    setSwitching(persona.id);
    try {
      await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: persona.id }),
      });
      router.push(persona.href);
    } catch (err) {
      console.error(err);
      router.push(persona.href);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col relative overflow-hidden">
      {/* Page-level watermark background */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-[0.045] mix-blend-multiply print:hidden"
        style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
        aria-hidden="true"
      />

      <div className="relative z-10 min-h-screen flex flex-col justify-between">
        {/* Top University Brand Bar */}
        <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 border border-slate-200 shadow-sm">
                <img
                  src="/palsu-logo.png"
                  alt="Palawan State University Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 border border-slate-200 shadow-sm hidden sm:flex">
                <img
                  src="/eteeap-logo.png?v=3"
                  alt="ETEEAP Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900 text-lg leading-none">
                    PalSU-ETEEAPMS
                  </span>
                  <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded">
                    Official Academic Portal
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium">
                  Palawan State University • CHED-Accredited ETEEAP
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>AY 2025-2026 • Block 1 Active • Classes Ongoing</span>
              </div>

              <Link
                href="/about"
                className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-900 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
              >
                <span>About PalSU</span>
              </Link>

              <Link
                href="/login"
                className="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-md transition-all hover:scale-105 flex items-center gap-1.5"
              >
                Sign In
              </Link>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative overflow-hidden py-16 md:py-24 bg-gradient-to-b from-blue-950 via-slate-900 to-slate-900 text-white">
          {/* Low Opacity Campus Background Texture */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-luminosity pointer-events-none"
            style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
            aria-hidden="true"
          />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6 relative z-10">
            <div className="flex justify-center gap-4 mb-1">
              <div className="p-2 rounded-2xl bg-white/10 backdrop-blur border border-white/20 shadow-xl inline-block">
                <img
                  src="/palsu-logo.png"
                  alt="Palawan State University Seal"
                  className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-md mx-auto"
                />
              </div>
              <div className="p-2 rounded-2xl bg-white/10 backdrop-blur border border-white/20 shadow-xl inline-block">
                <img
                  src="/eteeap-logo.png?v=3"
                  alt="ETEEAP Logo"
                  className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-md mx-auto"
                />
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-300 text-xs font-semibold">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Palawan State University • ETEEAP Degree Platform</span>
            </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight italic">
            &ldquo;Accrediting Prior Learning. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-emerald-400 to-blue-400">
              Accelerating Higher Degrees.&rdquo;
            </span>
          </h1>

          <p className="text-base sm:text-lg text-blue-100/80 max-w-3xl mx-auto font-normal leading-relaxed">
            The official management portal for the <strong>Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)</strong> at Palawan State University. Streamlining admissions, modular credit accreditation, class scheduling, and academic progress for working professionals.
          </p>

          {/* Hero Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/apply"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.dispatchEvent(new Event("reset-eteeap-application"));
                }
              }}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-sm shadow-xl transition-all hover:scale-105 flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4 text-slate-900" />
              <span>Apply for ETEEAP Online</span>
              <ArrowRight className="w-4 h-4 text-slate-900" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm backdrop-blur transition-all flex items-center justify-center gap-2"
            >
              <span>Sign In</span>
            </Link>
          </div>

          {/* Quick Stats Badges */}
          <div className="pt-4 flex flex-wrap justify-center gap-3 text-xs font-semibold">
            <div className="px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/10 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>CHED Recognized Center of Excellence</span>
            </div>
            <div className="px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/10 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-400" />
              <span>Two-Key Academic Admission</span>
            </div>
            <div className="px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/10 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-blue-400" />
              <span>Accelerated Degree Programs</span>
            </div>
          </div>
        </div>

        {/* Background glow lines */}
        <div className="absolute inset-0 pointer-events-none opacity-30">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-blue-600/30 blur-[120px] rounded-full" />
        </div>
      </section>

      {/* Role Launchers Section */}
      <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 flex-1">
        <div className="text-center space-y-2 mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-900">
            University Stakeholder Portals
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
            Access Your Institutional Portal
          </h2>
          <p className="text-sm text-slate-500 max-w-xl mx-auto">
            Select your assigned university role below to access your dedicated workspace, records, and services.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PERSONAS.map((p) => {
            const Icon = p.icon;
            const isSelected = switching === p.id;

            return (
              <div
                key={p.id}
                onClick={() => handleLaunchPersona(p)}
                className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-xl hover:border-blue-400 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.avatar}
                        alt={p.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-slate-200 shadow-sm group-hover:scale-105 transition-transform"
                      />
                      <div>
                        <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-900 transition-colors">
                          {p.name}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500">{p.title}</p>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border ${p.badgeColor}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {p.badge}
                  </span>

                  <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900 flex items-center gap-1 group-hover:underline">
                    {isSelected ? "Signing in..." : "Enter Portal"}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-900 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Academic Governance & Quality Standards */}
      <section className="bg-slate-100/70 border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center space-y-2 mb-8">
            <h3 className="text-xl font-bold text-slate-900">
              Academic Standards &amp; Institutional Governance
            </h3>
            <p className="text-xs text-slate-500">
              Aligned with CHED ETEEAP policies and university academic guidelines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-900 w-fit font-bold">
                Schedule Coordination
              </div>
              <h4 className="font-bold text-sm text-slate-900">
                Automated Timeslot Conflict Checking
              </h4>
              <p className="text-slate-600 leading-relaxed">
                Prevents class schedule collisions by verifying day and timeslot availability across working-adult modular blocks.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
              <div className="p-2 rounded-lg bg-amber-50 text-amber-900 w-fit font-bold">
                Prerequisite Verification
              </div>
              <h4 className="font-bold text-sm text-slate-900">
                Modular Progression &amp; Equivalency
              </h4>
              <p className="text-slate-600 leading-relaxed">
                Ensures candidates fulfill required prerequisite competencies or credited prior learning before enrolling in advanced modules.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-900 w-fit font-bold">
                Two-Key Admission
              </div>
              <h4 className="font-bold text-sm text-slate-900">
                Dual Institutional Approval Flow
              </h4>
              <p className="text-slate-600 leading-relaxed">
                Class admissions require formal dual endorsement from both the ETEEAP Director (Key 1) and Teaching Faculty (Key 2).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto px-4 space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-600">
            <Link href="/" className="hover:text-blue-900 transition-colors">Home</Link>
            <span className="text-slate-300">•</span>
            <Link href="/about" className="text-blue-900 font-bold hover:underline">About PalSU (Vision &amp; Mission)</Link>
            <span className="text-slate-300">•</span>
            <Link href="/apply" className="hover:text-blue-900 transition-colors">Apply for ETEEAP</Link>
            <span className="text-slate-300">•</span>
            <Link href="/login" className="hover:text-blue-900 transition-colors">Portal Sign In</Link>
          </div>
          <p>
            Palawan State University • Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)
          </p>
          <p className="text-[11px] text-slate-400">
            Tiniguiban Heights, Puerto Princesa City, Palawan 5300 • Official University Academic Portal
          </p>
        </div>
      </footer>
      </div>
    </div>
  );
}
