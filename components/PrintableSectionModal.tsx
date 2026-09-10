"use client";

import React from "react";
import { Schedule, StudentSchedule, User } from "@/lib/types";
import { evaluateAdmissionStatus } from "@/lib/business-logic";
import {
  Printer,
  X,
  GraduationCap,
  Calendar,
  Clock,
  Building,
  UserCheck,
  CheckCircle2,
  FileCheck,
} from "lucide-react";

interface PrintableSectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  schedule: Schedule | null;
  enrolledStudents: (StudentSchedule & { student?: User })[];
}

export default function PrintableSectionModal({
  isOpen,
  onClose,
  schedule,
  enrolledStudents,
}: PrintableSectionModalProps) {
  if (!isOpen || !schedule) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      {/* Container Card */}
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-300 max-h-[92vh] flex flex-col overflow-hidden">
        
        {/* Top Modal Controls (Hidden in Print) */}
        <div className="print:hidden flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-blue-900" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-tight">
                Official Section Class Roster Form
              </h3>
              <p className="text-[11px] text-slate-500">
                Ready for institutional generation, administrative filing, and PDF export.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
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
          <div className="border border-slate-200 p-6 sm:p-8 rounded-xl print:border-none print:p-0">
            
            {/* University Letterhead */}
            <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
              <div className="flex items-center justify-center gap-3 text-blue-950 mb-2">
                <img
                  src="/palsu-logo.png"
                  alt="PalSU Official Seal"
                  className="w-14 h-14 object-contain shrink-0"
                />
                <div className="text-left">
                  <span className="font-black text-lg sm:text-xl uppercase tracking-wider block text-slate-900 leading-tight">
                    Palawan State University
                  </span>
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wide block">
                    Office of the University ETEEAP Director
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)
              </p>
              <p className="text-[11px] text-slate-500">
                CHED Recognized Center of Excellence • Puerto Princesa City, Palawan
              </p>
              
              <div className="mt-3 inline-block px-4 py-1 rounded bg-slate-100 print:bg-transparent border border-slate-300 font-black text-xs uppercase tracking-widest text-slate-900">
                Official Class Section Roster &amp; Grading Sheet
              </div>
            </div>

            {/* Section Information Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-slate-50 print:bg-slate-100/50 border border-slate-200 text-xs mb-6">
              <div>
                <span className="text-slate-500 block font-medium">Subject Code:</span>
                <span className="font-bold text-sm text-blue-900">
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
                <span className="font-bold text-slate-900 px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 inline-block">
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
                <span className="text-slate-500 block font-medium">Room / Platform:</span>
                <span className="font-semibold text-slate-800">
                  {schedule.room || "AVR Center"}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block font-medium">Faculty In-Charge:</span>
                <span className="font-bold text-purple-900">
                  {schedule.teacher?.name || "Unassigned (Open Slot)"}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block font-medium">Enrolled Students:</span>
                <span className="font-bold text-slate-900">
                  {enrolledStudents.length} / {schedule.maxCapacity} Enrolled
                </span>
              </div>
            </div>

            {/* Students Table */}
            <div className="mb-8">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                List of Officially Enrolled Candidates
              </h4>

              <table className="w-full text-left text-xs border-collapse border border-slate-300">
                <thead className="bg-slate-100 text-slate-800 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="border border-slate-300 px-2.5 py-2 w-10 text-center">#</th>
                    <th className="border border-slate-300 px-3 py-2">COR Receipt #</th>
                    <th className="border border-slate-300 px-3 py-2">Candidate Name</th>
                    <th className="border border-slate-300 px-3 py-2">Degree Track</th>
                    <th className="border border-slate-300 px-3 py-2 text-center">Two-Key State</th>
                    <th className="border border-slate-300 px-3 py-2 text-center">Modular Grade</th>
                    <th className="border border-slate-300 px-3 py-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {enrolledStudents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="border border-slate-300 px-3 py-6 text-center text-slate-400 italic">
                        No students currently registered in this section.
                      </td>
                    </tr>
                  ) : (
                    enrolledStudents.map((ss, idx) => {
                      const admission = evaluateAdmissionStatus(
                        ss.directorApproved,
                        ss.teacherAdmitted
                      );
                      return (
                        <tr key={ss.id} className="odd:bg-white even:bg-slate-50/50">
                          <td className="border border-slate-300 px-2.5 py-2 text-center font-bold">
                            {idx + 1}
                          </td>
                          <td className="border border-slate-300 px-3 py-2 font-mono">
                            {ss.student?.corReceiptNo || "OR-2025-PENDING"}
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
                          <td className="border border-slate-300 px-3 py-2 text-center font-semibold">
                            {admission.isConfirmed ? "CONFIRMED (2/2)" : "PENDING (1/2)"}
                          </td>
                          <td className="border border-slate-300 px-3 py-2 text-center font-mono font-bold">
                            {ss.grade || "—"}
                          </td>
                          <td className="border border-slate-300 px-3 py-2 text-center">
                            {ss.grade ? (
                              ss.passed ? (
                                <span className="text-emerald-700 font-bold">PASSED</span>
                              ) : (
                                <span className="text-rose-700 font-bold">FAILED</span>
                              )
                            ) : (
                              <span className="text-slate-400">ENROLLED</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Official Sign-Off Section */}
            <div className="pt-6 border-t border-slate-300 grid grid-cols-3 gap-6 text-center text-xs">
              <div className="space-y-8">
                <p className="text-slate-500 font-medium">Prepared &amp; Verified By:</p>
                <div>
                  <div className="border-b border-slate-800 pb-1 font-bold text-slate-900">
                    {schedule.teacher?.name || "Prof. Roberto Cruz, MBA"}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Faculty In-Charge</p>
                </div>
              </div>

              <div className="space-y-8">
                <p className="text-slate-500 font-medium">Checked &amp; Encoded By:</p>
                <div>
                  <div className="border-b border-slate-800 pb-1 font-bold text-slate-900">
                    Maria Santos
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Admissions &amp; Registrar Secretariat
                  </p>
                </div>
              </div>

              <div className="space-y-8">
                <p className="text-slate-500 font-medium">Approved for Accreditation:</p>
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
            <div className="mt-8 pt-3 border-t border-slate-200 text-[10px] text-slate-400 flex justify-between">
              <span>PalSU-ETEEAP Form 102 • Official Class Section Record</span>
              <span>Generated on: {new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
