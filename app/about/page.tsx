import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  Compass,
  Target,
  ShieldCheck,
  Award,
  Sparkles,
  HeartHandshake,
  CheckCircle2,
  ArrowRight,
  Home,
  GraduationCap,
  Users,
  BookOpen,
  Scale,
  Globe2,
  Lightbulb,
  Building2,
  FileText,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Vision, Mission, Core Values & Quality Policy | PalSU-ETEEAPMS",
  description:
    "Official Institutional Statements of Palawan State University: Vision, Mission, Quality Policy, EQUALITY Core Values, and Service Pledge.",
};

const CORE_VALUES = [
  {
    letter: "E",
    title: "Excellence in service",
    desc: "Delivering superior public and educational service with the highest standards of competence, dedication, and integrity.",
    color: "from-blue-600 to-indigo-700",
    badgeBg: "bg-blue-100 text-blue-900 border-blue-200",
    icon: Award,
  },
  {
    letter: "Q",
    title: "Quality Assurance",
    desc: "Upholding rigorous institutional standards, continuous program evaluation, and compliance with national and international benchmarks.",
    color: "from-amber-500 to-amber-700",
    badgeBg: "bg-amber-100 text-amber-900 border-amber-200",
    icon: ShieldCheck,
  },
  {
    letter: "U",
    title: "Unity in diversity",
    desc: "Celebrating multicultural heritage, fostering inclusivity, and working collaboratively across diverse communities and backgrounds.",
    color: "from-emerald-600 to-teal-700",
    badgeBg: "bg-emerald-100 text-emerald-900 border-emerald-200",
    icon: Users,
  },
  {
    letter: "A",
    title: "Advocacy for sustainable development",
    desc: "Championing environmental stewardship, biodiversity preservation, and balanced socioeconomic progress for Palawan and the nation.",
    color: "from-green-600 to-emerald-800",
    badgeBg: "bg-green-100 text-green-900 border-green-200",
    icon: Globe2,
  },
  {
    letter: "L",
    title: "Leadership by Example",
    desc: "Inspiring moral courage, ethical governance, and accountability in administrative, academic, and community endeavors.",
    color: "from-blue-700 to-cyan-800",
    badgeBg: "bg-cyan-100 text-cyan-900 border-cyan-200",
    icon: Compass,
  },
  {
    letter: "I",
    title: "Innovation",
    desc: "Pioneering creative educational methodologies, transformative research, cutting-edge technologies, and adaptive learning modalities.",
    color: "from-violet-600 to-purple-800",
    badgeBg: "bg-purple-100 text-purple-900 border-purple-200",
    icon: Lightbulb,
  },
  {
    letter: "T",
    title: "Transparency",
    desc: "Maintaining open communication, clear institutional procedures, and honest stewardship of public trust and resources.",
    color: "from-sky-600 to-blue-700",
    badgeBg: "bg-sky-100 text-sky-900 border-sky-200",
    icon: Scale,
  },
  {
    letter: "Y",
    title: "Youth empowerment",
    desc: "Equipping young minds and lifelong learners with critical skills, professional competencies, and civic leadership for the future.",
    color: "from-rose-600 to-pink-700",
    badgeBg: "bg-rose-100 text-rose-900 border-rose-200",
    icon: Sparkles,
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col relative overflow-hidden">
      {/* Page Watermark Background */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-[0.04] mix-blend-multiply print:hidden"
        style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Top University Brand Bar */}
        <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-30 shadow-2xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            {/* Branding */}
            <Link href="/" className="flex items-center gap-3 group">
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

            {/* Navigation links */}
            <nav className="flex items-center gap-2 sm:gap-3" aria-label="Main Navigation">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-900 hover:bg-slate-100 transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Home</span>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-blue-900 bg-blue-50 border border-blue-200 shadow-2xs"
                aria-current="page"
              >
                <BookOpen className="w-3.5 h-3.5 text-blue-800" />
                <span>About PalSU</span>
              </Link>
              <Link
                href="/apply"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition-all hover:scale-105"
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

        {/* Hero Section */}
        <section className="relative overflow-hidden py-16 md:py-20 bg-gradient-to-b from-blue-950 via-slate-900 to-slate-900 text-white">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-luminosity pointer-events-none"
            style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
            aria-hidden="true"
          />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6 relative z-10">
            {/* Badges and Logos */}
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
              <span>Republic of the Philippines • Palawan State University</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white max-w-4xl mx-auto leading-tight">
                Institutional Statements &amp; Guiding Principles
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
                The institutional foundation guiding Palawan State University toward international recognition, sustainable community transformation, and lifelong education excellence.
              </p>
            </div>

            {/* Quick anchors */}
            <div className="flex flex-wrap justify-center items-center gap-2 pt-2 text-xs">
              <a
                href="#vision-mission"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 font-medium transition-colors border border-white/10"
              >
                Vision &amp; Mission
              </a>
              <a
                href="#quality-policy"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 font-medium transition-colors border border-white/10"
              >
                Quality Policy
              </a>
              <a
                href="#core-values"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 font-medium transition-colors border border-white/10"
              >
                Core Values (EQUALITY)
              </a>
              <a
                href="#service-pledge"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 font-medium transition-colors border border-white/10"
              >
                Service Pledge
              </a>
            </div>
          </div>
        </section>

        {/* Main Content Body */}
        <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-16">
          {/* SECTION 1: VISION & MISSION */}
          <section id="vision-mission" className="space-y-6 scroll-mt-20">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-200 text-xs font-bold uppercase tracking-wide">
                <Compass className="w-3.5 h-3.5 text-blue-700" />
                <span>Our Direction &amp; Purpose</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Vision &amp; Mission
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto">
                Charting our university trajectory toward global standard education and grassroots community empowerment.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {/* VISION CARD */}
              <div className="relative bg-white rounded-2xl border-2 border-blue-200/80 shadow-md hover:shadow-lg transition-all p-7 sm:p-8 flex flex-col justify-between overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-100 via-blue-50 to-transparent rounded-bl-full pointer-events-none -mr-8 -mt-8 transition-transform group-hover:scale-110" />

                <div className="space-y-5 relative z-10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-900 to-indigo-900 text-white flex items-center justify-center shadow-md">
                        <Sparkles className="w-6 h-6 text-amber-300" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                          Institutional Aspiration
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                          VISION
                        </h3>
                      </div>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                      PalSU 2030
                    </span>
                  </div>

                  <blockquote className="border-l-4 border-amber-500 pl-4 py-1 italic text-base sm:text-lg text-slate-800 font-serif leading-relaxed font-medium bg-amber-50/40 rounded-r-xl">
                    “An internationally recognized university that provides relevant and innovative education and research for lifelong learning and sustainable development.”
                  </blockquote>

                  {/* Highlights */}
                  <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Internationally Recognized</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Innovative Education</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Lifelong Learning</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Sustainable Development</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* MISSION CARD */}
              <div className="relative bg-white rounded-2xl border-2 border-emerald-200/80 shadow-md hover:shadow-lg transition-all p-7 sm:p-8 flex flex-col justify-between overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-emerald-100 via-emerald-50 to-transparent rounded-bl-full pointer-events-none -mr-8 -mt-8 transition-transform group-hover:scale-110" />

                <div className="space-y-5 relative z-10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-800 to-teal-900 text-white flex items-center justify-center shadow-md">
                        <Target className="w-6 h-6 text-emerald-200" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                          Institutional Commitment
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                          MISSION
                        </h3>
                      </div>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Core Mandate
                    </span>
                  </div>

                  <blockquote className="border-l-4 border-emerald-600 pl-4 py-1 italic text-base sm:text-lg text-slate-800 font-serif leading-relaxed font-medium bg-emerald-50/40 rounded-r-xl">
                    “The Palawan State University is committed to upgrade the quality of life of the people by providing higher education opportunities through excellent instruction, research, extension, production services and transnational collaboration and innovations.”
                  </blockquote>

                  {/* Highlights */}
                  <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Quality of Life Upgrade</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Instruction &amp; Research</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Extension &amp; Production</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Transnational Programs</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: QUALITY POLICY */}
          <section id="quality-policy" className="space-y-6 scroll-mt-20">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold uppercase tracking-wide">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>Quality Management System</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                QUALITY POLICY
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto">
                Dedicated to compliance, continuous improvement, and the highest levels of stakeholder satisfaction.
              </p>
            </div>

            <div className="bg-gradient-to-br from-white via-amber-50/20 to-blue-50/30 rounded-2xl border-2 border-amber-300/80 shadow-md p-6 sm:p-8 md:p-10 space-y-6 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-200/70 pb-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-md shrink-0">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      Palawan State University Quality Policy
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      ISO &amp; CHED Institutional Quality Assurance Standard
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Quality Management Certified</span>
                  </span>
                </div>
              </div>

              {/* Exact Text */}
              <div className="bg-white rounded-xl p-5 sm:p-6 border border-amber-200/80 shadow-2xs space-y-4">
                <p className="text-base sm:text-lg text-slate-800 leading-relaxed font-medium">
                  We Provide equal opportunities for relevant, innovative and internationally recognized higher education programs and advanced studies for lifelong learning and sustainable development We Strongly commit to deliver excellence in instruction, research, extension and transnational programs in order to meet the increasing levels of stakeholder demand as well as statutory and regulatory requirements. The University shall continue to monitor, review and upgrade its quality management system to ensure compliance with national and international standards and requirements.
                </p>
              </div>

              {/* 3 Pillars Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="bg-white/90 p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
                  <div className="flex items-center gap-2 text-blue-900 font-bold text-sm">
                    <div className="w-6 h-6 rounded-md bg-blue-100 flex items-center justify-center text-xs font-black">
                      1
                    </div>
                    <h4>Equal Opportunities &amp; Advanced Studies</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Providing access to relevant, innovative, and internationally recognized programs for lifelong learning and sustainable growth.
                  </p>
                </div>

                <div className="bg-white/90 p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
                  <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                    <div className="w-6 h-6 rounded-md bg-emerald-100 flex items-center justify-center text-xs font-black">
                      2
                    </div>
                    <h4>Excellence &amp; Compliance</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Meeting rising stakeholder expectations, statutory mandates, and regulatory benchmarks across instruction, research, and extension.
                  </p>
                </div>

                <div className="bg-white/90 p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                    <div className="w-6 h-6 rounded-md bg-amber-100 flex items-center justify-center text-xs font-black">
                      3
                    </div>
                    <h4>Continuous QMS Evolution</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Regularly monitoring, reviewing, and upgrading university systems to align with national and international standards.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: CORE VALUES (EQUALITY) */}
          <section id="core-values" className="space-y-6 scroll-mt-20">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold uppercase tracking-wide">
                <Award className="w-3.5 h-3.5 text-emerald-700" />
                <span>Our Institutional Principles</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                CORE VALUES — EQUALITY
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto">
                The eight foundational values that define the character, service, and governance of Palawan State University.
              </p>
            </div>

            {/* Complete exact text banner */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs text-center space-y-1">
              <span className="text-xs uppercase font-extrabold text-blue-900 tracking-wider">
                Official Declaration of Core Values
              </span>
              <p className="text-sm sm:text-base font-bold text-slate-800 max-w-3xl mx-auto leading-relaxed">
                “Excellence in service, Quality Assurance, Unity in diversity, Advocacy for sustainable development, Leadership by Example, Innovation, Transparency, and Youth empowerment (EQUALITY)”
              </p>
            </div>

            {/* 8 EQUALITY Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {CORE_VALUES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.letter}
                    className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between group hover:-translate-y-0.5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div
                          className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.color} text-white font-black text-xl flex items-center justify-center shadow-md`}
                        >
                          {item.letter}
                        </div>
                        <div className="p-2 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-900 transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-extrabold text-slate-900 text-sm leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 mt-3 flex items-center justify-between text-[11px] font-semibold text-slate-400">
                      <span>Value #{item.letter}</span>
                      <span className="text-blue-800 font-bold">PalSU EQUALITY</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* SECTION 4: SERVICE PLEDGE */}
          <section id="service-pledge" className="space-y-6 scroll-mt-20">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-200 text-xs font-bold uppercase tracking-wide">
                <HeartHandshake className="w-3.5 h-3.5 text-blue-700" />
                <span>Our Promise to the People</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                SERVICE PLEDGE
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto">
                Our public commitment to honest, efficient, transparent, and empathetic public administration.
              </p>
            </div>

            <div className="relative bg-gradient-to-br from-blue-900 via-slate-900 to-blue-950 text-white rounded-2xl p-7 sm:p-10 md:p-12 shadow-xl overflow-hidden">
              <div
                className="absolute inset-0 bg-cover bg-center opacity-10 mix-blend-luminosity pointer-events-none"
                style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
                aria-hidden="true"
              />

              <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur border border-white/20 mx-auto flex items-center justify-center shadow-lg">
                  <HeartHandshake className="w-9 h-9 text-amber-300" />
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold tracking-widest text-amber-300 uppercase">
                    Palawan State University Citizen&apos;s Charter
                  </span>
                  <blockquote className="text-lg sm:text-xl md:text-2xl font-serif italic font-medium leading-relaxed text-slate-100">
                    “The Palawan State University is geared towards serving its stakeholders in the most honest, professional, decent, efficient and transparent means and shall always be concerned about their welfare and development as citizens of this nation.”
                  </blockquote>
                </div>

                {/* 4 Pillars of Service */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-xs">
                  <div className="p-3 rounded-xl bg-white/10 backdrop-blur border border-white/10 text-center">
                    <span className="font-bold text-amber-300 block text-sm">Honest</span>
                    <span className="text-slate-300 text-[11px]">Integrity in all records</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/10 backdrop-blur border border-white/10 text-center">
                    <span className="font-bold text-amber-300 block text-sm">Professional</span>
                    <span className="text-slate-300 text-[11px]">Decent &amp; courteous</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/10 backdrop-blur border border-white/10 text-center">
                    <span className="font-bold text-amber-300 block text-sm">Efficient</span>
                    <span className="text-slate-300 text-[11px]">Timely service delivery</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/10 backdrop-blur border border-white/10 text-center">
                    <span className="font-bold text-amber-300 block text-sm">Transparent</span>
                    <span className="text-slate-300 text-[11px]">Open &amp; accountable</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 5: ETEEAP PROGRAM ALIGNMENT */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wider">
                  Lifelong Learning in Action
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  How ETEEAP Fulfills the University Mandate
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  In direct fulfillment of the PalSU Mission to upgrade the quality of life of our people, the <strong>Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)</strong> provides non-traditional higher education pathways for qualified working professionals. Through rigorous assessment of workplace competencies and flexible modular learning, we convert proven industry expertise into official college degrees.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <Link
                  href="/apply"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
                >
                  <span>Apply for ETEEAP</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors"
                >
                  <span>Return to Home</span>
                </Link>
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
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
                <Link href="/" className="hover:text-blue-900 transition-colors">Home</Link>
                <Link href="/about" className="text-blue-900 font-bold hover:underline">About PalSU</Link>
                <Link href="/apply" className="hover:text-blue-900 transition-colors">Apply</Link>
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
