"use client";

import React, { useState, useEffect } from "react";
import { Schedule, StudentSchedule, User } from "@/lib/types";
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
}: PrintableSectionModalProps) {
  const [formType, setFormType] = useState<PrintableFormType>(initialFormType);

  useEffect(() => {
    if (initialFormType) {
      setFormType(initialFormType);
    }
  }, [initialFormType, isOpen]);

  if (!isOpen || !schedule) return null;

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

  const admittedCount = enrolledStudents.filter(
    (ss) => ss.directorApproved && ss.teacherAdmitted
  ).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      {/* Container Card */}
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-300 max-h-[94vh] flex flex-col overflow-hidden">
        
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
        <div className="overflow-y-auto p-6 sm:p-10 flex-1 bg-white print:p-0 print:overflow-visible">
          <div className="border border-slate-300 p-6 sm:p-8 rounded-xl print:border-none print:p-0">
            
            {/* =========================================================================
                FORM 1: OFFICIAL CLASS SECTION ROSTER (PalSU-ETEEAP Form 101-R)
               ========================================================================= */}
            {formType === "ROSTER" && (
              <div>
                {/* University Letterhead */}
                <div className="text-center border-b-2 border-slate-900 pb-4 mb-5">
                  <div className="flex items-center justify-center gap-3 text-blue-950 mb-2">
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
                    <span className="text-slate-500 block font-medium">Subject Code:</span>
                    <span className="font-bold text-sm text-blue-900 font-mono">
                      {schedule.course?.code || "COURSE"}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-500 block font-medium">Subject Description:</span>
                    <span className="font-bold text-slate-900">
                      {schedule.course?.title || "Subject Title"} ({schedule.course?.units || 3} Credit Units)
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
                    <span className="text-slate-500 block font-medium">Registered / Capacity:</span>
                    <span className="font-bold text-slate-900">
                      {enrolledStudents.length} / {schedule.maxCapacity} Candidates Enrolled
                    </span>
                  </div>
                </div>

                {/* Candidates Roster Table (No Grades) */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Certified Candidate Enrollment List
                    </h4>
                    <span className="text-[11px] text-slate-600 font-medium">
                      Two-Key Admitted: <strong>{admittedCount}</strong> / {enrolledStudents.length}
                    </span>
                  </div>

                  <table className="w-full text-left text-xs border-collapse border border-slate-300">
                    <thead className="bg-slate-100 text-slate-800 font-bold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="border border-slate-300 px-2.5 py-2 w-10 text-center">#</th>
                        <th className="border border-slate-300 px-3 py-2">Student ID</th>
                        <th className="border border-slate-300 px-3 py-2">COR Receipt #</th>
                        <th className="border border-slate-300 px-3 py-2">Candidate Full Name</th>
                        <th className="border border-slate-300 px-3 py-2">Degree Track</th>
                        <th className="border border-slate-300 px-2.5 py-2 text-center">Key 1 (Director)</th>
                        <th className="border border-slate-300 px-2.5 py-2 text-center">Key 2 (Faculty)</th>
                        <th className="border border-slate-300 px-3 py-2 text-center">Admission Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enrolledStudents.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="border border-slate-300 px-3 py-6 text-center text-slate-400 italic">
                            No candidate students currently registered in this class section.
                          </td>
                        </tr>
                      ) : (
                        enrolledStudents.map((ss, idx) => {
                          const isConfirmed = ss.directorApproved && ss.teacherAdmitted;
                          return (
                            <tr key={ss.id} className="odd:bg-white even:bg-slate-50/50">
                              <td className="border border-slate-300 px-2.5 py-2 text-center font-bold text-slate-600">
                                {idx + 1}
                              </td>
                              <td className="border border-slate-300 px-3 py-2 font-mono text-[11px] text-slate-700">
                                {ss.student?.id || `usr_std_${idx + 1}`}
                              </td>
                              <td className="border border-slate-300 px-3 py-2 font-mono text-slate-800">
                                {ss.student?.corReceiptNo || "OR-2025-99411"}
                              </td>
                              <td className="border border-slate-300 px-3 py-2 font-bold text-slate-900">
                                {ss.student?.name || "Juan Dela Cruz"}
                              </td>
                              <td className="border border-slate-300 px-3 py-2">
                                {ss.student?.programId === "prog_hrm"
                                  ? "BSBA-HRM"
                                  : ss.student?.programId === "prog_mm"
                                  ? "BSBA-MM"
                                  : "BSBA"}
                              </td>
                              <td className="border border-slate-300 px-2.5 py-2 text-center font-semibold">
                                {ss.directorApproved ? (
                                  <span className="text-emerald-700 font-bold">APPROVED</span>
                                ) : (
                                  <span className="text-amber-700">PENDING</span>
                                )}
                              </td>
                              <td className="border border-slate-300 px-2.5 py-2 text-center font-semibold">
                                {ss.teacherAdmitted ? (
                                  <span className="text-purple-700 font-bold">ADMITTED</span>
                                ) : (
                                  <span className="text-amber-700">PENDING</span>
                                )}
                              </td>
                              <td className="border border-slate-300 px-3 py-2 text-center">
                                {isConfirmed ? (
                                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                                    OFFICIALLY ENROLLED
                                  </span>
                                ) : (
                                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                    PENDING ADMISSION
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })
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
                  <div className="flex items-center justify-center gap-3 text-blue-950 mb-2">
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
                    <span className="text-slate-500 block font-medium">Course Title:</span>
                    <span className="font-bold text-slate-900 truncate block">
                      {schedule.course?.title || "Course Title"}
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
                                {ss.student?.id || `usr_std_${idx + 1}`}
                              </td>
                              <td className="border border-slate-300 px-3 py-2 font-bold text-slate-900">
                                {ss.student?.name || "Juan Dela Cruz"}
                              </td>
                              <td className="border border-slate-300 px-3 py-2">
                                {ss.student?.programId === "prog_hrm"
                                  ? "BSBA-HRM"
                                  : ss.student?.programId === "prog_mm"
                                  ? "BSBA-MM"
                                  : "BSBA"}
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
    </div>
  );
}
