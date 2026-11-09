"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Schedule, StudentSchedule, User, Program } from "@/lib/types";
import { evaluateAdmissionStatus } from "@/lib/business-logic";
import {
  Printer,
  X,
  FileText,
  Award,
  CheckCircle2,
  Clock,
  Building,
  UserCheck,
  GraduationCap,
  Sparkles,
} from "lucide-react";

export type PrintableFormType = "ROSTER" | "GRADES";

export interface PrintableSectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  schedule: Schedule | null;
  enrolledStudents: (StudentSchedule & { student?: User })[];
  initialFormType?: PrintableFormType;
  programs?: Program[];
}

export function formatStudentIdNumber(
  student?: User | null,
  index: number = 0
): string {
  if (
    student?.studentIdNumber &&
    /^\d{4}-\d{2}-\d{4}$/.test(student.studentIdNumber)
  ) {
    return student.studentIdNumber;
  }

  // Deterministic fallback matching format YYYY-##-####
  const year = student?.createdAt
    ? new Date(student.createdAt).getFullYear()
    : 2024;
  let trackCode = "01";
  if (student?.programId === "prog_be") trackCode = "01";
  else if (student?.programId === "prog_fm") trackCode = "02";
  else if (student?.programId === "prog_hrm") trackCode = "03";
  else if (student?.programId === "prog_mm") trackCode = "04";
  else if (student?.programId === "prog_pete") trackCode = "05";

  // Deterministic 4-digit serial based on student ID string or index
  let hash = 0;
  const seedStr = student?.id || `student_${index + 1}`;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 9000;
  }
  const serial = String(1000 + Math.abs(hash)).padStart(4, "0");

  return `${year}-${trackCode}-${serial}`;
}

export function getProgramDisplay(
  programId?: string | null,
  programsList?: Program[]
): string {
  if (programId && programsList && programsList.length > 0) {
    const found = programsList.find((p) => p.id === programId);
    if (found) {
      if (found.code === "BSBA-BE") return "BSBA - Business Economics";
      if (found.code === "BSBA-FM") return "BSBA - Financial Management";
      if (found.code === "BSBA-HRM") return "BSBA - Human Resource Management";
      if (found.code === "BSBA-MM") return "BSBA - Marketing Management";
      if (found.code === "BSPetE")
        return "BS in Petroleum Engineering";
      return found.title || found.code;
    }
  }
  if (programId === "prog_be") return "BSBA - Business Economics";
  if (programId === "prog_fm") return "BSBA - Financial Management";
  if (programId === "prog_hrm") return "BSBA - Human Resource Management";
  if (programId === "prog_mm") return "BSBA - Marketing Management";
  if (programId === "prog_pete")
    return "BS in Petroleum Engineering";
  return "BSBA - Human Resource Management";
}

function getGradeEquivalent(grade?: string | null): {
  equivalent: string;
  units: number;
  passed: boolean;
} {
  if (!grade) {
    return { equivalent: "Pending Grade", units: 0, passed: false };
  }
  const upper = grade.trim().toUpperCase();
  if (upper === "INC") {
    return { equivalent: "Incomplete", units: 0, passed: false };
  }
  if (upper === "DRP") {
    return { equivalent: "Dropped", units: 0, passed: false };
  }
  const num = parseFloat(grade);
  if (isNaN(num)) {
    return { equivalent: grade, units: 0, passed: false };
  }

  // Philippine Collegiate Scale
  if (num <= 1.0) return { equivalent: "Excellent (97–100%)", units: 3.0, passed: true };
  if (num <= 1.25) return { equivalent: "Superior (94–96%)", units: 3.0, passed: true };
  if (num <= 1.5) return { equivalent: "Very Good (91–93%)", units: 3.0, passed: true };
  if (num <= 1.75) return { equivalent: "Good (88–90%)", units: 3.0, passed: true };
  if (num <= 2.0) return { equivalent: "High Satisfactory (85–87%)", units: 3.0, passed: true };
  if (num <= 2.25) return { equivalent: "Satisfactory (82–84%)", units: 3.0, passed: true };
  if (num <= 2.5) return { equivalent: "Fairly Satisfactory (79–81%)", units: 3.0, passed: true };
  if (num <= 2.75) return { equivalent: "Fair (76–78%)", units: 3.0, passed: true };
  if (num <= 3.0) return { equivalent: "Passing (75%)", units: 3.0, passed: true };
  return { equivalent: "Failed (Below 75%)", units: 0, passed: false };
}

export default function PrintableSectionModal({
  isOpen,
  onClose,
  schedule,
  enrolledStudents,
  initialFormType = "ROSTER",
  programs: propPrograms,
}: PrintableSectionModalProps) {
  const [mounted, setMounted] = useState(false);
  const [formType, setFormType] = useState<PrintableFormType>(initialFormType);
  const [programs, setPrograms] = useState<Program[]>(propPrograms || []);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (propPrograms && propPrograms.length > 0) {
      setPrograms(propPrograms);
    } else {
      fetch("/api/programs")
        .then((r) => r.json())
        .then((data) => {
          if (data.programs) setPrograms(data.programs);
        })
        .catch(() => {});
    }
  }, [propPrograms]);

  useEffect(() => {
    if (initialFormType) {
      setFormType(initialFormType);
    }
  }, [initialFormType, isOpen]);

  if (!isOpen || !mounted || !schedule) return null;

  const handlePrint = () => {
    window.print();
  };

  // Grade Analytics
  const gradedList = enrolledStudents.filter((s) => !!s.grade);
  const passedList = enrolledStudents.filter((s) => {
    if (!s.grade) return false;
    const num = parseFloat(s.grade);
    return !isNaN(num) && num <= 3.0;
  });
  const failedOrIncList = enrolledStudents.filter((s) => {
    if (!s.grade) return false;
    const num = parseFloat(s.grade);
    return (!isNaN(num) && num > 3.0) || s.grade.toUpperCase() === "INC" || s.grade.toUpperCase() === "DRP";
  });

  const avgGpa =
    gradedList.length > 0
      ? (
          gradedList.reduce((acc, s) => {
            const val = parseFloat(s.grade || "0");
            return acc + (isNaN(val) ? 0 : val);
          }, 0) / (gradedList.length || 1)
        ).toFixed(2)
      : "—";

  const passingRate =
    enrolledStudents.length > 0
      ? Math.round((passedList.length / enrolledStudents.length) * 100)
      : 0;

  // Admitted in class section (Faculty Key granted)
  const admittedStudents = enrolledStudents.filter((ss) => ss.teacherAdmitted === true);
  const admittedCount = admittedStudents.length;

  return createPortal(
    <div
      id="printable-section-modal-portal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto print:static print:inset-auto print:p-0 print:m-0 print:bg-white print:overflow-visible print:block print:w-full print:h-auto"
    >
      {/* Strict Print Isolation Stylesheet for Class Roster & Grade Sheet */}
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

          /* Hide everything outside this modal portal */
          body > *:not(#printable-section-modal-portal) {
            display: none !important;
          }

          #printable-section-modal-portal {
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

          #printable-section-modal-portal * {
            visibility: visible !important;
          }

          #printable-section-modal-portal > div {
            display: block !important;
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            max-height: none !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            border: none !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            overflow: visible !important;
          }

          #printable-document {
            display: block !important;
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
            background: #ffffff !important;
            overflow: visible !important;
          }

          .print-hidden,
          .print\\:hidden,
          [data-print-hide="true"] {
            display: none !important;
          }

          table {
            page-break-inside: auto !important;
          }

          tr {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      ` }} />

      {/* Container Card */}
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-300 max-h-[94vh] flex flex-col overflow-hidden print:static print:max-w-none print:w-full print:max-h-none print:h-auto print:border-none print:shadow-none print:rounded-none print:overflow-visible print:block">
        
        {/* Top Modal Controls (Hidden in Print) */}
        <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-900 text-white shadow-xs">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-tight">
                {formType === "ROSTER"
                  ? "Official Class Section Roster (Form 101-R)"
                  : "Official Report of Grades (Form 102-G)"}
              </h3>
              <p className="text-[11px] text-slate-500">
                Institutional generation, official registrar filing, and PDF export.
              </p>
            </div>
          </div>

          {/* Form Switcher Tabs */}
          <div className="flex items-center gap-2">
            <div className="flex items-center p-1 bg-slate-200/80 rounded-xl border border-slate-300/80 text-xs">
              <button
                type="button"
                onClick={() => setFormType("ROSTER")}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  formType === "ROSTER"
                    ? "bg-white text-blue-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-blue-700" />
                <span>Class Roster</span>
              </button>
              <button
                type="button"
                onClick={() => setFormType("GRADES")}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  formType === "GRADES"
                    ? "bg-white text-blue-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Award className="w-3.5 h-3.5 text-purple-700" />
                <span>Grading Sheet</span>
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Print Form</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div className="overflow-y-auto p-6 sm:p-10 flex-1 bg-white print:p-0 print:m-0 print:overflow-visible print:max-h-none print:h-auto print:block">
          <div id="printable-document" className="border border-slate-300 p-6 sm:p-8 rounded-xl print:border-none print:p-0 print:m-0 print:w-full print:max-w-none print:shadow-none print:block">
            
            {/* =========================================================================
                FORM 1: OFFICIAL CLASS SECTION ROSTER (PalSU-ETEEAP Form 101-R)
               ========================================================================= */}
            {formType === "ROSTER" && (
              <div>
                {/* University Letterhead */}
                <div className="text-center border-b-2 border-slate-900 pb-4 mb-5">
                  <div className="flex items-center justify-center gap-4 text-blue-950 mb-2">
                    <img
                      src="/palsu-logo.png"
                      alt="PalSU Official Seal"
                      className="w-14 h-14 object-contain shrink-0"
                    />
                    <div className="text-left">
                      <span className="font-black text-xl uppercase tracking-wider block text-slate-900 leading-tight">
                        Palawan State University
                      </span>
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wide block">
                        Office of the University ETEEAP Director
                      </span>
                    </div>
                    <img
                      src="/eteeap-logo.png?v=3"
                      alt="ETEEAP Logo"
                      className="w-14 h-14 object-contain shrink-0"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    CHED Recognized Center of Excellence • Tiniguiban Heights, Puerto Princesa City, Palawan
                  </p>
                  
                  <div className="mt-3 inline-block px-4 py-1 rounded bg-slate-100 print:bg-transparent border border-slate-800 font-black text-xs uppercase tracking-widest text-slate-900">
                    Official Class Section Roster (PalSU Form 101-R)
                  </div>
                  <p className="text-[10px] text-slate-500 italic mt-1">
                    Certified List of Working-Adult Candidates Officially Registered and Admitted
                  </p>
                </div>

                {/* Section Information Matrix */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-slate-50 print:bg-slate-100/50 border border-slate-200 text-xs mb-5">
                  <div>
                    <span className="text-slate-500 block font-medium">Course Code:</span>
                    <span className="font-bold text-sm text-blue-900 font-mono">
                      {schedule.course?.code || "COURSE"}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-500 block font-medium">Course Description:</span>
                    <span className="font-bold text-slate-900">
                      {schedule.course?.title || "Course Description"} ({schedule.course?.units || 3} Credit Units)
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-medium">Class Section:</span>
                    <span className="font-bold text-slate-900 px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 inline-block font-mono">
                      {schedule.section || "Section A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-medium">Academic Term:</span>
                    <span className="font-semibold text-slate-800">
                      AY 2025-2026 • Block {schedule.block?.blockNumber || 2}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-medium">Schedule &amp; Timeslot:</span>
                    <span className="font-semibold text-slate-800">
                      {schedule.dayOfWeek} ({schedule.startTime} – {schedule.endTime})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-medium">Classroom / Platform:</span>
                    <span className="font-semibold text-slate-800">
                      {schedule.room || "AVR Center / Online LMS"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-medium">Faculty In-Charge:</span>
                    <span className="font-bold text-purple-900">
                      {schedule.teacher?.name || "Prof. Roberto Cruz, MBA"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-medium">Admitted / Capacity:</span>
                    <span className="font-bold text-slate-900">
                      {admittedStudents.length} / {schedule.maxCapacity} Admitted Students
                    </span>
                  </div>
                </div>

                {/* Candidates Roster Table (Admitted Only, 4 Columns) */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Official Class Section Admitted Roster
                    </h4>
                    <span className="text-[11px] text-slate-600 font-medium">
                      Admitted in Class: <strong className="text-emerald-700 font-bold">{admittedStudents.length}</strong> / {schedule.maxCapacity}
                    </span>
                  </div>

                  <table className="w-full text-left text-xs border-collapse border border-slate-300">
                    <thead className="bg-slate-100 text-slate-800 font-bold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="border border-slate-300 px-3 py-2 w-12 text-center">No.</th>
                        <th className="border border-slate-300 px-3 py-2 w-56 font-mono">Student ID No. (YYYY-##-####)</th>
                        <th className="border border-slate-300 px-4 py-2">Full Name</th>
                        <th className="border border-slate-300 px-4 py-2">Program</th>
                      </tr>
                    </thead>
                    <tbody>
                      {admittedStudents.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="border border-slate-300 px-3 py-8 text-center text-slate-400 italic">
                            No students are currently admitted in this class section.
                          </td>
                        </tr>
                      ) : (
                        admittedStudents.map((ss, idx) => (
                          <tr key={ss.id} className="odd:bg-white even:bg-slate-50/50">
                            <td className="border border-slate-300 px-3 py-2.5 text-center font-bold text-slate-700">
                              {idx + 1}
                            </td>
                            <td className="border border-slate-300 px-3 py-2.5 font-mono text-[11px] font-semibold text-blue-950">
                              {formatStudentIdNumber(ss.student, idx)}
                            </td>
                            <td className="border border-slate-300 px-4 py-2.5 font-bold text-slate-900">
                              {ss.student?.name || "Candidate Student"}
                            </td>
                            <td className="border border-slate-300 px-4 py-2.5 text-slate-800 font-medium">
                              {getProgramDisplay(ss.student?.programId, programs)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Section Sign-Off Blocks */}
                <div className="pt-6 border-t border-slate-300 grid grid-cols-3 gap-6 text-center text-xs">
                  <div className="space-y-8">
                    <p className="text-slate-500 font-medium">Prepared &amp; Certified Correct:</p>
                    <div>
                      <div className="border-b border-slate-800 pb-1 font-bold text-slate-900">
                        Maria Santos
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Admissions Secretariat &amp; Registrar
                      </p>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <p className="text-slate-500 font-medium">Verified by Faculty In-Charge:</p>
                    <div>
                      <div className="border-b border-slate-800 pb-1 font-bold text-slate-900">
                        {schedule.teacher?.name || "Prof. Roberto Cruz, MBA"}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">Assigned Teaching Faculty</p>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <p className="text-slate-500 font-medium">Noted &amp; Approved:</p>
                    <div>
                      <div className="border-b border-slate-800 pb-1 font-bold text-slate-900">
                        Dr. Eleanor Vance
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        University ETEEAP Director
                      </p>
                    </div>
                  </div>
                </div>

                {/* Document Verification Code / Footer */}
                <div className="mt-8 pt-3 border-t border-slate-200 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>PalSU-ETEEAP Form 101-R • Official Section Class Roster</span>
                  <span>Generated on: {new Date().toLocaleString()}</span>
                  <span>Document Security Code: PALSU-{schedule.id.toUpperCase()}</span>
                </div>
              </div>
            )}

            {/* =========================================================================
                FORM 2: OFFICIAL REPORT OF GRADES (PalSU-ETEEAP Form 102-G)
               ========================================================================= */}
            {formType === "GRADES" && (
              <div>
                {/* University Letterhead */}
                <div className="text-center border-b-2 border-slate-900 pb-4 mb-5">
                  <div className="flex items-center justify-center gap-4 text-blue-950 mb-2">
                    <img
                      src="/palsu-logo.png"
                      alt="PalSU Official Seal"
                      className="w-14 h-14 object-contain shrink-0"
                    />
                    <div className="text-left">
                      <span className="font-black text-xl uppercase tracking-wider block text-slate-900 leading-tight">
                        Palawan State University
                      </span>
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wide block">
                        Office of the University Registrar &amp; ETEEAP Directorate
                      </span>
                    </div>
                    <img
                      src="/eteeap-logo.png?v=3"
                      alt="ETEEAP Logo"
                      className="w-14 h-14 object-contain shrink-0"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Official Modular Rating Matrix • Tiniguiban Heights, Puerto Princesa City, Palawan
                  </p>
                  
                  <div className="mt-3 inline-block px-4 py-1 rounded bg-slate-100 print:bg-transparent border border-slate-800 font-black text-xs uppercase tracking-widest text-slate-900">
                    Official Report of Grades (PalSU Form 102-G)
                  </div>
                  <p className="text-[10px] text-slate-500 italic mt-1">
                    Certified Record of Candidate Modular Ratings and Equivalency Academic Units Earned
                  </p>
                </div>

                {/* Course Metadata Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-lg bg-slate-50 print:bg-slate-100/50 border border-slate-200 text-xs mb-4">
                  <div>
                    <span className="text-slate-500 block font-medium">Course Code:</span>
                    <span className="font-bold text-sm text-blue-900 font-mono">
                      {schedule.course?.code || "COURSE"}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-500 block font-medium">Course Description:</span>
                    <span className="font-bold text-slate-900 truncate block">
                      {schedule.course?.title || "Course Description"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-medium">Credit Units:</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {schedule.course?.units || 3}.0 Units
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-medium">Class Section:</span>
                    <span className="font-bold text-slate-900 px-2 py-0.5 rounded bg-purple-100 text-purple-900 border border-purple-300 inline-block font-mono">
                      {schedule.section || "Section A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-medium">Academic Term:</span>
                    <span className="font-semibold text-slate-800">
                      AY 2025-2026 • Block {schedule.block?.blockNumber || 2}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-500 block font-medium">Faculty Evaluator:</span>
                    <span className="font-bold text-purple-900">
                      {schedule.teacher?.name || "Prof. Roberto Cruz, MBA"}
                    </span>
                  </div>
                </div>

                {/* Grade Analytics Summary Bar */}
                <div className="mb-5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg border border-slate-300 bg-slate-50 text-center">
                    <span className="text-slate-500 block text-[10px] font-bold uppercase">Class Average GPA</span>
                    <span className="font-black text-sm text-blue-950 font-mono">{avgGpa}</span>
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-300 bg-slate-50 text-center">
                    <span className="text-slate-500 block text-[10px] font-bold uppercase">Passing Rate</span>
                    <span className="font-black text-sm text-emerald-800 font-mono">{passingRate}%</span>
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-300 bg-slate-50 text-center">
                    <span className="text-slate-500 block text-[10px] font-bold uppercase">Graded / Enrolled</span>
                    <span className="font-black text-sm text-slate-900 font-mono">
                      {gradedList.length} / {enrolledStudents.length}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-300 bg-slate-50 text-center">
                    <span className="text-slate-500 block text-[10px] font-bold uppercase">Passed / Failed</span>
                    <span className="font-black text-sm text-slate-900 font-mono">
                      {passedList.length} / {failedOrIncList.length}
                    </span>
                  </div>
                </div>

                {/* Grade Sheet Table */}
                <div className="mb-6">
                  <table className="w-full text-left text-xs border-collapse border border-slate-300">
                    <thead className="bg-slate-100 text-slate-800 font-bold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="border border-slate-300 px-2.5 py-2 w-10 text-center">#</th>
                        <th className="border border-slate-300 px-3 py-2">Student ID</th>
                        <th className="border border-slate-300 px-3 py-2">Candidate Full Name</th>
                        <th className="border border-slate-300 px-3 py-2">Degree Track</th>
                        <th className="border border-slate-300 px-3 py-2 text-center">Final Grade Rating</th>
                        <th className="border border-slate-300 px-3 py-2">Descriptive Equivalent</th>
                        <th className="border border-slate-300 px-3 py-2 text-center">Units Earned</th>
                        <th className="border border-slate-300 px-3 py-2 text-center">Remarks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enrolledStudents.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="border border-slate-300 px-3 py-6 text-center text-slate-400 italic">
                            No students enrolled in this section to grade.
                          </td>
                        </tr>
                      ) : (
                        enrolledStudents.map((ss, idx) => {
                          const info = getGradeEquivalent(ss.grade);
                          return (
                            <tr key={ss.id} className="odd:bg-white even:bg-slate-50/50">
                              <td className="border border-slate-300 px-2.5 py-2 text-center font-bold text-slate-600">
                                {idx + 1}
                              </td>
                              <td className="border border-slate-300 px-3 py-2 font-mono text-[11px] text-slate-700">
                                {formatStudentIdNumber(ss.student, idx)}
                              </td>
                              <td className="border border-slate-300 px-3 py-2 font-bold text-slate-900">
                                {ss.student?.name || "Juan Dela Cruz"}
                              </td>
                              <td className="border border-slate-300 px-3 py-2">
                                {getProgramDisplay(ss.student?.programId, programs)}
                              </td>
                              <td className="border border-slate-300 px-3 py-2 text-center font-mono font-black text-sm text-blue-950">
                                {ss.grade || "—"}
                              </td>
                              <td className="border border-slate-300 px-3 py-2 font-medium text-slate-700">
                                {info.equivalent}
                              </td>
                              <td className="border border-slate-300 px-3 py-2 text-center font-mono font-bold">
                                {info.units.toFixed(1)}
                              </td>
                              <td className="border border-slate-300 px-3 py-2 text-center">
                                {ss.grade ? (
                                  info.passed ? (
                                    <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                      PASSED
                                    </span>
                                  ) : (
                                    <span className="font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                                      FAILED
                                    </span>
                                  )
                                ) : (
                                  <span className="text-slate-400 italic">PENDING</span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Grading Scale Reference Legend */}
                <div className="mb-6 p-3 rounded-lg border border-slate-300 bg-slate-50 text-[10px] text-slate-600 space-y-1">
                  <span className="font-bold text-slate-800 uppercase block tracking-wider text-[10px]">
                    Philippine Higher Education Grading Scale Standard (PalSU):
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5">
                    <div><strong>1.00:</strong> 97–100% (Excellent)</div>
                    <div><strong>1.25:</strong> 94–96% (Superior)</div>
                    <div><strong>1.50:</strong> 91–93% (Very Good)</div>
                    <div><strong>1.75:</strong> 88–90% (Good)</div>
                    <div><strong>2.00–2.50:</strong> 79–87% (Satisfactory)</div>
                    <div><strong>2.75–3.00:</strong> 75–78% (Passing)</div>
                    <div><strong>5.00:</strong> Below 75% (Failed)</div>
                    <div><strong>INC:</strong> Incomplete / <strong>DRP:</strong> Dropped</div>
                  </div>
                </div>

                {/* Official Sign-Off Blocks */}
                <div className="pt-6 border-t border-slate-300 grid grid-cols-3 gap-6 text-center text-xs">
                  <div className="space-y-8">
                    <p className="text-slate-500 font-medium">Submitted &amp; Certified By:</p>
                    <div>
                      <div className="border-b border-slate-800 pb-1 font-bold text-slate-900">
                        {schedule.teacher?.name || "Prof. Roberto Cruz, MBA"}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Faculty Evaluator / Assessor
                      </p>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <p className="text-slate-500 font-medium">Verified &amp; Endorsed By:</p>
                    <div>
                      <div className="border-b border-slate-800 pb-1 font-bold text-slate-900">
                        Dr. Eleanor Vance
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        University ETEEAP Director
                      </p>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <p className="text-slate-500 font-medium">Confirmed for TOR Posting:</p>
                    <div>
                      <div className="border-b border-slate-800 pb-1 font-bold text-slate-900">
                        Atty. Herminio Perez
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        University Registrar
                      </p>
                    </div>
                  </div>
                </div>

                {/* Document Verification Code / Footer */}
                <div className="mt-8 pt-3 border-t border-slate-200 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>PalSU-ETEEAP Form 102-G • Official Grade Sheet Report</span>
                  <span>Generated on: {new Date().toLocaleString()}</span>
                  <span>Verification Hash: GRD-{schedule.id.toUpperCase()}-{Date.now().toString(36).toUpperCase()}</span>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
