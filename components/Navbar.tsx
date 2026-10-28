"use client";

import React from "react";
import Link from "next/link";
import { User } from "@/lib/types";
import PersonaSwitcher from "./PersonaSwitcher";
import {
  GraduationCap,
  Calendar,
  Layers,
  Menu,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

interface NavbarProps {
  currentUser: User | null;
  onUserSwitch: (user: User) => void;
  onToggleSidebar?: () => void;
}

export default function Navbar({
  currentUser,
  onUserSwitch,
  onToggleSidebar,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 md:px-6 backdrop-blur transition-all">
      {/* Left side: Hamburger & Branding */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg lg:hidden"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 border border-slate-200 shadow-sm transition-transform group-hover:scale-105">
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
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-900 text-base leading-tight tracking-tight">
                PalSU-ETEEAPMS
              </span>
              <span className="bg-blue-100 text-blue-900 text-[10px] font-bold px-1.5 py-0.5 rounded border border-blue-200 uppercase tracking-wide hidden sm:inline-block">
                Portal
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium leading-none hidden sm:block">
              Palawan State University • Equivalency & Accreditation
            </p>
          </div>
        </Link>
      </div>

      {/* Center: Active Term Status */}
      <div className="hidden xl:flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700">
          <Calendar className="w-3.5 h-3.5 text-blue-600" />
          <span>AY 2025-2026</span>
          <span className="text-slate-300">|</span>
          <Layers className="w-3.5 h-3.5 text-emerald-600" />
          <span className="text-emerald-700 font-semibold">Block 1 Active (Ongoing)</span>
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>
      </div>

      {/* Right side: Quick Persona Switcher & Portal launcher */}
      <div className="flex items-center gap-2">
        <Link
          href="/about"
          title="About PalSU Vision, Mission, Quality Policy & Core Values"
          className="hidden md:inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
        >
          About PalSU
        </Link>
        <Link
          href="/apply"
          onClick={() => {
            if (typeof window !== "undefined") {
              window.dispatchEvent(new Event("reset-eteeap-application"));
            }
          }}
          title="ETEEAP Online Application Form"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-xs"
        >
          <span>Apply for ETEEAP</span>
        </Link>
        <Link
          href="/login"
          title="Go to Login Page"
          className="hidden sm:inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
        >
          Sign In
        </Link>
        <PersonaSwitcher
          currentUser={currentUser}
          onUserSwitch={onUserSwitch}
        />
      </div>
    </header>
  );
}
