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
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    role: "ETEEAP_DIRECTOR",
    name: "Dr. Eleanor Vance",
    email: "director@palsu.edu.ph",
    title: "University ETEEAP Director",
    badge: "Director Portal",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    icon: GraduationCap,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    redirect: "/dashboard/director",
  },
  {
    role: "SYSTEM_ADMIN",
    name: "Engr. Marcus Brody",
    email: "admin@palsu.edu.ph",
    title: "System Administrator",
    badge: "Admin Control",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-300",
    icon: ShieldCheck,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    redirect: "/dashboard/admin",
  },
  {
    role: "OFFICE_STAFF",
    name: "Maria Santos",
    email: "staff@palsu.edu.ph",
    title: "Admissions & Registrar",
    badge: "Staff Verification",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    icon: FileCheck,
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    redirect: "/dashboard/staff",
  },
  {
    role: "TEACHER",
    name: "Prof. Roberto Cruz, MBA",
    email: "teacher@palsu.edu.ph",
    title: "College of Business Faculty Assessor",
    badge: "Faculty Assessor (Business)",
    badgeColor: "bg-purple-100 text-purple-800 border-purple-300",
    icon: BookOpen,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    redirect: "/dashboard/teacher",
  },
  {
    role: "TEACHER",
    name: "Dr. Teresa Aquino, CPA",
    email: "teresa.aquino@palsu.edu.ph",
    title: "Accountancy & Finance Faculty Assessor",
    badge: "Faculty Assessor (Accountancy)",
    badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-300",
    icon: BookOpen,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    redirect: "/dashboard/teacher",
  },
  {
    role: "STUDENT",
    name: "Juan Dela Cruz",
    email: "student@palsu.edu.ph",
    title: "Working Professional Candidate",
    badge: "Candidate Hub",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
    icon: UserCheck,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    redirect: "/dashboard/student",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"credentials" | "quick">("credentials");

  // Form states
  const [email, setEmail] = useState("director@palsu.edu.ph");
  const [password, setPassword] = useState("••••••••");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const getRoleRedirect = (role: string) => {
    switch (role) {
      case "SYSTEM_ADMIN":
        return "/dashboard/admin";
      case "ETEEAP_DIRECTOR":
        return "/dashboard/director";
      case "OFFICE_STAFF":
        return "/dashboard/staff";
      case "TEACHER":
        return "/dashboard/teacher";
      case "STUDENT":
      default:
        return "/dashboard/student";
    }
  };

  const handleCredentialLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (res.ok && data.user) {
        const dest = getRoleRedirect(data.user.role);
        router.push(dest);
      } else {
        setErrorMsg(data.error || "Authentication failed. Please check your credentials.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected connection error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (account: typeof DEMO_ACCOUNTS[0]) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: account.email }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        router.push(account.redirect);
      } else {
        setErrorMsg(data.error || "Failed to switch persona.");
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between relative overflow-hidden">
      {/* Background Watermark */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-[0.05] mix-blend-multiply print:hidden"
        style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
        aria-hidden="true"
      />

      <div className="relative z-10 min-h-screen flex flex-col justify-between">
        {/* Top Header */}
        <header className="border-b border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 border border-slate-200 shadow-sm">
              <img
                src="/palsu-logo.png"
                alt="Palawan State University Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 border border-slate-200 shadow-sm">
              <img
                src="/eteeap-logo.png?v=3"
                alt="ETEEAP Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 text-base leading-none">
                  PalSU-ETEEAPMS
                </span>
                <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black px-1.5 py-0.5 rounded">
                  Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Palawan State University
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="text-xs font-semibold text-slate-600 hover:text-blue-900 hover:underline"
          >
            ← Return to Home
          </Link>
        </header>

        {/* Main Container */}
        <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8">
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-3xl border border-slate-200 bg-white shadow-xl overflow-hidden">
            
            {/* Left Hero Column (Institutional Branding) */}
            <div className="md:col-span-5 psu-gradient p-6 sm:p-8 text-white flex flex-col justify-between relative overflow-hidden">
              {/* Campus Background with low opacity overlay */}
              <div
                className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-luminosity pointer-events-none"
                style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
                aria-hidden="true"
              />

              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-1 rounded-xl bg-white/10 backdrop-blur border border-white/20 shadow-md inline-block shrink-0">
                    <img
                      src="/palsu-logo.png"
                      alt="PalSU Official Seal"
                      className="w-12 h-12 object-contain"
                    />
                  </div>
                  <div className="p-1 rounded-xl bg-white/10 backdrop-blur border border-white/20 shadow-md inline-block shrink-0">
                    <img
                      src="/eteeap-logo.png?v=3"
                      alt="ETEEAP Logo"
                      className="w-12 h-12 object-contain"
                    />
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-amber-300 text-[11px] font-semibold">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      <span>CHED Accredited</span>
                    </div>
                    <p className="text-[11px] text-blue-200 mt-0.5 font-medium">Palawan State University</p>
                  </div>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                  Single Sign-On <br />
                  <span className="text-amber-400">Institutional Access</span>
                </h2>

                <p className="text-xs sm:text-sm text-blue-100/80 leading-relaxed font-normal">
                  Sign in to your PalSU ETEEAP portal to manage equivalency accreditations, modular class schedules, document verifications, and graduation clearance.
                </p>

              <div className="pt-2 space-y-2.5 text-xs text-blue-100/90">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Dual Director &amp; Faculty Endorsement</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Automated Schedule Conflict Checks</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Prerequisite &amp; Prior Learning Verification</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-8 border-t border-white/10 text-[11px] text-blue-200/60 flex items-center justify-between">
              <span>AY 2025-2026 • Block 1 (Aug 31 – Oct 3)</span>
              <span className="text-emerald-400 font-semibold">● System Online</span>
            </div>

            {/* Background decorative glow */}
            <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
          </div>

          {/* Right Form Column */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              {/* Tab Selector */}
              <div className="flex border-b border-slate-200 pb-3 gap-4 mb-6">
                <button
                  onClick={() => setActiveTab("credentials")}
                  className={`text-xs font-bold transition-all relative pb-1 ${
                    activeTab === "credentials"
                      ? "text-blue-900 border-b-2 border-blue-900"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  Institutional Sign-In
                </button>
                <button
                  onClick={() => setActiveTab("quick")}
                  className={`text-xs font-bold transition-all relative pb-1 flex items-center gap-1.5 ${
                    activeTab === "quick"
                      ? "text-blue-900 border-b-2 border-blue-900"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Quick Role Sign-In</span>
                </button>
              </div>

              {/* Error Message */}
              {errorMsg && (
                <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* TAB 1: Standard Credential Form */}
              {activeTab === "credentials" && (
                <form onSubmit={handleCredentialLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Institutional Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        placeholder="username@palsu.edu.ph"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-slate-700">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => alert("Please contact the PalSU ICTO Helpdesk or use the Quick Role Sign-In tab.")}
                        className="text-[11px] text-blue-700 hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="rounded border-slate-300 text-blue-900 focus:ring-blue-500"
                      />
                      <span>Remember this device</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-sm shadow-md transition-all hover:scale-[1.01] flex items-center justify-center gap-2 mt-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Authenticating with PalSU Directory...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In to Portal</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="pt-3 border-t border-slate-100 space-y-2 text-center">
                    <p className="text-[11px] text-slate-500 leading-normal">
                      <strong>New Applicants:</strong> Log in using your assigned institutional email (format: <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-900 font-mono">YYYY_PPPP###@palsu.edu.ph</code>) and password issued by the ETEEAP Director or Office Staff.
                    </p>
                    <div className="flex items-center justify-center gap-1 text-xs font-semibold text-slate-700">
                      <span>Haven&apos;t submitted your application yet?</span>
                      <Link href="/apply" className="text-blue-900 font-bold hover:underline">
                        Apply Now →
                      </Link>
                    </div>
                  </div>
                </form>
              )}

              {/* TAB 2: Quick Role Institutional Accounts */}
              {activeTab === "quick" && (
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-500 mb-3">
                    Click any institutional account below to sign in directly to your assigned role portal:
                  </p>

                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {DEMO_ACCOUNTS.map((acc) => {
                      const Icon = acc.icon;
                      return (
                        <div
                          key={acc.email}
                          onClick={() => handleQuickLogin(acc)}
                          className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50/70 hover:bg-blue-50/40 cursor-pointer transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={acc.avatar}
                              alt={acc.name}
                              className="w-9 h-9 rounded-full object-cover border border-slate-200"
                            />
                            <div>
                              <div className="font-bold text-xs text-slate-900 group-hover:text-blue-900 transition-colors">
                                {acc.name}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {acc.email}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${acc.badgeColor}`}
                            >
                              <Icon className="w-3 h-3" />
                              {acc.role.replace("_", " ")}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 group-hover:text-blue-900 transition-all" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Security Footer */}
            <div className="pt-6 border-t border-slate-100 text-[11px] text-slate-400 text-center">
              Secured by PalSU Information &amp; Communications Technology Office • ETEEAP Desk
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-100">
        © 2025 Palawan State University • Expanded Tertiary Education Equivalency and Accreditation Program
      </footer>
      </div>
    </div>
  );
}
