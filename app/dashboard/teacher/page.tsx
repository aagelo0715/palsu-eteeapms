"use client";

import React, { useState, useEffect } from "react";
import { Schedule, StudentSchedule, User, SubjectBlock } from "@/lib/types";
import { canTeacherSubmitGrades } from "@/lib/business-logic";
import {
  BookOpen,
  Clock,
  Users,
  Award,
  CheckCircle2,
  AlertCircle,
  Calendar,
  KeyRound,
  ShieldAlert,
  Sparkles,
  Building,
  Printer,
} from "lucide-react";
import PrintableSectionModal from "@/components/PrintableSectionModal";

export default function TeacherDashboardPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [blocks, setBlocks] = useState<SubjectBlock[]>([]);
  const [studentSchedules, setStudentSchedules] = useState<
    (StudentSchedule & { schedule?: Schedule })[]
  >([]);
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected schedule for roster view
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>("");

  // Printable section modal state
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Grade entry inputs: map of studentScheduleId -> grade string
  const [gradeInputs, setGradeInputs] = useState<Record<string, string>>({});
  const [submittingGradeId, setSubmittingGradeId] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const fetchData = async () => {
    try {
      const [uRes, sRes, bRes, ssRes, stRes] = await Promise.all([
        fetch("/api/auth/session"),
        fetch("/api/schedules"),
        fetch("/api/blocks"),
        fetch("/api/enrollments"),
        fetch("/api/users?role=STUDENT"),
      ]);

      const [uData, sData, bData, ssData, stData] = await Promise.all([
        uRes.json(),
        sRes.json(),
        bRes.json(),
        ssRes.json(),
        stRes.json(),
      ]);

      if (uData.user) setCurrentUser(uData.user);
      if (sData.schedules) {
        setSchedules(sData.schedules);
        // Default select teacher's first assigned schedule or first schedule
        const teacherSched = sData.schedules.find(
          (s: Schedule) => s.teacherId === uData.user?.id
        );
        if (teacherSched) setSelectedScheduleId(teacherSched.id);
        else if (sData.schedules[0]) setSelectedScheduleId(sData.schedules[0].id);
      }
      if (bData.blocks) setBlocks(bData.blocks);
      if (ssData.enrollments) {
        setStudentSchedules(ssData.enrollments);
        // Preload grade inputs
        const initialGrades: Record<string, string> = {};
        ssData.enrollments.forEach((e: StudentSchedule) => {
          if (e.grade) initialGrades[e.id] = e.grade;
        });
        setGradeInputs(initialGrades);
      }
      if (stData.users) setStudents(stData.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 1. Faculty Schedule Bidding (Claim Open Subject Slot)
  const handleClaimSchedule = async (scheduleId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "claim_bidding",
          scheduleId,
          teacherId: currentUser.id,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSchedules((prev) =>
          prev.map((s) => (s.id === scheduleId ? data.schedule : s))
        );
        setFeedback({
          type: "success",
          msg: `You have claimed the teaching schedule for ${data.schedule.course?.code || "the subject"}!`,
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to claim schedule" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // 2. 1-Click "Admit" Button (Two-Key Admission Key 2)
  const handleAdmitStudent = async (studentScheduleId: string) => {
    try {
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentScheduleId,
          keyType: "TEACHER",
          value: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStudentSchedules((prev) =>
          prev.map((ss) =>
            ss.id === studentScheduleId
              ? { ...ss, teacherAdmitted: true }
              : ss
          )
        );
        setFeedback({
          type: "success",
          msg: "Student admitted to class! Faculty Key granted successfully.",
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to admit student" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // 3. Grade Entry with Deadline Enforcement
  const handleSaveGrade = async (studentScheduleId: string) => {
    const gradeVal = gradeInputs[studentScheduleId];
    if (!gradeVal) return;

    setSubmittingGradeId(studentScheduleId);
    try {
      const res = await fetch("/api/grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentScheduleId,
          grade: gradeVal,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStudentSchedules((prev) =>
          prev.map((ss) =>
            ss.id === studentScheduleId
              ? { ...ss, grade: data.enrollment.grade, passed: data.enrollment.passed }
              : ss
          )
        );
        setFeedback({ type: "success", msg: data.message });
      } else {
        setFeedback({
          type: "error",
          msg: data.error || "Grading submission rejected.",
        });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSubmittingGradeId(null);
    }
  };

  // Filter schedules assigned to this teacher
  const myAssignedSchedules = schedules.filter(
    (s) => s.teacherId === currentUser?.id
  );

  // Schedules open for faculty bidding
  const openBiddingSchedules = schedules.filter((s) => !s.teacherId);

  // Active selected schedule
  const activeSchedule = schedules.find((s) => s.id === selectedScheduleId);

  // Enrolled students in the active schedule
  const roster = studentSchedules.filter(
    (ss) => ss.scheduleId === selectedScheduleId
  );

  // Check grading deadline for active schedule's block
  const activeBlock = blocks.find((b) => b.id === activeSchedule?.blockId);
  const deadlineStatus = activeBlock
    ? canTeacherSubmitGrades(activeBlock.gradingDeadline)
    : { allowed: true, daysRemaining: 30, message: "Grading period active." };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl psu-gradient p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-semibold mb-2">
              <BookOpen className="w-4 h-4 text-purple-300" />
              <span>ETEEAP Faculty Portal</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Faculty Workstation & Grade Entry
            </h1>
            <p className="text-blue-100/80 text-sm mt-1 max-w-2xl">
              Bid for open accelerated modular class timeslots, admit candidates into official class rosters (Two-Key Key 2), and submit grades with automated deadline compliance.
            </p>
          </div>
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl text-sm font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-900 border-emerald-200"
              : "bg-rose-50 text-rose-900 border-rose-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600" />
            )}
            <span>{feedback.msg}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 text-xs font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* SECTION 1: Faculty Schedule Bidding */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4" id="bidding">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              <span>Faculty Schedule Bidding (Open Modular Slots)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Browse available modular subjects and claim teaching assignments for Block 2.
            </p>
          </div>

          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
            {openBiddingSchedules.length} Slots Open for Bidding
          </span>
        </div>

        {openBiddingSchedules.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-2">
            No open schedule slots currently available for bidding. All sections are assigned.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
            {openBiddingSchedules.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 hover:border-blue-400 transition-all"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-blue-900 text-base">
                      {s.course?.code}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                      {s.section || "Section A"}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 line-clamp-1 mt-0.5">
                    {s.course?.title}
                  </p>
                </div>

                <div className="rounded-lg bg-white p-2.5 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    <span className="font-bold">{s.dayOfWeek}</span>
                    <span>• {s.startTime} – {s.endTime}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    <span>{s.room} (Capacity: {s.maxCapacity})</span>
                  </div>
                </div>

                <button
                  onClick={() => handleClaimSchedule(s.id)}
                  className="w-full py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Bid & Claim Teaching Slot</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2 & 3: Class Rosters & Grade Entry Matrix */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden" id="rosters">
        {/* Section Header & Class Selector */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              Select Teaching Class Section
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedScheduleId}
                onChange={(e) => setSelectedScheduleId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 font-bold text-sm text-slate-900 bg-white min-w-64 focus:ring-2 focus:ring-blue-500"
              >
                {schedules.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.course?.code} ({s.section || "Section A"}) — {s.dayOfWeek} ({s.startTime}–{s.endTime}) {s.teacherId === currentUser?.id ? "⭐ (Your Class)" : ""}
                  </option>
                ))}
              </select>

              {activeSchedule && (
                <span className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 font-black text-xs">
                  {activeSchedule.section || "Section A"}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Print Official Class Roster Button */}
            <button
              onClick={() => setShowPrintModal(true)}
              disabled={!activeSchedule}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Print Official Class Roster</span>
            </button>

            {/* Grading Deadline Indicator */}
            <div
              className={`px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
                deadlineStatus.allowed
                  ? "bg-emerald-50 text-emerald-950 border-emerald-300"
                  : "bg-rose-50 text-rose-950 border-rose-300"
              }`}
            >
              <Clock
                className={`w-4 h-4 ${
                  deadlineStatus.allowed ? "text-emerald-600" : "text-rose-600"
                }`}
              />
              <div>
                <span className="font-bold block">
                  {deadlineStatus.allowed ? "Grading Window Active" : "Grading Window Locked"}
                </span>
                <span className="text-[11px] text-slate-600">
                  {deadlineStatus.message}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Roster & Grade Matrix Table */}
        <div className="overflow-x-auto" id="grades">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Student Candidate</th>
                <th className="px-4 py-3">Director Key</th>
                <th className="px-4 py-3">Two-Key Admission</th>
                <th className="px-4 py-3">1-Click Faculty Key</th>
                <th className="px-4 py-3">Grade (1.00 – 5.00)</th>
                <th className="px-4 py-3">Passing Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roster.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-400 italic">
                    No candidates currently registered for this schedule section.
                  </td>
                </tr>
              ) : (
                roster.map((ss) => {
                  const student = students.find((st) => st.id === ss.studentId);
                  const isBothKeys = ss.directorApproved && ss.teacherAdmitted;
                  const currentGradeInput = gradeInputs[ss.id] ?? ss.grade ?? "";

                  return (
                    <tr key={ss.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-bold text-slate-900">
                          {student?.name || "Juan Dela Cruz"}
                        </span>
                        <span className="text-xs text-slate-500 block">
                          {student?.email}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        {ss.directorApproved ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            Awaiting Director
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {isBothKeys ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            CONFIRMED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-200">
                            PENDING (
                            {ss.teacherAdmitted ? 1 : 0}/2 Keys)
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {ss.teacherAdmitted ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                            Admitted to Roster
                          </span>
                        ) : (
                          <button
                            onClick={() => handleAdmitStudent(ss.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-sm transition-all hover:scale-105"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                            <span>1-Click Admit (Key 2)</span>
                          </button>
                        )}
                      </td>

                      {/* Grade Entry Input */}
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          placeholder="e.g. 1.50"
                          disabled={!deadlineStatus.allowed}
                          value={currentGradeInput}
                          onChange={(e) =>
                            setGradeInputs({
                              ...gradeInputs,
                              [ss.id]: e.target.value,
                            })
                          }
                          className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-sm font-bold focus:ring-2 focus:ring-blue-500 bg-white"
                        />
                      </td>

                      <td className="px-4 py-3">
                        {ss.grade ? (
                          ss.passed ? (
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              PASSED (≤ 3.00)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                              FAILED (&gt; 3.00)
                            </span>
                          )
                        ) : (
                          <span className="text-xs text-slate-400 italic">Ungraded</span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleSaveGrade(ss.id)}
                          disabled={
                            !deadlineStatus.allowed ||
                            submittingGradeId === ss.id ||
                            !currentGradeInput
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                            deadlineStatus.allowed && currentGradeInput
                              ? "bg-blue-900 hover:bg-blue-800 text-white"
                              : "bg-slate-200 text-slate-400 cursor-not-allowed"
                          }`}
                        >
                          {submittingGradeId === ss.id ? "Saving..." : "Save Grade"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Class Roster Printable Form Modal */}
      <PrintableSectionModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        schedule={activeSchedule || null}
        enrolledStudents={roster}
      />
    </div>
  );
}
