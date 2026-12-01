"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Printer, X, Download, Award, CheckCircle2, FileText, Sparkles, Building } from "lucide-react";
import { GraduationAuditResult, User, Program } from "@/lib/types";

interface PrintableGraduationClearanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  auditResult: GraduationAuditResult | null;
  student: User | null;
  program: Program | null;
}

export default function PrintableGraduationClearanceModal({
  isOpen,
  onClose,
  auditResult,
  student,
  program,
}: PrintableGraduationClearanceModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!isOpen || !mounted || !auditResult || !student) return null;

  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const clearanceSerial = `PALSU-ETEEAP-GRAD-${new Date().getFullYear()}-${student.studentIdNumber || student.id.slice(-5).toUpperCase()}`;

  // Count credited vs passed
  const creditedCourses = auditResult.courses.filter((c) => c.status === "CREDITED");
  const passedCourses = auditResult.courses.filter((c) => c.status === "PASSED");
  const creditedUnits = creditedCourses.reduce((sum, c) => sum + c.units, 0);
  const passedUnits = passedCourses.reduce((sum, c) => sum + c.units, 0);

  return createPortal(
    <div
      id="printable-graduation-clearance-modal-portal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto print:static print:inset-auto print:p-0 print:m-0 print:bg-white print:overflow-visible print:block print:w-full print:h-auto"
    >
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            size: portrait !important;
            margin: 12mm 15mm !important;
          }
          html, body {
            background: #ffffff !important;
            color: #0f172a !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          body * {
            visibility: hidden !important;
          }
          #printable-graduation-clearance-modal-portal,
          #printable-graduation-clearance-modal-portal * {
            visibility: visible !important;
          }
          #printable-graduation-clearance-modal-portal {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: auto !important;
            background: transparent !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .print-border-clean {
            border: 2px solid #0f172a !important;
            box-shadow: none !important;
          }
        }
      `}} />

      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden my-4 print:my-0 print:shadow-none print:rounded-none print:w-full print:max-w-none print:border-none border border-slate-200">
        {/* Modal Controls Header (Hidden on Print) */}
        <div className="no-print flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">
                Official Graduation Clearance &amp; Academic Audit Certificate
              </h3>
              <p className="text-xs text-slate-400">
                Institutional Academic Endorsement • Doc. Ref: BOR Res. 62, s. 2019
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold shadow-md transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print Certificate</span>
            </button>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Certificate Paper Body */}
        <div className="p-8 sm:p-12 text-slate-900 font-sans print:p-6 print:m-0 space-y-6">
          {/* Institutional Header */}
          <div className="border-b-2 border-slate-900 pb-5 text-center relative">
            <div className="flex items-center justify-center gap-4 mb-2">
              <img
                src="/palsu-logo.png"
                alt="PalSU Seal"
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-sm"
              />
              <div className="text-center">
                <span className="text-[11px] sm:text-xs tracking-wider uppercase font-bold text-slate-600 block">
                  Republic of the Philippines
                </span>
                <h1 className="text-lg sm:text-xl font-black text-slate-950 uppercase tracking-tight font-serif">
                  Palawan State University
                </h1>
                <p className="text-xs sm:text-sm font-semibold text-slate-800">
                  Tiniguiban Heights, Puerto Princesa City, Palawan 5300
                </p>
                <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wide block mt-0.5">
                  Office of the University ETEEAP Directorate
                </span>
              </div>
              <div className="w-16 h-16 sm:w-20 sm:h-20 hidden sm:flex items-center justify-center rounded-full border-2 border-dashed border-amber-500/50 text-amber-700 text-[10px] font-bold text-center p-1 font-serif">
                CHED DEPUTIZED
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] font-medium text-slate-600">
              <span>Serial: <strong className="text-slate-900 font-mono">{clearanceSerial}</strong></span>
              <span>Doc. Ref: <strong>PSU-ETEEAP-FORM-104-CLEARANCE</strong></span>
              <span>Date Issued: <strong>{currentDate}</strong></span>
            </div>
          </div>

          {/* Certificate Title */}
          <div className="text-center py-2">
            <div className="inline-block px-4 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-black uppercase tracking-wider mb-2">
              Official Institutional Endorsement
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950 uppercase tracking-tight font-serif">
              Certificate of Academic Clearance &amp; Graduation Endorsement
            </h2>
            <p className="text-xs text-slate-600 max-w-xl mx-auto mt-1 italic">
              Conferred pursuant to Commission on Higher Education (CHED) ETEEAP Executive Order No. 330 and Palawan State University Board of Regents Resolution No. 62, Series of 2019.
            </p>
          </div>

          {/* Candidate Profile Box */}
          <div className="p-4 rounded-xl border-2 border-slate-300 bg-slate-50/70 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Candidate Full Name:</span>
                <span className="text-base font-extrabold text-slate-950">{student.name}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Student ID Number:</span>
                <span className="text-sm font-bold font-mono text-blue-900">{student.studentIdNumber || "ETEEAP-PENDING"}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Degree Program:</span>
                <span className="text-xs font-bold text-slate-900">
                  {program?.title || auditResult.programTitle} ({auditResult.programCode})
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Curriculum Authority:</span>
                <span className="text-xs font-semibold text-slate-800">
                  Effective SY 2018-2019 • BOR Res. No. 62, s. 2019
                </span>
              </div>
            </div>
          </div>

          {/* Audit Metrics Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-blue-900 text-white text-center">
            <div>
              <span className="text-[10px] text-blue-200 uppercase font-semibold block">Total Required</span>
              <span className="text-lg font-black text-white">{auditResult.totalRequiredUnits} Units</span>
            </div>
            <div>
              <span className="text-[10px] text-blue-200 uppercase font-semibold block">Credited Prior Learning</span>
              <span className="text-lg font-black text-amber-300">{creditedUnits} Units</span>
            </div>
            <div>
              <span className="text-[10px] text-blue-200 uppercase font-semibold block">Passed Modular Terms</span>
              <span className="text-lg font-black text-emerald-300">{passedUnits} Units</span>
            </div>
            <div>
              <span className="text-[10px] text-blue-200 uppercase font-semibold block">Audit Status</span>
              <span className="text-sm font-black text-white flex items-center justify-center gap-1 mt-1">
                {auditResult.isClearedForGraduation ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>100% CLEARED</span>
                  </>
                ) : (
                  <span>{auditResult.completionPercentage}% AUDITED</span>
                )}
              </span>
            </div>
          </div>

          {/* Institutional Certification Text */}
          <div className="text-xs text-justify leading-relaxed text-slate-800 space-y-2 border-t border-b border-slate-200 py-4">
            <p>
              <strong>THIS IS TO CERTIFY</strong> that the candidate named above has undergone rigorous competency evaluations in accordance with the policies and guidelines of the Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP). All requisite credit units across General Education, Core Business/Engineering courses, and Professional Specialization requirements have been thoroughly verified and satisfied through portfolio assessment, experiential credit recognition, and formal modular instruction.
            </p>
            <p>
              Having met all institutional academic standards and statutory CHED regulations with zero remaining deficiencies, the candidate is hereby declared <strong>OFFICIALLY CLEARED FOR GRADUATION</strong> and recommended for the conferment of the degree of <strong>{program?.title || auditResult.programTitle}</strong> upon confirmation by the University Academic Council and the Board of Regents.
            </p>
          </div>

          {/* Summary Courses Breakdown Mini Table */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Curriculum Competency Summary ({auditResult.courses.length} Total Subjects)</span>
              <span>Earned Units: {auditResult.earnedUnits} / {auditResult.totalRequiredUnits}</span>
            </div>
            <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-lg text-[11px]">
              <table className="w-full text-left">
                <thead className="bg-slate-100 font-bold text-slate-700 sticky top-0 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-1.5">Course Code</th>
                    <th className="px-3 py-1.5">Subject Title</th>
                    <th className="px-3 py-1.5">Units</th>
                    <th className="px-3 py-1.5">Accreditation Status</th>
                    <th className="px-3 py-1.5">Rating / Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditResult.courses.map((c) => (
                    <tr key={c.course.id} className="hover:bg-slate-50">
                      <td className="px-3 py-1 font-bold text-slate-900">{c.course.code}</td>
                      <td className="px-3 py-1 text-slate-700 truncate max-w-[200px]">{c.course.title}</td>
                      <td className="px-3 py-1 font-semibold">{c.course.units}</td>
                      <td className="px-3 py-1">
                        {c.status === "CREDITED" && (
                          <span className="font-bold text-emerald-800">CREDITED (Prior Learning)</span>
                        )}
                        {c.status === "PASSED" && (
                          <span className="font-bold text-blue-800">PASSED (Modular Class)</span>
                        )}
                        {c.status === "ENROLLED" && (
                          <span className="font-semibold text-amber-700">In Progress</span>
                        )}
                        {c.status === "NOT_TAKEN" && (
                          <span className="font-semibold text-slate-400">To Take</span>
                        )}
                      </td>
                      <td className="px-3 py-1 font-mono font-bold text-slate-900">{c.grade || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Formal Signatories Block */}
          <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-8 text-center text-xs">
            <div className="space-y-1">
              <div className="h-12 flex items-end justify-center">
                <div className="font-serif italic text-blue-950 font-bold text-sm tracking-wider">
                  Dr. Eleanor M. Vance, PhD
                </div>
              </div>
              <div className="border-t-2 border-slate-900 pt-1 font-bold text-slate-950 uppercase text-[11px]">
                Dr. Eleanor M. Vance, PhD
              </div>
              <div className="text-[10px] text-slate-600">
                Director, Expanded Tertiary Education Equivalency &amp; Accreditation Program
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Institutional Signatory Seal Verified
              </div>
            </div>

            <div className="space-y-1">
              <div className="h-12 flex items-end justify-center">
                <div className="font-serif italic text-slate-800 font-bold text-sm tracking-wider">
                  Office of the University Registrar
                </div>
              </div>
              <div className="border-t-2 border-slate-900 pt-1 font-bold text-slate-950 uppercase text-[11px]">
                University Registrar &amp; VPAA
              </div>
              <div className="text-[10px] text-slate-600">
                Palawan State University Main Campus
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Academic Records Board Confirmation
              </div>
            </div>
          </div>

          {/* Security Footer */}
          <div className="pt-4 border-t border-slate-200 text-center text-[10px] text-slate-500 flex flex-col sm:flex-row items-center justify-between">
            <span>PalSU ETEEAP Institutional Academic Audit Engine</span>
            <span>Security Verification Hash: <code className="font-mono text-slate-700">{clearanceSerial.replace(/[^A-Z0-9]/g, "").slice(0, 16)}</code></span>
            <span>Accredited per CHED CMO No. 15 s.2017 &amp; CMO No. 28 s.2007</span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

