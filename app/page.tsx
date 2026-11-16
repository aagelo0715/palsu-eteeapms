"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  KeyRound,
  FileText,
} from "lucide-react";

export default function HomePage() {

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

      {/* Academic Governance & Quality Standards */}
      <section className="bg-slate-100/70 border-t border-slate-200 py-12 flex-1">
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
