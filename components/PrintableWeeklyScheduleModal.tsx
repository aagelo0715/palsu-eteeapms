"use client";

import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { Schedule, SubjectBlock, AcademicYear, User, Program, StudentSchedule } from "@/lib/types";
import {
  Printer,
  X,
  Calendar,
  Clock,
  Building,
  GraduationCap,
  Video,
  ExternalLink,
  BookOpen,
  UserCheck,
} from "lucide-react";

export interface PrintableWeeklyScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  role: "TEACHER" | "STUDENT";
  schedules: Schedule[];
  blocks: SubjectBlock[];
  academicYears?: AcademicYear[];
  programs?: Program[];
  defaultBlockId?: string;
  studentEnrollments?: (StudentSchedule & { schedule?: Schedule })[];
}

const DAYS_OF_WEEK_ORDER = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function formatDateDisplay(dateStr?: string | null): string {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function formatTime12h(time24?: string | null): string {
  if (!time24) return "";
  const parts = time24.split(":");
  if (parts.length < 2) return time24;
  let hour = parseInt(parts[0], 10);
  const min = parts[1];
  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${hour}:${min} ${ampm}`;
}

function calculateDuration(start?: string, end?: string): string {
  if (!start || !end) return "";
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  if (isNaN(sh) || isNaN(eh)) return "";
  const totalMins = (eh * 60 + (em || 0)) - (sh * 60 + (sm || 0));
  if (totalMins <= 0) return "";
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (mins === 0) return `${hours} hr${hours > 1 ? "s" : ""}`;
  return `${hours}h ${mins}m`;
}

export default function PrintableWeeklyScheduleModal({
  isOpen,
  onClose,
  user,
  role,
  schedules,
  blocks,
  academicYears = [],
  programs = [],
  defaultBlockId,
  studentEnrollments = [],
}: PrintableWeeklyScheduleModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Determine initially selected block
  const initialBlockId = useMemo(() => {
    if (defaultBlockId) return defaultBlockId;
    if (blocks.length > 0) {
      const b1 = blocks.find((b) => b.blockNumber === 1);
      return b1 ? b1.id : blocks[0].id;
    }
    return "";
  }, [defaultBlockId, blocks]);

  const [selectedBlockId, setSelectedBlockId] = useState<string>(initialBlockId);

  // Active selected block
  const currentBlock = useMemo(() => {
    return blocks.find((b) => b.id === selectedBlockId) || blocks[0] || null;
  }, [blocks, selectedBlockId]);

  // Associated Academic Year
  const currentAY = useMemo(() => {
    if (!currentBlock) return academicYears[0] || null;
    return (
      academicYears.find((ay) => ay.id === currentBlock.academicYearId) ||
      academicYears[0] ||
      null
    );
  }, [academicYears, currentBlock]);

  // Filter schedules relevant to this user and selected block
  const relevantSchedules = useMemo(() => {
    if (!currentBlock) return [];

    if (role === "TEACHER") {
      return schedules.filter(
        (s) => s.blockId === currentBlock.id && s.teacherId === user?.id
      );
    } else {
      const userBlockScheduleIds = studentEnrollments
        .filter((ss) => {
          const bId = ss.schedule?.blockId || schedules.find((s) => s.id === ss.scheduleId)?.blockId;
          return bId === currentBlock.id;
        })
        .map((ss) => ss.scheduleId);

      return schedules.filter(
        (s) => s.blockId === currentBlock.id && userBlockScheduleIds.includes(s.id)
      );
    }
  }, [currentBlock, role, schedules, user, studentEnrollments]);

  // Distinct time slots for rows
  const timeSlots = useMemo(() => {
    const slotMap = new Map<string, { startTime: string; endTime: string; label: string; duration: string }>();
    
    relevantSchedules.forEach((s) => {
      if (s.startTime && s.endTime) {
        const key = `${s.startTime}-${s.endTime}`;
        if (!slotMap.has(key)) {
          const label = `${formatTime12h(s.startTime)} – ${formatTime12h(s.endTime)}`;
          const duration = calculateDuration(s.startTime, s.endTime);
          slotMap.set(key, { startTime: s.startTime, endTime: s.endTime, label, duration });
        }
      }
    });

    return Array.from(slotMap.values()).sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [relevantSchedules]);

  // Total courses and units
  const totalCourses = relevantSchedules.length;
  const totalUnits = useMemo(() => {
    return relevantSchedules.reduce((sum, s) => sum + (s.course?.units || 3), 0);
  }, [relevantSchedules]);

  // Program details if student
  const studentProgram = useMemo(() => {
    if (role !== "STUDENT" || !user?.programId) return null;
    return programs.find((p) => p.id === user.programId) || null;
  }, [role, user, programs]);

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      id="weekly-schedule-modal-portal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto print:static print:inset-auto print:p-0 print:m-0 print:bg-white print:backdrop-blur-none print:block print:w-full print:h-auto"
    >
      {/* Strict 1-Page Landscape Print Stylesheet */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            size: landscape !important;
            margin: 5mm 7mm !important;
          }

          html, body {
            background: #ffffff !important;
            color: #0f172a !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: 100% !important;
            max-height: 100% !important;
            overflow: hidden !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Hide everything outside this modal portal */
          body > *:not(#weekly-schedule-modal-portal) {
            display: none !important;
          }

          #weekly-schedule-modal-portal {
            display: block !important;
            position: static !important;
            width: 100% !important;
            height: auto !important;
            max-height: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            overflow: visible !important;
            visibility: visible !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
          }

          #weekly-schedule-modal-portal * {
            visibility: visible !important;
          }

          #weekly-schedule-modal-portal > div {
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

          #printable-weekly-schedule {
            display: block !important;
            position: static !important;
            width: 100% !important;
            height: auto !important;
            max-height: 195mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            overflow: hidden !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
          }

          .print-hidden,
          .print\\:hidden {
            display: none !important;
          }

          table {
            width: 100% !important;
            table-layout: fixed !important;
            border-collapse: collapse !important;
          }

          th, td {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            border-color: #334155 !important;
          }

          tr, th, td, div {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}} />

      <div className="w-full max-w-7xl max-h-[94vh] flex flex-col rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden print:max-h-none print:shadow-none print:border-none print:w-full print:rounded-none print:block print:overflow-visible">
        
        {/* Top Action Bar (Hidden in Print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-900 text-white border-b border-slate-800 print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-sm font-bold text-white leading-tight">
                Official Weekly Class Schedule Matrix
              </h2>
              <p className="text-[11px] text-slate-400">
                {role === "TEACHER" ? "Faculty Teaching Timetable" : "Student Modular Timetable"} • Days as Columns (Sunday to Saturday) • Fits on 1 Page
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Block Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700 text-xs">
              <span className="text-slate-400 text-[11px]">Academic Block:</span>
              <select
                value={selectedBlockId}
                onChange={(e) => setSelectedBlockId(e.target.value)}
                className="bg-slate-900 text-white font-bold text-xs rounded px-2 py-0.5 border border-slate-600 focus:ring-1 focus:ring-amber-400 focus:outline-hidden"
              >
                {blocks.map((b) => (
                  <option key={b.id} value={b.id}>
                    Block {b.blockNumber} ({formatDateDisplay(b.startDate)} – {formatDateDisplay(b.endDate)})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 hover:scale-105"
            >
              <Printer className="w-4 h-4" />
              <span>Print 1-Page Schedule (Landscape)</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body: Compact for 1-Page Guarantee */}
        <div
          id="printable-weekly-schedule"
          className="p-6 sm:p-8 space-y-4 print:space-y-2 overflow-y-auto flex-1 text-slate-900 font-sans print:p-0 print:overflow-hidden print:block print:w-full"
        >
          {/* Institutional Header & Letterhead */}
          <div className="border-b-2 border-slate-900 pb-2.5 print:pb-1.5">
            <div className="flex items-center justify-between gap-3">
              <img
                src="/palsu-logo.png"
                alt="Palawan State University Seal"
                width={48}
                height={48}
                style={{ width: "48px", height: "48px", maxWidth: "48px", maxHeight: "48px" }}
                className="w-12 h-12 print:w-9 print:h-9 object-contain shrink-0"
              />

              <div className="text-center flex-1 space-y-0.5">
                <p className="text-[9px] print:text-[8px] uppercase tracking-widest text-slate-500 font-bold leading-none">
                  Republic of the Philippines
                </p>
                <h1 className="text-base print:text-sm font-black text-slate-950 uppercase tracking-tight leading-tight">
                  Palawan State University
                </h1>
                <p className="text-xs print:text-[10px] font-bold text-blue-900 leading-none">
                  OFFICE OF THE UNIVERSITY ETEEAP DIRECTOR
                </p>
                <p className="text-[10px] print:text-[8.5px] text-slate-600 leading-none">
                  Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)
                </p>
                <p className="text-[9px] print:text-[7.5px] text-slate-400 italic leading-none">
                  Tiniguiban Heights, Puerto Princesa City, Palawan 5300
                </p>
              </div>

              <img
                src="/eteeap-logo.png?v=3"
                alt="PalSU ETEEAP Logo"
                width={48}
                height={48}
                style={{ width: "48px", height: "48px", maxWidth: "48px", maxHeight: "48px" }}
                className="w-12 h-12 print:w-9 print:h-9 object-contain shrink-0"
              />
            </div>

            <div className="mt-2 print:mt-1 pt-1.5 print:pt-1 border-t border-slate-200 flex flex-wrap items-center justify-between text-center gap-1">
              <span className="text-[9px] print:text-[8px] font-bold text-slate-600 uppercase tracking-wider">
                Doc Code: PalSU-ETEEAP-WTM-2026
              </span>
              <span className="text-xs print:text-[10px] font-black uppercase text-slate-900 tracking-wider bg-slate-100 px-2.5 py-0.5 rounded border border-slate-300">
                Official Weekly Class Timetable Matrix
              </span>
              <span className="text-[9px] print:text-[8px] font-bold text-slate-600">
                Certified: {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
          </div>

          {/* Academic Block & Term Metadata Banner */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 print:gap-1.5 p-2.5 print:p-1.5 rounded-xl border border-slate-300 bg-slate-50/80 text-xs print:text-[9.5px]">
            <div>
              <span className="text-[9px] print:text-[8px] uppercase font-bold text-slate-500 block leading-none">
                Academic Block
              </span>
              <span className="font-extrabold text-blue-950 text-xs print:text-[10.5px]">
                Academic Block {currentBlock?.blockNumber || 2}
              </span>
              <span className="text-[9px] print:text-[7.5px] text-slate-500 block leading-tight">
                {currentAY?.label || "AY 2025-2026"}
              </span>
            </div>

            <div>
              <span className="text-[9px] print:text-[8px] uppercase font-bold text-slate-500 block leading-none">
                Term Duration
              </span>
              <span className="font-bold text-slate-900 text-xs print:text-[10px]">
                {formatDateDisplay(currentBlock?.startDate)}
              </span>
              <span className="text-[9px] print:text-[7.5px] text-slate-500 block leading-tight">
                to {formatDateDisplay(currentBlock?.endDate)}
              </span>
            </div>

            <div>
              <span className="text-[9px] print:text-[8px] uppercase font-bold text-slate-500 block leading-none">
                Prescribed Load
              </span>
              <span className="font-extrabold text-emerald-800 text-xs print:text-[10.5px]">
                {totalCourses} Course{totalCourses === 1 ? "" : "s"}
              </span>
              <span className="text-[9px] print:text-[7.5px] text-slate-600 block font-semibold leading-tight">
                {totalUnits}.0 Total Academic Units
              </span>
            </div>

            <div>
              <span className="text-[9px] print:text-[8px] uppercase font-bold text-slate-500 block leading-none">
                {role === "TEACHER" ? "Faculty Member" : "Candidate Student"}
              </span>
              <span className="font-extrabold text-slate-900 text-xs print:text-[10px] line-clamp-1">
                {user?.name || "Juan Dela Cruz"}
              </span>
              <span className="text-[9px] print:text-[7.5px] text-slate-500 block line-clamp-1 leading-tight">
                {role === "TEACHER"
                  ? user?.department || "College of Business & Public Administration"
                  : studentProgram?.code || "BSBA-HRM Candidate"}
              </span>
            </div>
          </div>

          {/* Weekly Timetable Grid: Columns = Days (Sun-Sat), Rows = Time Slots */}
          <div className="space-y-1.5 print:space-y-1">
            <div className="flex items-center justify-between print:hidden">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-blue-900" />
                <span>Weekly Schedule Timetable (Sunday to Saturday Matrix)</span>
              </h3>
              <span className="text-[11px] font-semibold text-slate-500">
                {totalCourses} Total Subject{totalCourses === 1 ? "" : "s"}
              </span>
            </div>

            {totalCourses === 0 ? (
              <div className="p-6 text-center border-2 border-dashed border-slate-300 rounded-xl space-y-1.5">
                <Clock className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="font-bold text-xs text-slate-700">
                  No courses scheduled for Academic Block {currentBlock?.blockNumber || 2}
                </p>
                <p className="text-[10px] text-slate-500">
                  {role === "TEACHER"
                    ? "You have not claimed or been assigned teaching sections in this block."
                    : "You are not enrolled in classes for this modular block term."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border-2 border-slate-400 rounded-xl bg-white shadow-xs print:overflow-visible print:border-slate-400">
                <table className="w-full text-left border-collapse border-spacing-0 table-fixed">
                  {/* Table Header: Columns are DAYS (Sunday to Saturday) */}
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold uppercase text-[10px] print:text-[8.5px] tracking-wider border-b-2 border-slate-400">
                      <th className="p-2 print:p-1 border-r border-slate-700 w-[12.5%] text-center bg-slate-950 text-amber-300 shrink-0">
                        <div className="flex items-center justify-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Time Slot</span>
                        </div>
                      </th>
                      {DAYS_OF_WEEK_ORDER.map((day) => {
                        const dayHasClasses = relevantSchedules.some((s) => s.dayOfWeek === day);
                        return (
                          <th
                            key={day}
                            className={`p-2 print:p-1 border-r last:border-r-0 border-slate-700 text-center w-[12.5%] ${
                              dayHasClasses ? "bg-slate-900 text-white" : "bg-slate-900/80 text-slate-300"
                            }`}
                          >
                            <span className="block font-black text-xs print:text-[10px] tracking-tight">{day}</span>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>

                  {/* Table Body: Rows for each Time Slot / Duration */}
                  <tbody className="divide-y divide-slate-300 text-xs">
                    {timeSlots.map((slot, sIdx) => (
                      <tr
                        key={`${slot.startTime}-${slot.endTime}`}
                        className={`${sIdx % 2 === 0 ? "bg-white" : "bg-slate-50/60"}`}
                      >
                        {/* Row Header: Time Slot & Duration */}
                        <td className="p-1.5 print:p-1 border-r border-slate-300 bg-slate-100/90 text-center align-middle font-sans w-[12.5%]">
                          <span className="font-extrabold text-xs print:text-[9.5px] text-blue-950 block leading-tight">
                            {slot.label}
                          </span>
                          <span className="text-[9px] print:text-[7.5px] font-mono text-slate-600 block mt-0.5 leading-none">
                            {slot.startTime} – {slot.endTime}
                          </span>
                          {slot.duration && (
                            <span className="inline-block mt-0.5 px-1 py-0.2 rounded bg-blue-50 text-blue-800 text-[8px] print:text-[7px] font-extrabold uppercase border border-blue-200 leading-none">
                              {slot.duration}
                            </span>
                          )}
                        </td>

                        {/* Columns for each day under this time slot */}
                        {DAYS_OF_WEEK_ORDER.map((day) => {
                          const matches = relevantSchedules.filter(
                            (s) =>
                              s.dayOfWeek === day &&
                              s.startTime === slot.startTime &&
                              s.endTime === slot.endTime
                          );

                          return (
                            <td
                              key={day}
                              className="p-1.5 print:p-1 border-r last:border-r-0 border-slate-300 align-top w-[12.5%] break-words bg-white"
                            >
                              {matches.length > 0 ? (
                                <div className="space-y-1 print:space-y-0.5">
                                  {matches.map((s) => (
                                    <div
                                      key={s.id}
                                      className="p-1.5 print:p-1 rounded-lg print:rounded-md border border-blue-400 bg-blue-50/80 text-slate-900 shadow-xs space-y-0.5"
                                    >
                                      <div className="flex items-center justify-between gap-1 border-b border-blue-200/80 pb-0.5">
                                        <span className="font-black text-xs print:text-[9.5px] text-blue-950 tracking-tight leading-none">
                                          {s.course?.code}
                                        </span>
                                        <span className="text-[8.5px] print:text-[7px] font-extrabold text-blue-900 bg-white px-1 py-0.2 rounded border border-blue-300 shrink-0 leading-none">
                                          {s.course?.units || 3}u
                                        </span>
                                      </div>

                                      <p className="font-bold text-[10px] print:text-[8px] text-slate-900 leading-tight line-clamp-2">
                                        {s.course?.title}
                                      </p>

                                      <div className="text-[9px] print:text-[7.5px] space-y-0.5 text-slate-600">
                                        <div className="flex items-center gap-1 font-medium text-slate-700 leading-tight">
                                          <Video className="w-2.5 h-2.5 text-emerald-600 shrink-0 print:hidden" />
                                          <span className="truncate">
                                            Google Classroom • {s.section || "Sec A"}
                                          </span>
                                        </div>

                                        {role === "TEACHER" ? (
                                          <div className="flex items-center gap-1 font-semibold text-purple-900 leading-tight">
                                            <UserCheck className="w-2.5 h-2.5 text-purple-600 shrink-0 print:hidden" />
                                            <span>
                                              {s.enrolledCount || 0}/{s.maxCapacity} Enrolled
                                            </span>
                                          </div>
                                        ) : (
                                          <div className="flex items-center gap-1 font-semibold text-slate-800 leading-tight">
                                            <GraduationCap className="w-2.5 h-2.5 text-slate-500 shrink-0 print:hidden" />
                                            <span className="truncate">
                                              {s.teacher?.name || "Assigned Faculty"}
                                            </span>
                                          </div>
                                        )}

                                        {/* Google Classroom URL badge */}
                                        {s.googleClassroomUrl ? (
                                          <div className="pt-0.5">
                                            <a
                                              href={s.googleClassroomUrl}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="inline-flex items-center gap-1 font-bold text-emerald-800 bg-emerald-100/90 hover:bg-emerald-200 px-1 py-0.2 rounded text-[8.5px] print:text-[7px] border border-emerald-300 transition-colors w-full leading-none"
                                            >
                                              <Video className="w-2.5 h-2.5 text-emerald-700 shrink-0" />
                                              <span className="truncate">Classroom Active</span>
                                              <ExternalLink className="w-2 h-2 shrink-0 print:hidden ml-auto" />
                                            </a>
                                          </div>
                                        ) : (
                                          <div className="text-[8px] print:text-[7px] text-slate-400 italic leading-none">
                                            In-Person
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="h-full min-h-[38px] print:min-h-[28px] flex items-center justify-center text-slate-300 text-xs print:text-[10px] italic">
                                  —
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>

                  {/* Table Footer Summary */}
                  <tfoot className="bg-slate-100 font-bold text-xs print:text-[8.5px] text-slate-800 border-t-2 border-slate-400">
                    <tr>
                      <td className="p-1.5 print:p-1 text-center uppercase tracking-wider text-[9px] print:text-[7.5px] text-slate-600 bg-slate-200/80">
                        Total Load
                      </td>
                      <td colSpan={7} className="p-1.5 print:p-1 text-slate-700">
                        <div className="flex flex-wrap items-center justify-between gap-1 px-1">
                          <span className="font-extrabold text-blue-950">
                            {totalCourses} Scheduled Course{totalCourses === 1 ? "" : "s"} • {totalUnits}.0 Total Academic Units
                          </span>
                          <span className="text-[9px] print:text-[7.5px] text-slate-500 font-normal italic">
                            Modular class distribution for Academic Block {currentBlock?.blockNumber || 2}
                          </span>
                        </div>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>

          {/* Academic Governance & Signature Section: Highly Compact for 1-Page Layout */}
          <div className="pt-2 print:pt-1.5 border-t-2 border-slate-300 space-y-2 print:space-y-1">
            <div className="rounded-lg bg-slate-50 p-2 print:p-1 border border-slate-200 text-[9px] print:text-[7.5px] text-slate-600 leading-snug">
              <strong className="text-slate-900">ETEEAP Certification & Compliance:</strong> This official weekly class schedule matrix is certified by Palawan State University in compliance with CHED ETEEAP guidelines. Classes are conducted in an intensive, modular format. Course attendance, assessment submissions, and two-key grade admission protocols are strictly enforced.
            </div>

            <div className="grid grid-cols-2 gap-6 print:gap-4 pt-2 print:pt-1">
              <div className="text-center space-y-0.5">
                <div className="border-b border-slate-800 w-40 print:w-36 mx-auto pb-4 print:pb-2.5" />
                <p className="font-extrabold text-xs print:text-[9px] text-slate-900 uppercase leading-tight">
                  {user?.name || "Juan Dela Cruz"}
                </p>
                <p className="text-[9px] print:text-[7.5px] text-slate-500 leading-none">
                  {role === "TEACHER" ? "Faculty Instructor Signature" : "Candidate Student Signature"}
                </p>
                <p className="text-[8px] print:text-[6.5px] text-slate-400 leading-none">Date Certified</p>
              </div>

              <div className="text-center space-y-0.5">
                <div className="border-b border-slate-800 w-40 print:w-36 mx-auto pb-4 print:pb-2.5" />
                <p className="font-extrabold text-xs print:text-[9px] text-slate-900 uppercase leading-tight">
                  Dr. Eleanor Vance
                </p>
                <p className="text-[9px] print:text-[7.5px] text-slate-500 leading-none">
                  University ETEEAP Director
                </p>
                <p className="text-[8px] print:text-[6.5px] text-slate-400 leading-none">Office of the University Director</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
