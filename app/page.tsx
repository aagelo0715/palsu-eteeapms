"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Home,
  KeyRound,
  Layers,
  ShieldCheck,
} from "lucide-react";

const SAMPLE_COURSES = [
  { code: "HRM 311", title: "Human Behavior in Organization", units: 3, match: "92%", status: "Credited" },
  { code: "HRM 312", title: "Recruitment & Selection", units: 3, match: "88%", status: "Credited" },
  { code: "HRM 321", title: "Compensation Administration", units: 3, match: "84%", status: "Credited" },
  { code: "BA 411", title: "Strategic Management", units: 3, match: "42%", status: "To take" },
];

const EVALUATION_STAGES = [
  { label: "Portfolio Intake", state: "done" },
  { label: "10-Point CHED Check", state: "done" },
  { label: "PLA Mapping", state: "active" },
  { label: "Director Sign-Off", state: "pending" },
];

const PROGRAMS = [
  { code: "BSBA-HRM", title: "Human Resource Management", units: "146 units" },
  { code: "BSBA-FM", title: "Financial Management", units: "146 units" },
  { code: "BSBA-MM", title: "Marketing Management", units: "155 units" },
  { code: "BSBA-BE", title: "Business Economics", units: "146 units" },
  { code: "BSPetE", title: "Petroleum Engineering", units: "212 units" },
];

export default function HomePage() {
  const handleResetApply = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("reset-eteeap-application"));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col relative overflow-hidden">
      {/* Page Watermark Background (matching About PalSU) */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-[0.04] mix-blend-multiply print:hidden"
        style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Top University Brand Bar (matching About PalSU) */}
        <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-30 shadow-2xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 border border-slate-200 shadow-sm transition-transform group-hover:scale-105">
                <img
                  src="/palsu-logo.png"
                  alt="Palawan State University Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 border border-slate-200 shadow-sm">
                <img
                  src="/eteeap-logo.png?v=3"
                  alt="ETEEAP Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900 text-base sm:text-lg leading-none">
                    PalSU-ETEEAPMS
                  </span>
                  <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded hidden md:inline-block">
                    Official Portal
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium">
                  Palawan State University • Equivalency &amp; Accreditation
                </p>
              </div>
            </Link>

            <nav className="flex items-center gap-2 sm:gap-3" aria-label="Main Navigation">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-blue-900 bg-blue-50 border border-blue-200 shadow-2xs"
                aria-current="page"
              >
                <Home className="w-3.5 h-3.5 text-blue-800" />
                <span className="hidden sm:inline">Home</span>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-900 hover:bg-slate-100 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>About PalSU</span>
              </Link>
              <Link
                href="/apply"
                onClick={handleResetApply}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition-colors"
              >
                <span>Apply for ETEEAP</span>
              </Link>
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
              >
                Sign In
              </Link>
            </nav>
          </div>
        </header>

        {/* Dark Institutional Hero Section (matching About PalSU) */}
        <section className="relative overflow-hidden py-16 md:py-20 bg-gradient-to-b from-blue-950 via-slate-900 to-slate-900 text-white">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-luminosity pointer-events-none"
            style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
            aria-hidden="true"
          />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6 relative z-10">
            {/* Official University & ETEEAP Seals */}
            <div className="flex justify-center items-center gap-3 mb-2">
              <div className="p-2 rounded-2xl bg-white/10 backdrop-blur border border-white/20 shadow-xl inline-block">
                <img
                  src="/palsu-logo.png"
                  alt="Palawan State University Seal"
                  className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md mx-auto"
                />
              </div>
              <div className="p-2 rounded-2xl bg-white/10 backdrop-blur border border-white/20 shadow-xl inline-block">
                <img
                  src="/eteeap-logo.png?v=3"
                  alt="ETEEAP Logo"
                  className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md mx-auto"
                />
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/30 text-xs font-bold tracking-wide uppercase">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Republic of the Philippines • Palawan State University • AY 2026–2027</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white max-w-4xl mx-auto leading-tight">
                Role-Based ETEEAP Competency Mapping &amp; Evaluation Portal
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
                A centralized management system for working professionals, admissions staff, faculty assessors, and program directors to verify 10-point CHED portfolios, map prior learning to degree curricula, and track accreditation milestones in real time.
              </p>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap justify-center items-center gap-3 pt-2">
              <Link
                href="/apply"
                onClick={handleResetApply}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold shadow-md transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Start ETEEAP Application</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-bold transition-colors"
              >
                <span>Sign In to Portal</span>
              </Link>
            </div>

            {/* Quick Section Anchors */}
            <div className="flex flex-wrap justify-center items-center gap-2 pt-2 text-xs">
              <a
                href="#competency-ledger"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 font-medium transition-colors border border-white/10"
              >
                PLA Evaluation Ledger
              </a>
              <a
                href="#governance"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 font-medium transition-colors border border-white/10"
              >
                Institutional Governance
              </a>
              <a
                href="#programs"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 font-medium transition-colors border border-white/10"
              >
                5 CHED Curricula
              </a>
            </div>
          </div>
        </section>

        {/* Main Content Body (matching About PalSU container & rhythm) */}
        <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-16 w-full">
          {/* SECTION 1: LIVE PLA COMPETENCY EVALUATION LEDGER */}
          <section id="competency-ledger" className="space-y-6 scroll-mt-20">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-200 text-xs font-bold uppercase tracking-wide">
                <ClipboardCheck className="w-3.5 h-3.5 text-blue-700" />
                <span>Prior Learning Assessment</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Structured Competency Mapping &amp; Progress Tracking
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto">
                Every verified workplace artifact is mapped transparently against official PalSU course outcomes and audited under RA 10173 Role-Based Access Control.
              </p>
            </div>

            <div className="bg-white rounded-2xl border-2 border-blue-200/80 shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/80">
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    PLA Competency Evaluation Ledger
                  </p>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    BSBA-HRM • BOR Res. No. 62, s. 2019
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>RA 10173 RBAC Verified</span>
                </span>
              </div>

              {/* 4-Stage Evaluation Strip */}
              <div className="px-6 py-4 border-b border-slate-200 bg-white">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {EVALUATION_STAGES.map((stage, i) => (
                    <div key={stage.label} className="space-y-1.5">
                      <div
                        className={`h-2 rounded-full ${
                          stage.state === "done"
                            ? "bg-blue-900"
                            : stage.state === "active"
                            ? "bg-amber-500"
                            : "bg-slate-200"
                        }`}
                      />
                      <p
                        className={`text-xs leading-tight ${
                          stage.state === "active"
                            ? "text-slate-900 font-bold"
                            : "text-slate-600 font-medium"
                        }`}
                      >
                        <span className="font-mono text-blue-900 mr-1">0{i + 1}</span>
                        {stage.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Course Equivalency Preview Rows */}
              <div className="divide-y divide-slate-100">
                {SAMPLE_COURSES.map((course) => (
                  <div
                    key={course.code}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 text-sm hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="min-w-0 flex items-center gap-3">
                      <span className="font-mono text-xs text-blue-900 font-bold bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                        {course.code}
                      </span>
                      <span className="text-slate-900 font-medium truncate">{course.title}</span>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {course.units}u • {course.match}
                      </span>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                          course.status === "Credited"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {course.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-600 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Rule-based PLA match corroborated by verified COE &amp; 10-point CHED portfolio</span>
                </div>
                <span className="font-mono font-bold text-blue-900 tabular-nums bg-blue-50 border border-blue-200 px-2.5 py-1 rounded">
                  81 / 146 units credited
                </span>
              </div>
            </div>
          </section>

          {/* SECTION 2: INSTITUTIONAL GOVERNANCE PILLARS */}
          <section id="governance" className="space-y-6 scroll-mt-20">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold uppercase tracking-wide">
                <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                <span>CHED Compliance &amp; Controls</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Institutional Governance Built for ETEEAP
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto">
                Every workflow step enforces separation of duties, verifiable documentation, and transparent academic auditing across five institutional roles.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-blue-900 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full">
                    01 • PLA Engine
                  </span>
                  <Layers className="w-5 h-5 text-blue-800" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Rule-Based Competency Mapping
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Links verified work history, trainings, and prior transcripts against official PalSU course outcomes with auditable assessor justifications.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                    02 • Academic Guard
                  </span>
                  <ShieldCheck className="w-5 h-5 text-amber-700" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Prerequisite &amp; Conflict Protection
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Validates prerequisite equivalencies and prevents modular class timeslot collisions across working-adult academic blocks.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    03 • Two-Key &amp; Audit
                  </span>
                  <KeyRound className="w-5 h-5 text-emerald-700" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Dual Sign-Off &amp; Immutable Logs
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Admissions require Director Key 1 and Faculty Key 2 clearance, with every verification and credit decision recorded in an exportable audit log.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 3: 5 CHED DEGREE CURRICULA & CTA (matching About PalSU Section 5) */}
          <section id="programs" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6 scroll-mt-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wider">
                  CHED-Approved ETEEAP Curricula
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Five Supported PalSU Degree Programs
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Qualified working professionals with at least five years of relevant industry experience can apply for equivalency accreditation across Palawan State University&apos;s five official ETEEAP degree tracks.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <Link
                  href="/apply"
                  onClick={handleResetApply}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-md transition-colors"
                >
                  <span>Apply for ETEEAP</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors"
                >
                  <span>About PalSU</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
              {PROGRAMS.map((prog) => (
                <div
                  key={prog.code}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-blue-900">{prog.code}</span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">{prog.units}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 leading-snug">{prog.title}</p>
                </div>
              ))}
            </div>
          </section>
        </main>

        {/* Footer (matching About PalSU) */}
        <footer className="border-t border-slate-200 bg-white py-8 text-xs text-slate-500 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <img src="/palsu-logo.png" alt="PalSU" className="w-7 h-7 object-contain" />
                <img src="/eteeap-logo.png?v=3" alt="ETEEAP" className="w-7 h-7 object-contain" />
                <div className="text-left">
                  <span className="font-bold text-slate-900 text-xs block">Palawan State University</span>
                  <span className="text-[11px] text-slate-400">ETEEAP Management System (PalSU-ETEEAPMS)</span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
                <Link href="/" className="text-blue-900 font-bold hover:underline">Home</Link>
                <Link href="/about" className="hover:text-blue-900 transition-colors">About PalSU</Link>
                <Link href="/apply" onClick={handleResetApply} className="hover:text-blue-900 transition-colors">Apply</Link>
                <Link href="/login" className="hover:text-blue-900 transition-colors">Portal Login</Link>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 text-center text-slate-400 text-[11px] space-y-1">
              <p>
                Palawan State University • Main Campus, Tiniguiban Heights, Puerto Princesa City, Palawan 5300, Philippines
              </p>
              <p>
                CHED-Accredited ETEEAP Center • Republic of the Philippines
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
