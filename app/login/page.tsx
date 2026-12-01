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
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    role: "ETEEAP_DIRECTOR",
    name: "Dr. Eleanor Vance",
    email: "director@psu.palawan.edu.ph",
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
    email: "admin@psu.palawan.edu.ph",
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
    email: "staff@psu.palawan.edu.ph",
    title: "Admissions Secretariat",
    badge: "Staff Verification",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    icon: FileCheck,
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    redirect: "/dashboard/staff",
  },
  {
    role: "TEACHER",
    name: "Prof. Roberto Cruz, MBA",
    email: "teacher@psu.palawan.edu.ph",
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
    email: "teresa.aquino@psu.palawan.edu.ph",
    title: "Accountancy & Finance Faculty Assessor",
    badge: "Faculty Assessor (Accountancy)",
    badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-300",
    icon: BookOpen,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    redirect: "/dashboard/teacher",
  },
];

const IS_DEV = process.env.NODE_ENV !== "production";
const DEV_PASSWORD = "Palsu@dev2025"; // dev seed only; branch is dead-code-eliminated in production builds

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"credentials" | "quick">("credentials");

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      const data = await res.json().catch(() => ({} as any));

      if (res.ok && data.user) {
        const dest = getRoleRedirect(data.user.role);
        router.replace(dest);
        router.refresh();
      } else {
        setErrorMsg(
          data.error ||
            (res.status === 401
              ? "Invalid email or password."
              : `Sign-in failed (HTTP ${res.status}).`)
        );
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected connection error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (account: typeof DEMO_ACCOUNTS[0]) => {
    // Prefill only; user presses Sign in. Dev password is never bundled in production.
    setEmail(account.email);
    setPassword(IS_DEV ? DEV_PASSWORD : "");
    setShowPassword(false);
    setErrorMsg(null);
    setActiveTab("credentials");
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
        <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-sm px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/palsu-logo.png"
              alt="Palawan State University Seal"
              className="h-8 w-8 object-contain"
            />
            <img
              src="/eteeap-logo.png?v=3"
              alt="ETEEAP Emblem"
              className="h-8 w-8 object-contain"
            />
            <div className="pl-1 border-l border-slate-200">
              <div className="text-sm font-semibold tracking-tight text-slate-900 leading-none">
                PalSU-ETEEAPMS
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-none">
                Palawan State University
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            ← Return to home
          </Link>
        </header>

        {/* Main Container */}
        <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8">
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">

            {/* Left Hero Column (Institutional Branding) */}
            <div className="md:col-span-5 psu-gradient p-6 sm:p-8 text-white flex flex-col justify-between relative overflow-hidden">
              {/* Campus Background with low opacity overlay */}
              <div
                className="absolute inset-0 bg-cover bg-center opacity-10 mix-blend-luminosity pointer-events-none"
                style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
                aria-hidden="true"
              />

              <div className="relative z-10 space-y-5">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/palsu-logo.png"
                    alt="PalSU Official Seal"
                    className="w-10 h-10 object-contain"
                  />
                  <img
                    src="/eteeap-logo.png?v=3"
                    alt="ETEEAP Logo"
                    className="w-10 h-10 object-contain"
                  />
                  <div className="pl-1 border-l border-white/15">
                    <p className="text-xs text-slate-200 font-medium">Palawan State University</p>
                    <p className="text-[11px] text-slate-300/80">ETEEAP Academic Portal</p>
                  </div>
                </div>

                <h2 className="text-2xl sm:text-[26px] font-semibold tracking-tight leading-tight">
                  Institutional sign-in
                </h2>

                <p className="text-xs sm:text-sm text-slate-200/85 leading-relaxed font-normal">
                  Access equivalency accreditations, modular class schedules, CHED document verification, and graduation clearance.
                </p>

                <div className="pt-2 space-y-2.5 text-xs text-slate-200/90">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" strokeWidth={1.5} />
                    <span>Dual Director &amp; Faculty endorsement</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" strokeWidth={1.5} />
                    <span>Rule-based PLA competency mapping</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" strokeWidth={1.5} />
                    <span>Immutable RBAC audit trail &amp; clearance</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 pt-8 border-t border-white/10 text-[11px] font-mono text-slate-300/80 flex items-center justify-between">
                <span>AY 2026–2027 · Block 1</span>
                <span className="text-emerald-300">System online</span>
              </div>
            </div>

          {/* Right Form Column */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              {/* Tab Selector */}
              <div className="flex border-b border-slate-200 pb-3 gap-5 mb-6">
                <button
                  onClick={() => setActiveTab("credentials")}
                  className={`text-xs font-semibold transition-colors relative pb-1 ${
                    activeTab === "credentials"
                      ? "text-[#0F2942] border-b-2 border-[#0F2942]"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Institutional sign-in
                </button>
                {IS_DEV && (
                <button
                  onClick={() => setActiveTab("quick")}
                  className={`text-xs font-semibold transition-colors relative pb-1 flex items-center gap-1.5 ${
                    activeTab === "quick"
                      ? "text-[#0F2942] border-b-2 border-[#0F2942]"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5 text-amber-700" strokeWidth={1.5} />
                  <span>Quick role sign-in</span>
                </button>
                )}
              </div>

              {/* Error Message */}
              {errorMsg && (
                <div className="mb-4 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" strokeWidth={1.5} />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* TAB 1: Standard Credential Form */}
              {activeTab === "credentials" && (
                <form onSubmit={handleCredentialLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Institutional email address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                      <input
                        type="email"
                        required
                        placeholder="username@psu.palawan.edu.ph"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-slate-700">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => alert("Please contact the PalSU ICTO Helpdesk to reset your password.")}
                        className="text-[11px] text-[#0F2942] hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                        ) : (
                          <Eye className="w-4 h-4" strokeWidth={1.5} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="rounded border-slate-300 text-[#0F2942] focus:ring-[#0F2942]"
                      />
                      <span>Remember this device</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 rounded-lg bg-[#0F2942] hover:bg-[#163A5C] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 mt-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Authenticating with PalSU Directory...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign in to portal</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                      </>
                    )}
                  </button>

                  <div className="pt-3 border-t border-slate-100 space-y-2 text-center">
                    <p className="text-[11px] text-slate-500 leading-normal">
                      <strong className="font-medium text-slate-700">New applicants:</strong> Log in using your assigned institutional email (<code className="bg-slate-100 px-1 py-0.5 rounded text-[#0F2942] font-mono">YYYY_PPPP###@psu.palawan.edu.ph</code>) issued by the ETEEAP Office.
                    </p>
                    <div className="flex items-center justify-center gap-1 text-xs text-slate-600">
                      <span>Haven&apos;t submitted your application yet?</span>
                      <Link href="/apply" className="text-[#0F2942] font-semibold hover:underline">
                        Apply now →
                      </Link>
                    </div>
                  </div>
                </form>
              )}

              {/* TAB 2: Quick Role Institutional Accounts */}
              {IS_DEV && activeTab === "quick" && (
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-500 mb-3">
                    Select an institutional role to prefill the sign-in form{IS_DEV ? " (dev password included)" : ""}, then press Sign in:
                  </p>

                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {DEMO_ACCOUNTS.map((acc) => {
                      const Icon = acc.icon;
                      return (
                        <div
                          key={acc.email}
                          onClick={() => handleQuickLogin(acc)}
                          className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={acc.avatar}
                              alt={acc.name}
                              className="w-9 h-9 rounded-full object-cover border border-slate-200"
                            />
                            <div>
                              <div className="font-semibold text-xs text-slate-900 group-hover:text-[#0F2942] transition-colors">
                                {acc.name}
                              </div>
                              <div className="text-[11px] font-mono text-slate-500">
                                {acc.email}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${acc.badgeColor}`}
                            >
                              <Icon className="w-3 h-3" strokeWidth={1.5} />
                              {acc.role.replace("_", " ")}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0F2942] transition-colors" strokeWidth={1.5} />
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
              Secured by PalSU Information &amp; Communications Technology Office · ETEEAP Desk
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-200/80 bg-white">
        © 2026 Palawan State University · Expanded Tertiary Education Equivalency and Accreditation Program
      </footer>
      </div>
    </div>
  );
}
