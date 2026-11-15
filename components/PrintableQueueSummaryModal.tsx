"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Printer, X, Users, ShieldCheck, CheckCircle2 } from "lucide-react";
import { User as UserType, Program } from "@/lib/types";

interface PrintableQueueSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicants: UserType[];
  students: UserType[];
  programs: Program[];
}

export default function PrintableQueueSummaryModal({
  isOpen,
  onClose,
  applicants,
  students,
  programs,
}: PrintableQueueSummaryModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Combine and deduplicate
  const allCandidatesMap = new Map<string, UserType>();
  applicants.forEach((a) => allCandidatesMap.set(a.id, a));
  students.forEach((s) => allCandidatesMap.set(s.id, { ...allCandidatesMap.get(s.id), ...s }));
  const allCandidates = Array.from(allCandidatesMap.values());

  const totalCount = allCandidates.length;
  const enrolledCount = allCandidates.filter((c) => c.enrollmentStatus === "ENROLLED").length;
  const interviewCount = allCandidates.filter((c) => c.interviewDate || c.enrollmentStatus === "FOR_INTERVIEW").length;
  const pendingPasswordCount = allCandidates.filter((c) => !c.passwordSet || !c.isApproved).length;

  return createPortal(
    <div
      id="printable-queue-modal-portal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto print:static print:inset-auto print:p-0 print:m-0 print:bg-white print:overflow-visible print:block print:w-full print:h-auto"
    >
      {/* Print Stylesheet */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            size: landscape !important;
            margin: 8mm 10mm !important;
          }

          html, body {
            background: #ffffff !important;
            color: #0f172a !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body > *:not(#printable-queue-modal-portal) {
            display: none !important;
          }

          #printable-queue-modal-portal {
            display: block !important;
            position: static !important;
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            overflow: visible !important;
            visibility: visible !important;
          }

          #printable-queue-modal-portal * {
            visibility: visible !important;
          }
        }
      ` }} />

      <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh] print:max-h-none print:h-auto print:overflow-visible print:rounded-none print:shadow-none print:border-none">
        {/* Floating Top Controls (Hidden on Print) */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-3.5 bg-slate-900 text-white shadow-md print:hidden">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            <span className="font-extrabold text-sm tracking-wide">
              PalSU Admissions &amp; Registrar Master Queue Summary Report
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-all hover:scale-105"
            >
              <Printer className="w-4 h-4" />
              <span>Print Queue Summary</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper Content */}
        <div className="p-8 sm:p-10 text-slate-900 bg-white overflow-y-auto print:p-0 print:overflow-visible font-sans text-xs leading-relaxed">
          {/* Header */}
          <div className="border-b-2 border-slate-900 pb-3 mb-4 flex items-center justify-between">
            <img src="/palsu-logo.png" alt="PalSU Seal" className="w-16 h-16 object-contain shrink-0" />
            <div className="text-center flex-1 px-4">
              <div className="text-[10px] tracking-widest uppercase text-slate-600 font-bold">
                Republic of the Philippines
              </div>
              <div className="text-lg font-bold font-serif text-slate-900 uppercase">
                Palawan State University
              </div>
              <div className="text-xs font-semibold text-blue-900">
                Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)
              </div>
              <div className="text-[10px] text-slate-500">
                Office of Admissions &amp; Registrar Secretariat • Puerto Princesa City, Palawan
              </div>
              <div className="mt-1 font-bold text-slate-900 text-xs uppercase tracking-wide">
                ADMISSIONS MASTER CANDIDATE QUEUE &amp; REGULATORY STATUS REPORT
              </div>
            </div>
            <div className="w-24 text-right text-[10px] text-slate-500 shrink-0 font-mono">
              <div className="font-bold text-slate-800 font-sans">Report Date:</div>
              <div>{currentDate}</div>
              <div className="font-sans text-[9px] text-blue-900 mt-0.5">AY 2025-2026</div>
            </div>
          </div>

          {/* Metric Summary Bar */}
          <div className="grid grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 mb-4 text-center">
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Total In Queue</span>
              <span className="text-lg font-black text-slate-900">{totalCount}</span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Pending Passwords</span>
              <span className="text-lg font-black text-amber-600">{pendingPasswordCount}</span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold block">For Interview</span>
              <span className="text-lg font-black text-blue-900">{interviewCount}</span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Officially Enrolled</span>
              <span className="text-lg font-black text-emerald-600">{enrolledCount}</span>
            </div>
          </div>

          {/* Program Distribution Row */}
          <div className="mb-4 text-xs">
            <span className="font-bold text-slate-700 block mb-1">
              Curriculum Track Breakdown Across Official PalSU Curricula:
            </span>
            <div className="grid grid-cols-5 gap-2">
              {programs.map((p) => {
                const count = allCandidates.filter((c) => c.programId === p.id).length;
                return (
                  <div key={p.id} className="p-2 rounded-lg bg-blue-50/60 border border-blue-200 text-center">
                    <span className="font-bold text-blue-950 block">{p.code}</span>
                    <span className="text-slate-500 text-[10px]">{p.totalUnits} Units</span>
                    <span className="font-black text-blue-800 text-sm block mt-0.5">{count} Candidates</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Candidate Table */}
          <div className="border border-slate-300 rounded-lg overflow-hidden mb-6">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-2 border-r border-slate-300 w-8 text-center">#</th>
                  <th className="p-2 border-r border-slate-300">Candidate Name</th>
                  <th className="p-2 border-r border-slate-300">Student ID / Email</th>
                  <th className="p-2 border-r border-slate-300">Degree Program</th>
                  <th className="p-2 border-r border-slate-300">Interview Schedule</th>
                  <th className="p-2 border-r border-slate-300">COR Receipt</th>
                  <th className="p-2 text-center w-28">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {allCandidates.map((c, idx) => {
                  const prog = programs.find((p) => p.id === c.programId);
                  return (
                    <tr key={c.id || idx} className="hover:bg-slate-50">
                      <td className="p-2 border-r border-slate-300 text-center text-slate-500 font-bold">
                        {idx + 1}
                      </td>
                      <td className="p-2 border-r border-slate-300 font-bold text-slate-900">
                        {c.name}
                        {c.phone && <span className="block text-[10px] text-slate-500 font-normal">{c.phone}</span>}
                      </td>
                      <td className="p-2 border-r border-slate-300 font-mono text-[10px]">
                        {c.studentIdNumber && (
                          <span className="font-bold text-emerald-800 block">{c.studentIdNumber}</span>
                        )}
                        <span className="text-slate-600">{c.email}</span>
                      </td>
                      <td className="p-2 border-r border-slate-300">
                        <span className="font-bold text-blue-900">{prog?.code || "ETEEAP"}</span>
                        <span className="text-[10px] text-slate-500 block truncate max-w-xs">{prog?.title}</span>
                      </td>
                      <td className="p-2 border-r border-slate-300 text-[10px] text-slate-700">
                        {c.interviewDate ? (
                          <span className="font-semibold">{c.interviewDate} ({c.interviewTime || "10:00 AM"})</span>
                        ) : (
                          <span className="text-slate-400 italic">Not yet scheduled</span>
                        )}
                      </td>
                      <td className="p-2 border-r border-slate-300 font-mono text-[10px]">
                        {c.corReceiptNo ? (
                          <span className="font-bold text-emerald-800">{c.corReceiptNo}</span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="p-2 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            c.enrollmentStatus === "ENROLLED"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : c.interviewDate
                              ? "bg-blue-100 text-blue-800 border border-blue-300"
                              : "bg-amber-100 text-amber-800 border border-amber-300"
                          }`}
                        >
                          {c.enrollmentStatus || (!c.passwordSet ? "PENDING" : "ACTIVE")}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Certification & Signatures */}
          <div className="grid grid-cols-2 gap-8 pt-4 border-t border-slate-300 text-xs">
            <div>
              <p className="text-slate-500 text-[10px] mb-8">Prepared and Certified Correct by:</p>
              <div className="font-bold text-slate-900 uppercase">Maria Clara Santos, PTRP</div>
              <div className="text-slate-600 text-[11px]">Admissions &amp; Verification Secretariat Desk</div>
              <div className="text-slate-500 text-[10px]">PalSU ETEEAP Center</div>
            </div>
            <div>
              <p className="text-slate-500 text-[10px] mb-8">Attested and Received by:</p>
              <div className="font-bold text-slate-900 uppercase">Dr. Eduardo Santos, Ph.D.</div>
              <div className="text-slate-600 text-[11px]">Director, PalSU ETEEAP Center</div>
              <div className="text-slate-500 text-[10px]">Palawan State University</div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
