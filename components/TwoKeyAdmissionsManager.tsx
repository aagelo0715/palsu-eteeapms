"use client";

import React, { useState, useMemo } from "react";
import {
  StudentSchedule,
  Schedule,
  User,
  Course,
  SubjectAssessment,
  TwoKeyAdmissionStatus,
} from "@/lib/types";
import {
  detectScheduleConflict,
  checkPrerequisites,
  evaluateAdmissionStatus,
} from "@/lib/business-logic";
import {
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  CheckSquare,
  Square,
  ShieldCheck,
  Clock,
  Calendar,
  Layers,
  Sparkles,
  Users,
  AlertCircle,
  Building,
} from "lucide-react";

interface TwoKeyAdmissionsManagerProps {
  studentSchedules: (StudentSchedule & { schedule?: Schedule })[];
  students: User[];
  courses: Course[];
  assessments: SubjectAssessment[];
  onToggleDirectorKey: (studentScheduleId: string, currentVal: boolean) => Promise<void>;
  onBatchToggleDirectorKey: (studentScheduleIds: string[], value: boolean) => Promise<void>;
}

export default function TwoKeyAdmissionsManager({
  studentSchedules,
  students,
  courses,
  assessments,
  onToggleDirectorKey,
  onBatchToggleDirectorKey,
}: TwoKeyAdmissionsManagerProps) {
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "PENDING_DIRECTOR" | "DIRECTOR_APPROVED" | "CONFIRMED" | "TEACHER_ONLY"
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchLoading, setBatchLoading] = useState(false);
  const [actionInProgressId, setActionInProgressId] = useState<string | null>(null);

  // Pre-calculate conflicts and prerequisites for all student schedules
  const enrichedEnrollments = useMemo(() => {
    return studentSchedules.map((ss) => {
      const student = students.find((st) => st.id === ss.studentId);
      const schedule = ss.schedule;
      const targetCourse = schedule?.course || courses.find((c) => c.id === schedule?.courseId);

      // Check conflict against this student's other enrolled schedules
      let hasConflict = false;
      let conflictReason: string | undefined = undefined;

      if (schedule) {
        const studentOtherSchedules = studentSchedules
          .filter((other) => other.studentId === ss.studentId && other.id !== ss.id)
          .map((other) => other.schedule)
          .filter((s): s is Schedule => !!s);

        const conflictCheck = detectScheduleConflict(schedule, studentOtherSchedules);
        if (conflictCheck.hasConflict) {
          hasConflict = true;
          conflictReason = conflictCheck.reason;
        }
      }

      // Check prerequisite satisfaction
      let prereqSatisfied = true;
      let prereqReason: string | undefined = undefined;

      if (targetCourse) {
        const studentAssessments = assessments.filter((a) => a.studentId === ss.studentId);
        const studentEnrollments = studentSchedules.filter((e) => e.studentId === ss.studentId);
        const check = checkPrerequisites(
          targetCourse,
          courses,
          studentAssessments,
          studentEnrollments
        );
        prereqSatisfied = check.isSatisfied;
        prereqReason = check.reason;
      }

      const admissionStatus = evaluateAdmissionStatus(
        ss.directorApproved,
        ss.teacherAdmitted
      );

      return {
        ...ss,
        student,
        targetCourse,
        hasConflict,
        conflictReason,
        prereqSatisfied,
        prereqReason,
        admissionStatus,
      };
    });
  }, [studentSchedules, students, courses, assessments]);

  // Filter enriched enrollments
  const filteredEnrollments = useMemo(() => {
    return enrichedEnrollments.filter((item) => {
      // Status filter
      if (statusFilter === "PENDING_DIRECTOR" && item.directorApproved) return false;
      if (statusFilter === "DIRECTOR_APPROVED" && (!item.directorApproved || item.teacherAdmitted)) return false;
      if (statusFilter === "CONFIRMED" && (!item.directorApproved || !item.teacherAdmitted)) return false;
      if (statusFilter === "TEACHER_ONLY" && (item.directorApproved || !item.teacherAdmitted)) return false;

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const studentName = item.student?.name?.toLowerCase() || "";
        const studentEmail = item.student?.email?.toLowerCase() || "";
        const studentIdNum = item.student?.studentIdNumber?.toLowerCase() || "";
        const courseCode = item.schedule?.course?.code?.toLowerCase() || "";
        const courseTitle = item.schedule?.course?.title?.toLowerCase() || "";
        const section = item.schedule?.section?.toLowerCase() || "";
        const day = item.schedule?.dayOfWeek?.toLowerCase() || "";

        return (
          studentName.includes(q) ||
          studentEmail.includes(q) ||
          studentIdNum.includes(q) ||
          courseCode.includes(q) ||
          courseTitle.includes(q) ||
          section.includes(q) ||
          day.includes(q)
        );
      }

      return true;
    });
  }, [enrichedEnrollments, statusFilter, searchQuery]);

  // KPI counts
  const totalCount = enrichedEnrollments.length;
  const pendingDirectorCount = enrichedEnrollments.filter((e) => !e.directorApproved).length;
  const directorApprovedCount = enrichedEnrollments.filter((e) => e.directorApproved && !e.teacherAdmitted).length;
  const confirmedCount = enrichedEnrollments.filter((e) => e.directorApproved && e.teacherAdmitted).length;
  const conflictCount = enrichedEnrollments.filter((e) => e.hasConflict || !e.prereqSatisfied).length;

  // Toggle selection
  const handleToggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  // Select all pending Director Key in filtered view
  const handleSelectAllPending = () => {
    const pendingFiltered = filteredEnrollments.filter((e) => !e.directorApproved);
    const next = new Set<string>();
    pendingFiltered.forEach((e) => next.add(e.id));
    setSelectedIds(next);
  };

  // Clear selection
  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  // Batch approve selected
  const handleExecuteBatchApprove = async () => {
    if (selectedIds.size === 0) return;
    setBatchLoading(true);
    try {
      await onBatchToggleDirectorKey(Array.from(selectedIds), true);
      setSelectedIds(new Set());
    } finally {
      setBatchLoading(false);
    }
  };

  // Batch revoke selected
  const handleExecuteBatchRevoke = async () => {
    if (selectedIds.size === 0) return;
    setBatchLoading(true);
    try {
      await onBatchToggleDirectorKey(Array.from(selectedIds), false);
      setSelectedIds(new Set());
    } finally {
      setBatchLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview KPI Cards for Two-Key Admissions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div
          onClick={() => setStatusFilter("PENDING_DIRECTOR")}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            statusFilter === "PENDING_DIRECTOR"
              ? "bg-amber-50 border-amber-400 ring-2 ring-amber-400 shadow-md"
              : "bg-white border-slate-200 hover:border-amber-300"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-amber-900 mb-1">
            <span>Pending Director Key 1</span>
            <KeyRound className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{pendingDirectorCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Awaiting Key 1 sign-off</p>
        </div>

        <div
          onClick={() => setStatusFilter("DIRECTOR_APPROVED")}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            statusFilter === "DIRECTOR_APPROVED"
              ? "bg-blue-50 border-blue-400 ring-2 ring-blue-400 shadow-md"
              : "bg-white border-slate-200 hover:border-blue-300"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-blue-900 mb-1">
            <span>Key 1 Granted</span>
            <ShieldCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{directorApprovedCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Awaiting Faculty Key 2</p>
        </div>

        <div
          onClick={() => setStatusFilter("CONFIRMED")}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            statusFilter === "CONFIRMED"
              ? "bg-emerald-50 border-emerald-400 ring-2 ring-emerald-400 shadow-md"
              : "bg-white border-slate-200 hover:border-emerald-300"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-emerald-900 mb-1">
            <span>Confirmed (2/2 Keys)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{confirmedCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Fully enrolled &amp; confirmed</p>
        </div>

        <div
          onClick={() => setStatusFilter("ALL")}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            statusFilter === "ALL"
              ? "bg-slate-100 border-slate-400 ring-2 ring-slate-400 shadow-md"
              : "bg-white border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
            <span>Total Enrolled Slots</span>
            <Users className="w-4 h-4 text-slate-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">
            {conflictCount > 0 ? (
              <span className="text-rose-600 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {conflictCount} warning alert{conflictCount > 1 ? "s" : ""}
              </span>
            ) : (
              "All schedules clean"
            )}
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search Controls */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setStatusFilter("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                statusFilter === "ALL"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Slots ({totalCount})
            </button>
            <button
              onClick={() => setStatusFilter("PENDING_DIRECTOR")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                statusFilter === "PENDING_DIRECTOR"
                  ? "bg-amber-500 text-slate-950 font-black shadow-sm"
                  : "bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200"
              }`}
            >
              Pending Key 1 ({pendingDirectorCount})
            </button>
            <button
              onClick={() => setStatusFilter("DIRECTOR_APPROVED")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                statusFilter === "DIRECTOR_APPROVED"
                  ? "bg-blue-800 text-white shadow-sm"
                  : "bg-blue-50 text-blue-900 hover:bg-blue-100 border border-blue-200"
              }`}
            >
              Awaiting Faculty Key ({directorApprovedCount})
            </button>
            <button
              onClick={() => setStatusFilter("CONFIRMED")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                statusFilter === "CONFIRMED"
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200"
              }`}
            >
              Confirmed 2/2 ({confirmedCount})
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search candidate, course, section..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 font-medium focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
            />
          </div>
        </div>

        {/* Batch Operations Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={handleSelectAllPending}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold"
            >
              <CheckSquare className="w-3.5 h-3.5 text-slate-600" />
              <span>Select All Pending ({filteredEnrollments.filter((e) => !e.directorApproved).length})</span>
            </button>

            {selectedIds.size > 0 && (
              <button
                onClick={handleClearSelection}
                className="px-2.5 py-1.5 rounded-lg text-slate-500 hover:bg-slate-100 font-semibold"
              >
                Clear ({selectedIds.size})
              </button>
            )}
          </div>

          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-blue-900">
                {selectedIds.size} schedule slot{selectedIds.size > 1 ? "s" : ""} selected
              </span>

              <button
                onClick={handleExecuteBatchApprove}
                disabled={batchLoading}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm transition-all"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{batchLoading ? "Processing..." : `Batch Grant Key 1 (${selectedIds.size})`}</span>
              </button>

              <button
                onClick={handleExecuteBatchRevoke}
                disabled={batchLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-sm transition-all"
              >
                <span>Revoke Selected</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Streamlined Two-Key Approvals Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={
                      filteredEnrollments.length > 0 &&
                      filteredEnrollments.every((e) => selectedIds.has(e.id))
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        const next = new Set<string>();
                        filteredEnrollments.forEach((fe) => next.add(fe.id));
                        setSelectedIds(next);
                      } else {
                        setSelectedIds(new Set());
                      }
                    }}
                    className="rounded text-blue-900 focus:ring-blue-500"
                  />
                </th>
                <th className="px-4 py-3">Candidate Student</th>
                <th className="px-4 py-3">Subject &amp; Section</th>
                <th className="px-4 py-3">Day &amp; Timeslot</th>
                <th className="px-4 py-3">Audits &amp; Conflicts</th>
                <th className="px-4 py-3">Key 1: Director</th>
                <th className="px-4 py-3">Key 2: Faculty</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3 text-right">Director Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEnrollments.map((item) => {
                const isSelected = selectedIds.has(item.id);
                const isBusy = actionInProgressId === item.id || batchLoading;

                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      isSelected
                        ? "bg-blue-50/70"
                        : item.hasConflict || !item.prereqSatisfied
                        ? "bg-rose-50/30 hover:bg-rose-50/50"
                        : "hover:bg-slate-50/70"
                    }`}
                  >
                    <td className="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelect(item.id)}
                        className="rounded text-blue-900 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <span className="font-extrabold text-slate-900 text-sm">
                          {item.student?.name || "Candidate Student"}
                        </span>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{item.student?.email}</span>
                          {item.student?.studentIdNumber && (
                            <span className="font-mono text-blue-900 font-bold">
                              • {item.student.studentIdNumber}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <span className="font-black text-blue-950 text-sm">
                          {item.schedule?.course?.code || "Subject"}
                        </span>
                        <span className="text-xs text-slate-600 block line-clamp-1">
                          {item.schedule?.course?.title}
                        </span>
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                          {item.schedule?.section || "Section A"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <div className="flex items-center gap-1 font-semibold text-slate-800">
                        <Calendar className="w-3.5 h-3.5 text-blue-600" />
                        <span>{item.schedule?.dayOfWeek}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>
                          {item.schedule?.startTime} – {item.schedule?.endTime}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {item.schedule?.room || "Google Classroom"}
                      </div>
                    </td>

                    {/* Conflict & Prerequisite Warnings */}
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        {item.hasConflict && (
                          <div
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 text-rose-900 border border-rose-300 cursor-help"
                            title={item.conflictReason || "Time overlap detected with another enrolled subject!"}
                          >
                            <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />
                            <span>Schedule Collision</span>
                          </div>
                        )}
                        {!item.prereqSatisfied && (
                          <div
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 cursor-help"
                            title={item.prereqReason || "Subject prerequisite has not been credited or passed!"}
                          >
                            <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                            <span>Prereq Deficient</span>
                          </div>
                        )}
                        {!item.hasConflict && item.prereqSatisfied && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Audit Clean</span>
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Key 1: Director */}
                    <td className="px-4 py-3">
                      {item.directorApproved ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Approved</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-300">
                          <KeyRound className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                          <span>Pending Key 1</span>
                        </span>
                      )}
                    </td>

                    {/* Key 2: Faculty */}
                    <td className="px-4 py-3">
                      {item.teacherAdmitted ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-900 border border-purple-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
                          <span>Admitted</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                          <span>Awaiting Key 2</span>
                        </span>
                      )}
                    </td>

                    {/* Two-Key Overall State */}
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black border ${item.admissionStatus.badgeClass}`}>
                        {item.admissionStatus.isConfirmed ? "CONFIRMED (2/2)" : item.admissionStatus.label}
                      </span>
                    </td>

                    {/* Director Action */}
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={async () => {
                          setActionInProgressId(item.id);
                          try {
                            await onToggleDirectorKey(item.id, item.directorApproved);
                          } finally {
                            setActionInProgressId(null);
                          }
                        }}
                        disabled={isBusy}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
                          item.directorApproved
                            ? "bg-slate-200 hover:bg-slate-300 text-slate-800"
                            : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20"
                        }`}
                      >
                        {item.directorApproved ? "Revoke Key 1" : "Grant Key 1"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredEnrollments.length === 0 && (
            <div className="p-8 text-center text-slate-500 text-xs">
              No schedule registrations match the selected filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

