"use client";

import React from "react";
import Link from "next/link";
import { User } from "@/lib/types";
import { ROLE_CONFIGS } from "@/lib/role-config";
import {
  Calendar,
  Layers,
  Menu,
  LogOut,
} from "lucide-react";

interface NavbarProps {
  currentUser: User | null;
  onToggleSidebar?: () => void;
}

export default function Navbar({
  currentUser,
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

      {/* Right side: User Profile & Actions */}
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

        {currentUser ? (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs">
              <img
                src={currentUser.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"}
                alt={currentUser.name}
                className="w-5 h-5 rounded-full object-cover border border-slate-300"
              />
              <div className="hidden sm:block text-left">
                <p className="font-bold text-slate-900 leading-none truncate max-w-[130px]">
                  {currentUser.name}
                </p>
                <p className="text-[10px] text-slate-500 font-medium leading-tight capitalize mt-0.5">
                  {ROLE_CONFIGS[currentUser.role]?.label || currentUser.role.replace("_", " ").toLowerCase()}
                </p>
              </div>
            </div>
            <Link
              href="/login"
              title="Sign Out of Portal"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-xs font-semibold text-slate-700 transition-colors flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5 text-slate-500 group-hover:text-rose-600" />
              <span className="hidden sm:inline">Sign Out</span>
            </Link>
          </div>
        ) : (
          <Link
            href="/login"
            title="Go to Login Page"
            className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
          >
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
}
