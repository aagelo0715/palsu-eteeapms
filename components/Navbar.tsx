"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User } from "@/lib/types";
import { ROLE_CONFIGS } from "@/lib/role-config";
import { Menu, LogOut } from "lucide-react";

interface NavbarProps {
  currentUser: User | null;
  onToggleSidebar?: () => void;
}

export default function Navbar({ currentUser, onToggleSidebar }: NavbarProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/session", { method: "DELETE" });
    } catch (err) {
      console.error(err);
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 md:px-6 backdrop-blur-sm">
      {/* Left: Mobile toggle & quiet institutional wordmark */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg lg:hidden transition-colors"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" strokeWidth={1.5} />
        </button>

        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/palsu-logo.png"
            alt="Palawan State University Logo"
            className="h-8 w-8 object-contain shrink-0"
          />
          <img
            src="/eteeap-logo.png?v=3"
            alt="ETEEAP Logo"
            className="h-8 w-8 object-contain shrink-0 hidden sm:block"
          />
          <div className="leading-tight">
            <span className="font-semibold text-slate-900 text-sm tracking-tight block">
              PalSU-ETEEAPMS
            </span>
            <span className="text-[11px] text-slate-500 hidden sm:block">
              Palawan State University · Equivalency &amp; Accreditation
            </span>
          </div>
        </Link>
      </div>

      {/* Center: Quiet academic term meta */}
      <div className="hidden xl:flex items-center gap-2 text-xs text-slate-500 font-mono">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
        <span>AY 2026–2027 · Block 1 active</span>
      </div>

      {/* Right: Quiet navigation & authenticated user */}
      <div className="flex items-center gap-3">
        <Link
          href="/about"
          className="hidden md:inline-flex text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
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
          className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#0F2942] hover:bg-[#163859] text-white text-xs font-medium transition-colors"
        >
          Apply for ETEEAP
        </Link>

        {currentUser ? (
          <div className="flex items-center gap-2 pl-3 border-l border-slate-200/80">
            <div className="flex items-center gap-2 text-xs">
              <img
                src={currentUser.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"}
                alt={currentUser.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-200"
              />
              <div className="hidden sm:block text-left">
                <p className="font-medium text-slate-900 leading-none truncate max-w-[140px]">
                  {currentUser.name}
                </p>
                <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                  {ROLE_CONFIGS[currentUser.role]?.label || currentUser.role}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Sign out"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.5} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
