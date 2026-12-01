"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Printer, X, Receipt, ShieldCheck, CheckCircle2, Building, Calendar } from "lucide-react";
import { User as UserType, Program, Schedule, StudentSchedule } from "@/lib/types";

interface PrintableCORModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: UserType | null;
  program: Program | null;
  enrolledSchedules?: (StudentSchedule & { schedule?: Schedule })[];
}

export default function PrintableCORModal({
  isOpen,
  onClose,
  student,
  program,
  enrolledSchedules = [],
}: PrintableCORModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!isOpen || !mounted || !student) return null;

  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const corDateFormatted = student.corPaidDate
    ? new Date(student.corPaidDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : currentDate;

  const totalEnrolledUnits = enrolledSchedules.reduce(
    (sum, item) => sum + (item.schedule?.course?.units || 3),
    0
  );

  return createPortal(
    <div
      id="printable-cor-modal-portal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto print:static print:inset-auto print:p-0 print:m-0 print:bg-white print:overflow-visible print:block print:w-full print:h-auto"
    >
      {/* Print Stylesheet */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            size: portrait !important;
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

          body > *:not(#printable-cor-modal-portal) {
            display: none !important;
          }

          #printable-cor-modal-portal {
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

          #printable-cor-modal-portal * {
            visibility: visible !important;
          }
        }
      ` }} />

      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh] print:max-h-none print:h-auto print:overflow-visible print:rounded-none print:shadow-none print:border-none">
        {/* Floating Top Controls (Hidden on Print) */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-3.5 bg-slate-900 text-white shadow-md print:hidden">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-400" />
            <span className="font-extrabold text-sm tracking-wide">
              Official Certificate of Registration (COR) &amp; Payment Receipt
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all hover:scale-105"
            >
              <Printer className="w-4 h-4" />
              <span>Print Official COR</span>
            </button>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper Content */}
        <div className="p-8 sm:p-12 text-slate-900 bg-white overflow-y-auto print:p-0 print:overflow-visible font-sans text-xs leading-relaxed">
          {/* Header */}
          <div className="border-b-2 border-slate-900 pb-4 mb-5 flex items-center justify-between">
            <img src="/palsu-logo.png" alt="PalSU Seal" className="w-20 h-20 object-contain shrink-0" />
            <div className="text-center flex-1 px-4">
              <div className="text-[10px] tracking-widest uppercase text-slate-600 font-bold">
                Republic of the Philippines
              </div>
              <div className="text-xl font-bold font-serif text-slate-900 tracking-wide uppercase mt-0.5">
                Palawan State University
              </div>
              <div className="text-xs font-semibold text-blue-900">
                Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                Office of the University Registrar • Puerto Princesa City, Palawan
              </div>
              <div className="mt-2 inline-block px-3 py-1 bg-slate-900 text-white text-[11px] font-black uppercase tracking-widest rounded">
                CERTIFICATE OF REGISTRATION (COR)
              </div>
            </div>
            <div className="w-24 text-right text-[10px] text-slate-500 shrink-0 font-mono">
              <div className="font-bold text-slate-800 font-sans">COR Ref:</div>
              <div>{student.corReceiptNo || "OR-2025-COR"}</div>
              <div className="text-emerald-700 font-bold mt-1 uppercase text-[9px] bg-emerald-50 border border-emerald-200 px-1 py-0.5 rounded text-center">
                OFFICIAL PAID
              </div>
            </div>
          </div>

          {/* Term Bar */}
          <div className="bg-slate-100 p-2.5 rounded-lg flex items-center justify-between font-bold text-xs text-slate-800 mb-5 border border-slate-200">
            <div>
              <span className="text-slate-500">Academic Term:</span> AY 2025-2026 • First Semester
            </div>
            <div>
              <span className="text-slate-500">Modular Schedule:</span> Block 1 (Aug 31 – Oct 3)
            </div>
            <div>
              <span className="text-slate-500">Date Issued:</span> {corDateFormatted}
            </div>
          </div>

          {/* Student Profile Card */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 mb-5 text-xs">
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Permanent Student ID:</span>
              <span className="font-mono font-black text-sm text-blue-950">
                {student.studentIdNumber || "PENDING"}
              </span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Candidate Full Name:</span>
              <span className="font-bold text-slate-900 text-sm">{student.name}</span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Degree Program:</span>
              <span className="font-bold text-blue-900">
                {program?.code || "ETEEAP Track"} ({program?.totalUnits || 146} Units)
              </span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Institutional Email:</span>
              <span className="font-mono text-slate-800">{student.email}</span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Enrollment Status:</span>
              <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300 inline-block text-[11px]">
                {student.enrollmentStatus || "ENROLLED"}
              </span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Degree Curriculum:</span>
              <span className="text-slate-700 text-[11px] truncate block">
                {program?.title || "ETEEAP Degree"}
              </span>
            </div>
          </div>

          {/* Financial Assessment Payment Details */}
          <div className="mb-5 border border-slate-300 rounded-xl overflow-hidden">
            <div className="bg-slate-100 px-4 py-2 border-b border-slate-300 flex items-center justify-between font-bold text-xs text-slate-800">
              <span className="uppercase tracking-wider">Financial Assessment &amp; Official Receipt Settlement</span>
              <span className="text-emerald-700 font-mono">STATUS: CONFIRMED PAID</span>
            </div>
            <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white text-xs">
              <div>
                <span className="text-slate-500 text-[10px] uppercase block">Official Receipt (OR) No:</span>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  {student.corReceiptNo || "OR-2025-99411"}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase block">Amount Paid (PHP):</span>
                <span className="font-bold text-emerald-700 text-sm font-mono">
                  ₱{student.corPaidAmount ? student.corPaidAmount.toLocaleString("en-PH", { minimumFractionDigits: 2 }) : "18,500.00"}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase block">Cashier Clearing Date:</span>
                <span className="font-semibold text-slate-800">{corDateFormatted}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase block">Fee Category:</span>
                <span className="font-semibold text-slate-800">ETEEAP Assessment &amp; Matriculation</span>
              </div>
            </div>
          </div>

          {/* Enrolled Courses / Schedule Table */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold uppercase tracking-wider text-slate-800 text-xs">
                Official Enrolled Modular Course Load
              </span>
              <span className="text-[11px] font-bold text-slate-600">
                Total Credit Load: {totalEnrolledUnits || 12} Units
              </span>
            </div>

            <table className="w-full text-left text-xs border border-slate-300">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300 text-[11px]">
                <tr>
                  <th className="p-2 border-r border-slate-300">Course Code</th>
                  <th className="p-2 border-r border-slate-300">Descriptive Title</th>
                  <th className="p-2 border-r border-slate-300 text-center w-16">Units</th>
                  <th className="p-2 border-r border-slate-300">Schedule / Timeslot</th>
                  <th className="p-2 border-r border-slate-300">Room / Mode</th>
                  <th className="p-2">Faculty Assessor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {enrolledSchedules.length > 0 ? (
                  enrolledSchedules.map((item, idx) => {
                    const sched = item.schedule;
                    return (
                      <tr key={item.id || idx} className="hover:bg-slate-50">
                        <td className="p-2 border-r border-slate-300 font-mono font-bold text-blue-900">
                          {sched?.course?.code || "BAC 1"}
                        </td>
                        <td className="p-2 border-r border-slate-300 font-medium text-slate-900">
                          {sched?.course?.title || "Applied Subject"}
                        </td>
                        <td className="p-2 border-r border-slate-300 text-center font-bold">
                          {sched?.course?.units || 3}
                        </td>
                        <td className="p-2 border-r border-slate-300 text-slate-700">
                          {sched ? `${sched.dayOfWeek} ${sched.startTime}–${sched.endTime}` : "Saturday 1:00 PM – 4:00 PM"}
                        </td>
                        <td className="p-2 border-r border-slate-300 text-slate-600">
                          {sched?.room || "ETEEAP Multi-Media Rm"}
                        </td>
                        <td className="p-2 text-slate-800 font-semibold">
                          {sched?.teacher?.name || "Assigned Faculty Assessor"}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <>
                    <tr className="hover:bg-slate-50">
                      <td className="p-2 border-r border-slate-300 font-mono font-bold text-blue-900">BAC 1</td>
                      <td className="p-2 border-r border-slate-300 font-medium text-slate-900">Basic Microeconomics</td>
                      <td className="p-2 border-r border-slate-300 text-center font-bold">3</td>
                      <td className="p-2 border-r border-slate-300 text-slate-700">Saturday 8:00 AM – 11:00 AM</td>
                      <td className="p-2 border-r border-slate-300 text-slate-600">ETEEAP Lab 1</td>
                      <td className="p-2 text-slate-800 font-semibold">Prof. Juan Dela Cruz</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-2 border-r border-slate-300 font-mono font-bold text-blue-900">BAC 2</td>
                      <td className="p-2 border-r border-slate-300 font-medium text-slate-900">Business Law and Obligations</td>
                      <td className="p-2 border-r border-slate-300 text-center font-bold">3</td>
                      <td className="p-2 border-r border-slate-300 text-slate-700">Saturday 1:00 PM – 4:00 PM</td>
                      <td className="p-2 border-r border-slate-300 text-slate-600">Room 204 ETEEAP</td>
                      <td className="p-2 text-slate-800 font-semibold">Atty. Clara Fernandez, CPA</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-2 border-r border-slate-300 font-mono font-bold text-blue-900">GE-CW</td>
                      <td className="p-2 border-r border-slate-300 font-medium text-slate-900">The Contemporary World</td>
                      <td className="p-2 border-r border-slate-300 text-center font-bold">3</td>
                      <td className="p-2 border-r border-slate-300 text-slate-700">Sunday 9:00 AM – 12:00 PM</td>
                      <td className="p-2 border-r border-slate-300 text-slate-600">Google Classroom</td>
                      <td className="p-2 text-slate-800 font-semibold">Dr. Eduardo Santos</td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>

          {/* Oath and Policy Statement */}
          <div className="text-[10px] text-slate-500 border border-slate-200 bg-slate-50 p-3 rounded-lg mb-6 leading-normal">
            <p className="font-bold text-slate-700 mb-0.5">STUDENT REGISTRATION PLEDGE:</p>
            <p>
              I hereby certify that I am officially registered for the courses listed above for Academic Year 2025-2026.
              I agree to abide by all the academic rules, modular schedules, and assessment requirements of Palawan State
              University and the Commission on Higher Education (CHED) governing the ETEEAP program.
            </p>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-3 gap-6 pt-4 border-t border-slate-300 text-xs text-center">
            <div>
              <div className="border-b border-slate-400 pb-1 mb-1 font-bold text-slate-900">
                {student.name}
              </div>
              <div className="text-[10px] text-slate-500 uppercase">Student's Signature</div>
            </div>
            <div>
              <div className="border-b border-slate-400 pb-1 mb-1 font-bold text-slate-900">
                Maria Clara Santos
              </div>
              <div className="text-[10px] text-slate-500 uppercase">Admissions Secretariat</div>
            </div>
            <div>
              <div className="border-b border-slate-400 pb-1 mb-1 font-bold text-slate-900">
                Atty. Ramon V. Villamor
              </div>
              <div className="text-[10px] text-slate-500 uppercase">University Registrar</div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
