"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Printer, X, Download, ShieldCheck, CheckCircle2, User, FileText } from "lucide-react";
import { User as UserType, Program } from "@/lib/types";
import { ETEEAP_10_REQUIREMENTS } from "@/lib/business-logic";

interface PrintableEndorsementModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: UserType | null;
  program: Program | null;
  approvedCount: number;
}

export default function PrintableEndorsementModal({
  isOpen,
  onClose,
  student,
  program,
  approvedCount,
}: PrintableEndorsementModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted || !student) return null;

  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const refNo = `PalSU-ETEEAP-ADM-${new Date().getFullYear()}-${student.id.replace(/[^0-9]/g, "").padStart(4, "0") || "0118"}`;

  return createPortal(
    <div
      id="printable-endorsement-modal-portal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto print:static print:inset-auto print:p-0 print:m-0 print:bg-white print:overflow-visible print:block print:w-full print:h-auto"
    >
      {/* Print Stylesheet */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            size: portrait !important;
            margin: 10mm 12mm !important;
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

          body > *:not(#printable-endorsement-modal-portal) {
            display: none !important;
          }

          #printable-endorsement-modal-portal {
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

          #printable-endorsement-modal-portal * {
            visibility: visible !important;
          }
        }
      ` }} />

      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh] print:max-h-none print:h-auto print:overflow-visible print:rounded-none print:shadow-none print:border-none">
        {/* Floating Top Controls (Hidden on Print) */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-3.5 bg-slate-900 text-white shadow-md print:hidden">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <span className="font-extrabold text-sm tracking-wide">
              Official PalSU Candidate Admission Endorsement Slip
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-all hover:scale-105"
            >
              <Printer className="w-4 h-4" />
              <span>Print Endorsement Slip</span>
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
        <div className="p-8 sm:p-12 text-slate-900 bg-white overflow-y-auto print:p-0 print:overflow-visible font-serif text-[13px] leading-relaxed">
          {/* Institutional Header */}
          <div className="border-b-2 border-slate-900 pb-4 mb-6 flex items-center justify-between">
            <img src="/palsu-logo.png" alt="PalSU Seal" className="w-20 h-20 object-contain shrink-0" />
            <div className="text-center flex-1 px-4">
              <div className="text-[11px] font-sans tracking-widest uppercase text-slate-600 font-bold">
                Republic of the Philippines
              </div>
              <div className="text-xl font-bold font-serif text-slate-900 tracking-wide uppercase mt-0.5">
                Palawan State University
              </div>
              <div className="text-xs font-sans font-semibold text-blue-900">
                Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)
              </div>
              <div className="text-[11px] font-sans text-slate-500 mt-0.5">
                Office of the Admissions Secretariat &amp; University Registrar • Puerto Princesa City, Palawan
              </div>
            </div>
            <div className="w-20 text-right font-sans text-[10px] text-slate-500 shrink-0">
              <div className="font-bold text-slate-800">Doc. Ref. No:</div>
              <div className="font-mono">{refNo}</div>
            </div>
          </div>

          {/* Memorandum Details */}
          <div className="space-y-1.5 font-sans text-xs border-b border-slate-200 pb-4 mb-6">
            <div className="flex">
              <span className="w-28 font-bold text-slate-700">DATE:</span>
              <span className="font-semibold text-slate-900">{currentDate}</span>
            </div>
            <div className="flex">
              <span className="w-28 font-bold text-slate-700">MEMORANDUM FOR:</span>
              <span className="font-bold text-slate-900 uppercase">THE ETEEAP DIRECTOR</span>
            </div>
            <div className="flex">
              <span className="w-28 font-bold text-slate-700">THRU:</span>
              <span className="font-semibold text-slate-800">Academic Assessment &amp; Equivalency Committee</span>
            </div>
            <div className="flex">
              <span className="w-28 font-bold text-slate-700">FROM:</span>
              <span className="font-semibold text-slate-800">ETEEAP Admissions Secretariat &amp; Verification Desk</span>
            </div>
            <div className="flex">
              <span className="w-28 font-bold text-slate-700">SUBJECT:</span>
              <span className="font-black text-blue-950 uppercase">
                ADMISSION ENDORSEMENT &amp; 10-POINT CHED REGULATORY CLEARANCE
              </span>
            </div>
          </div>

          {/* Candidate Profile Box */}
          <div className="font-sans mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Candidate Information &amp; Program Classification
            </div>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4">
              <div>
                <span className="text-slate-500 block">Candidate Legal Name:</span>
                <span className="font-bold text-slate-900 text-sm">{student.name}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Target Curriculum Track:</span>
                <span className="font-bold text-blue-900">
                  {program ? `${program.code} — ${program.title}` : "ETEEAP Degree Program"}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Institutional Portal Email:</span>
                <span className="font-mono text-slate-800">{student.email}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Permanent Student ID:</span>
                <span className="font-mono font-bold text-emerald-800">
                  {student.studentIdNumber || "Pending Enrollment Confirmation"}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Contact Phone:</span>
                <span className="text-slate-800">{student.phone || "On file in application form"}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Current Admission Status:</span>
                <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300 inline-block">
                  {student.enrollmentStatus || "DOCUMENT_VERIFIED"}
                </span>
              </div>
            </div>
          </div>

          {/* Endorsement Statement */}
          <div className="space-y-3 font-serif text-[13px] text-justify leading-relaxed mb-6">
            <p>
              Please be respectfully informed that the applicant named above has submitted their official application
              portfolio and documents under the provisions of the Expanded Tertiary Education Equivalency and
              Accreditation Program (ETEEAP) pursuant to CHED regulatory guidelines and Palawan State University
              Board of Regents Resolution No. 62, s. 2019.
            </p>
            <p>
              The Admissions Secretariat has conducted formal primary verification of the 10-Point CHED Mandatory
              Application Checklist. All evaluated credentials, service records, and academic documents have met the
              institutional standard for authenticity, completeness, and eligibility for candidate equivalency assessment.
            </p>
          </div>

          {/* 10-Point Checklist Verification Table */}
          <div className="mb-6 font-sans">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-2 flex items-center justify-between">
              <span>CHED-Mandated 10-Point Application Checklist Verification Status</span>
              <span className="text-emerald-700 font-extrabold text-[11px]">
                {approvedCount}/10 Documents Cleared ({Math.round((approvedCount / 10) * 100)}%)
              </span>
            </div>
            <table className="w-full text-left text-xs border border-slate-300">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                <tr>
                  <th className="p-2 border-r border-slate-300 w-12 text-center">No.</th>
                  <th className="p-2 border-r border-slate-300">Document Classification</th>
                  <th className="p-2 border-r border-slate-300">Regulatory Requirement Scope</th>
                  <th className="p-2 w-28 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {ETEEAP_10_REQUIREMENTS.map((req, idx) => (
                  <tr key={req.type} className="hover:bg-slate-50">
                    <td className="p-1.5 border-r border-slate-300 text-center font-bold text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="p-1.5 border-r border-slate-300 font-semibold text-slate-900">
                      {req.title.replace(/^\d+\.\s*/, "")}
                    </td>
                    <td className="p-1.5 border-r border-slate-300 text-slate-600 text-[11px]">
                      {req.description}
                    </td>
                    <td className="p-1.5 text-center">
                      <span className="font-bold text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        VERIFIED
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Scheduled Interview & Notes */}
          {student.interviewDate && (
            <div className="font-sans mb-6 p-3.5 bg-amber-50 rounded-xl border border-amber-300 text-xs">
              <div className="font-bold text-amber-950 uppercase text-[11px] mb-1">
                Scheduled Initial Interview Details
              </div>
              <div className="grid grid-cols-2 gap-2 text-slate-800">
                <div>
                  <span className="text-slate-500">Date &amp; Time:</span>{" "}
                  <span className="font-bold">{student.interviewDate} ({student.interviewTime || "10:00 AM"})</span>
                </div>
                <div>
                  <span className="text-slate-500">Venue / Platform:</span>{" "}
                  <span className="font-bold">{student.interviewVenue || "PalSU ETEEAP Center"}</span>
                </div>
              </div>
              {student.interviewNotes && (
                <div className="mt-1 text-slate-700">
                  <span className="text-slate-500">Special Instructions:</span> {student.interviewNotes}
                </div>
              )}
            </div>
          )}

          {/* Recommendation */}
          <div className="font-serif text-[13px] text-justify leading-relaxed mb-8">
            <p>
              In view whereof, this office respectfully endorses the candidate for the conduct of the initial
              interview and the formal designation of a Faculty Assessor for prior learning equivalency evaluation.
            </p>
          </div>

          {/* Signatures */}
          <div className="font-sans grid grid-cols-2 gap-8 pt-4 border-t border-slate-300 text-xs">
            <div>
              <p className="text-slate-500 text-[11px] mb-8">Verified and Endorsed by:</p>
              <div className="font-bold text-slate-900 uppercase">Maria Clara Santos, PTRP</div>
              <div className="text-slate-600 text-[11px]">Admissions &amp; Verification Secretariat</div>
              <div className="text-slate-500 text-[10px]">Office of the University Registrar, PalSU</div>
            </div>
            <div>
              <p className="text-slate-500 text-[11px] mb-8">Noted and Approved for Assessment:</p>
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
