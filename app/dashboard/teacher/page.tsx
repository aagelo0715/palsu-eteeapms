"use client";

import React, { useState, useEffect, useMemo } from "react";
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
  Search,
  Filter,
  Save,
  CheckSquare,
  BarChart3,
  Layers,
  GraduationCap,
  RotateCcw,
  ArrowRight,
  FileText,
} from "lucide-react";
import PrintableSectionModal from "@/components/PrintableSectionModal";

const PHILIPPINE_GRADES = [
  { value: "1.00", label: "1.00 — Excellent (97-100%)", isPassing: true },
  { value: "1.25", label: "1.25 — Very Good (94-96%)", isPassing: true },
  { value: "1.50", label: "1.50 — Very Good (91-93%)", isPassing: true },
  { value: "1.75", label: "1.75 — Good (88-90%)", isPassing: true },
  { value: "2.00", label: "2.00 — Good (85-87%)", isPassing: true },
  { value: "2.25", label: "2.25 — Satisfactory (82-84%)", isPassing: true },
  { value: "2.50", label: "2.50 — Satisfactory (79-81%)", isPassing: true },
  { value: "2.75", label: "2.75 — Fair (76-78%)", isPassing: true },
  { value: "3.00", label: "3.00 — Passing (75%)", isPassing: true },
  { value: "5.00", label: "5.00 — Failed (< 75%)", isPassing: false },
  { value: "INC", label: "INC — Incomplete Requirements", isPassing: false },
  { value: "DRP", label: "DRP — Dropped", isPassing: false },
];

export default function TeacherDashboardPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [blocks, setBlocks] = useState<SubjectBlock[]>([]);
  const [studentSchedules, setStudentSchedules] = useState<
    (StudentSchedule & { schedule?: Schedule })[]
  >([]);
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Tab navigation: 'overview' | 'rosters' | 'grades' | 'schedules'
  const [activeTab, setActiveTab] = useState<"overview" | "rosters" | "grades" | "schedules">("overview");

  // Selected schedule for roster & grade matrix view
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>("");

  // Printable section modal state
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printModalFormType, setPrintModalFormType] = useState<"ROSTER" | "GRADES">("ROSTER");

  // Grade entry inputs: map of studentScheduleId -> grade string
  const [gradeInputs, setGradeInputs] = useState<Record<string, string>>({});
  const [savedGrades, setSavedGrades] = useState<Record<string, string>>({});
  const [submittingGradeId, setSubmittingGradeId] = useState<string | null>(null);
  const [savingBatchGrades, setSavingBatchGrades] = useState(false);
  const [admittingBatch, setAdmittingBatch] = useState(false);

  // Roster & Grade Search / Filters
  const [rosterSearch, setRosterSearch] = useState("");
  const [admissionFilter, setAdmissionFilter] = useState<"ALL" | "CONFIRMED" | "PENDING_TEACHER" | "PENDING_DIRECTOR">("ALL");
  const [gradeFilter, setGradeFilter] = useState<"ALL" | "UNGRADED" | "GRADED" | "PASSED" | "FAILED">("ALL");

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
        // Default select teacher's first assigned schedule or first available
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
        setSavedGrades(initialGrades);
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

  // 1. Claim Open Schedule Slot (Bidding)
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
        setSelectedScheduleId(scheduleId);
        setFeedback({
          type: "success",
          msg: `You have successfully claimed the teaching schedule for ${data.schedule.course?.code || "the subject"} (${data.schedule.section || "Section A"})!`,
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to claim schedule" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // 2. Release Claimed Schedule Slot
  const handleReleaseSchedule = async (scheduleId: string) => {
    if (!confirm("Are you sure you want to release this teaching schedule back to open bidding?")) return;
    try {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "release_bidding",
          scheduleId,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSchedules((prev) =>
          prev.map((s) => (s.id === scheduleId ? data.schedule : s))
        );
        setFeedback({
          type: "success",
          msg: "Schedule released back to open bidding.",
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to release schedule" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // 3. 1-Click Admit Student (Two-Key Admission Key 2)
  const handleAdmitStudent = async (studentScheduleId: string, value: boolean = true) => {
    try {
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentScheduleId,
          keyType: "TEACHER",
          value,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStudentSchedules((prev) =>
          prev.map((ss) =>
            ss.id === studentScheduleId
              ? { ...ss, teacherAdmitted: value }
              : ss
          )
        );
        setFeedback({
          type: "success",
          msg: value
            ? "Student admitted to class! Faculty Key 2 granted."
            : "Faculty Key revoked for student.",
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to update admission status" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // 4. Batch Admit All Pending Students in Current Class
  const handleAdmitAllPending = async () => {
    const pendingIds = roster
      .filter((ss) => !ss.teacherAdmitted)
      .map((ss) => ss.id);

    if (pendingIds.length === 0) return;

    setAdmittingBatch(true);
    try {
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentScheduleIds: pendingIds,
          keyType: "TEACHER",
          value: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStudentSchedules((prev) =>
          prev.map((ss) =>
            pendingIds.includes(ss.id)
              ? { ...ss, teacherAdmitted: true }
              : ss
          )
        );
        setFeedback({
          type: "success",
          msg: `Successfully admitted all ${pendingIds.length} candidate(s) into the official class roster!`,
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to batch admit students." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setAdmittingBatch(false);
    }
  };

  // 5. Individual Grade Entry with Deadline Enforcement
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
        setSavedGrades((prev) => ({ ...prev, [studentScheduleId]: gradeVal }));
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

  // 6. Batch Grade Submission (Save All Grades)
  const handleSaveAllGrades = async () => {
    // Find all modified or unsaved grades for the active schedule
    const dirtyGrades = roster
      .filter((ss) => {
        const inputVal = gradeInputs[ss.id];
        return inputVal && inputVal !== savedGrades[ss.id];
      })
      .map((ss) => ({
        studentScheduleId: ss.id,
        grade: gradeInputs[ss.id],
      }));

    if (dirtyGrades.length === 0) {
      setFeedback({ type: "success", msg: "All grades for this class are already up-to-date." });
      return;
    }

    setSavingBatchGrades(true);
    try {
      const res = await fetch("/api/grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grades: dirtyGrades,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        const updatedMap: Record<string, StudentSchedule> = {};
        data.enrollments?.forEach((en: StudentSchedule) => {
          updatedMap[en.id] = en;
        });

        setStudentSchedules((prev) =>
          prev.map((ss) => (updatedMap[ss.id] ? { ...ss, ...updatedMap[ss.id] } : ss))
        );

        setSavedGrades((prev) => {
          const next = { ...prev };
          dirtyGrades.forEach((g) => {
            next[g.studentScheduleId] = g.grade;
          });
          return next;
        });

        setFeedback({
          type: "success",
          msg: `Successfully saved ${dirtyGrades.length} candidate grade(s) in batch!`,
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Batch grading failed." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSavingBatchGrades(false);
    }
  };

  // Computed data
  const myAssignedSchedules = useMemo(
    () => schedules.filter((s) => s.teacherId === currentUser?.id),
    [schedules, currentUser]
  );

  const openBiddingSchedules = useMemo(
    () => schedules.filter((s) => !s.teacherId),
    [schedules]
  );

  const activeSchedule = useMemo(
    () => schedules.find((s) => s.id === selectedScheduleId) || schedules[0],
    [schedules, selectedScheduleId]
  );

  // All enrolled students across my assigned classes
  const myAssignedScheduleIds = useMemo(
    () => myAssignedSchedules.map((s) => s.id),
    [myAssignedSchedules]
  );

  const totalMyStudents = useMemo(
    () => studentSchedules.filter((ss) => myAssignedScheduleIds.includes(ss.scheduleId)),
    [studentSchedules, myAssignedScheduleIds]
  );

  const totalPendingMyAdmissions = useMemo(
    () => totalMyStudents.filter((ss) => !ss.teacherAdmitted).length,
    [totalMyStudents]
  );

  const totalMyGraded = useMemo(
    () => totalMyStudents.filter((ss) => !!ss.grade).length,
    [totalMyStudents]
  );

  // Active Schedule Roster
  const roster = useMemo(
    () => studentSchedules.filter((ss) => ss.scheduleId === activeSchedule?.id),
    [studentSchedules, activeSchedule]
  );

  // Filtered Roster for Roster View
  const filteredRoster = useMemo(() => {
    return roster.filter((ss) => {
      const student = students.find((st) => st.id === ss.studentId);
      const nameMatch =
        (student?.name || "").toLowerCase().includes(rosterSearch.toLowerCase()) ||
        (student?.email || "").toLowerCase().includes(rosterSearch.toLowerCase());
      if (!nameMatch) return false;

      if (admissionFilter === "CONFIRMED" && (!ss.directorApproved || !ss.teacherAdmitted)) return false;
      if (admissionFilter === "PENDING_TEACHER" && ss.teacherAdmitted) return false;
      if (admissionFilter === "PENDING_DIRECTOR" && ss.directorApproved) return false;

      return true;
    });
  }, [roster, students, rosterSearch, admissionFilter]);

  // Filtered Roster for Grade Matrix View
  const filteredGradeRoster = useMemo(() => {
    return roster.filter((ss) => {
      const student = students.find((st) => st.id === ss.studentId);
      const nameMatch =
        (student?.name || "").toLowerCase().includes(rosterSearch.toLowerCase()) ||
        (student?.email || "").toLowerCase().includes(rosterSearch.toLowerCase());
      if (!nameMatch) return false;

      const currentGrade = gradeInputs[ss.id] ?? ss.grade;
      if (gradeFilter === "UNGRADED" && currentGrade) return false;
      if (gradeFilter === "GRADED" && !currentGrade) return false;
      if (gradeFilter === "PASSED" && (!ss.passed || !currentGrade)) return false;
      if (gradeFilter === "FAILED" && (ss.passed || !currentGrade)) return false;

      return true;
    });
  }, [roster, students, rosterSearch, gradeFilter, gradeInputs]);

  // Active Schedule Grade Statistics
  const gradeStats = useMemo(() => {
    const graded = roster.filter((ss) => !!ss.grade);
    const passed = roster.filter((ss) => ss.passed === true);
    const failed = roster.filter((ss) => ss.grade && ss.passed === false);
    const passingRate = roster.length > 0 ? Math.round((passed.length / roster.length) * 100) : 0;

    // Average numerical GPA
    const numGrades = graded
      .map((ss) => parseFloat(ss.grade || "0"))
      .filter((n) => !isNaN(n) && n > 0);
    const avgGpa =
      numGrades.length > 0
        ? (numGrades.reduce((acc, curr) => acc + curr, 0) / numGrades.length).toFixed(2)
        : "N/A";

    return {
      total: roster.length,
      gradedCount: graded.length,
      passedCount: passed.length,
      failedCount: failed.length,
      ungradedCount: roster.length - graded.length,
      passingRate,
      avgGpa,
    };
  }, [roster]);

  // Check grading deadline for active schedule's block
  const activeBlock = blocks.find((b) => b.id === activeSchedule?.blockId);
  const deadlineStatus = activeBlock
    ? canTeacherSubmitGrades(activeBlock.gradingDeadline)
    : { allowed: true, daysRemaining: 30, message: "Grading period active." };

  // Dirty count for Grade Matrix
  const unsavedGradesCount = useMemo(() => {
    return roster.filter((ss) => {
      const inputVal = gradeInputs[ss.id];
      return inputVal && inputVal !== savedGrades[ss.id];
    }).length;
  }, [roster, gradeInputs, savedGrades]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl psu-gradient p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-semibold mb-2">
              <img src="/palsu-logo.png" alt="PalSU" className="w-4 h-4 object-contain" />
              <span>PalSU ETEEAP Faculty Workstation</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Faculty Workstation &amp; Grade Entry
            </h1>
            <p className="text-blue-100/80 text-sm mt-1 max-w-2xl">
              Bid for modular class schedules, admit working-adult candidates into official class rosters (Two-Key Key 2), and encode grades with automated deadline enforcement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setActiveTab("schedules");
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold shadow-md transition-all"
            >
              <Clock className="w-4 h-4 text-slate-950" />
              <span>Browse Open Schedules ({openBiddingSchedules.length})</span>
            </button>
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

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto pb-1">
        {[
          { id: "overview", label: "Workload Overview", icon: Layers },
          { id: "rosters", label: "Class Rosters", icon: Users },
          { id: "grades", label: "Grade Entry Matrix", icon: Award },
          { id: "schedules", label: "Schedules & Open Bidding", icon: Clock },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all border whitespace-nowrap ${
                isActive
                  ? "bg-blue-900 text-white border-blue-900 shadow-sm"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-amber-400" : "text-slate-400"}`} />
              <span>{tab.label}</span>
              {tab.id === "grades" && unsavedGradesCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                  {unsavedGradesCount} unsaved
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: WORKLOAD OVERVIEW & MY TEACHING SCHEDULES */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Workload Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">My Teaching Classes</span>
                <BookOpen className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl font-black text-slate-900">
                {myAssignedSchedules.length}
              </div>
              <p className="text-[11px] text-slate-500">
                Assigned class sections in active block
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Enrolled Candidates</span>
                <Users className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-2xl font-black text-slate-900">
                {totalMyStudents.length}
              </div>
              <p className="text-[11px] text-slate-500">
                Total working professionals across your sections
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Pending Admissions (Key 2)</span>
                <KeyRound className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-amber-700">
                {totalPendingMyAdmissions}
              </div>
              <p className="text-[11px] text-slate-500">
                Candidates awaiting your 1-click admission
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Grades Submitted</span>
                <Award className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-700">
                {totalMyGraded} / {totalMyStudents.length}
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1 overflow-hidden">
                <div
                  className="bg-emerald-600 h-1.5 rounded-full transition-all"
                  style={{
                    width: `${
                      totalMyStudents.length > 0
                        ? Math.round((totalMyGraded / totalMyStudents.length) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Active Grading Period Alert */}
          <div
            className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              deadlineStatus.allowed
                ? "bg-emerald-50/80 border-emerald-200 text-emerald-950"
                : "bg-rose-50 border-rose-200 text-rose-950"
            }`}
          >
            <div className="flex items-center gap-3">
              <Clock className={`w-5 h-5 ${deadlineStatus.allowed ? "text-emerald-600" : "text-rose-600"}`} />
              <div>
                <h4 className="font-bold text-sm">
                  {deadlineStatus.allowed ? "Modular Grading Window is Active" : "Grading Window Locked"}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  {deadlineStatus.message}
                </p>
              </div>
            </div>
            {deadlineStatus.allowed && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 self-start sm:self-auto">
                {deadlineStatus.daysRemaining} Days Left
              </span>
            )}
          </div>

          {/* Section: My Teaching Schedules */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-900" />
                  <span>My Assigned Class Schedules</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Classes currently under your faculty instructional supervision for this term.
                </p>
              </div>

              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-200">
                {myAssignedSchedules.length} Assigned Class{myAssignedSchedules.length === 1 ? "" : "es"}
              </span>
            </div>

            {myAssignedSchedules.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <Clock className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="font-bold text-slate-700 text-sm">No Class Schedules Claimed Yet</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  You do not have any teaching sections assigned. Browse the available modular schedule slots to claim your classes.
                </p>
                <button
                  onClick={() => setActiveTab("schedules")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Browse Available Schedules</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5">
                {myAssignedSchedules.map((s) => {
                  const enrolledCount = studentSchedules.filter((ss) => ss.scheduleId === s.id).length;
                  const admittedCount = studentSchedules.filter((ss) => ss.scheduleId === s.id && ss.teacherAdmitted).length;
                  const gradedCount = studentSchedules.filter((ss) => ss.scheduleId === s.id && !!ss.grade).length;

                  return (
                    <div
                      key={s.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3 hover:border-blue-300 transition-all shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-blue-900 text-base">
                              {s.course?.code}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                              {s.section || "Section A"}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800 line-clamp-1 mt-0.5">
                            {s.course?.title}
                          </h4>
                        </div>

                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                          {enrolledCount} / {s.maxCapacity} Students
                        </span>
                      </div>

                      <div className="rounded-lg bg-white p-3 border border-slate-200 text-xs space-y-1.5">
                        <div className="flex items-center gap-2 text-slate-700">
                          <Calendar className="w-3.5 h-3.5 text-blue-600" />
                          <span className="font-bold">{s.dayOfWeek}</span>
                          <span>• {s.startTime} – {s.endTime}</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-600 text-[11px]">
                          <span className="flex items-center gap-1.5">
                            <Building className="w-3 h-3 text-slate-400" />
                            <span>{s.room}</span>
                          </span>
                          <span className="font-semibold text-purple-700">
                            Admissions: {admittedCount}/{enrolledCount} Admitted
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 text-slate-500">
                          <span>Grades Submitted:</span>
                          <span className="font-bold text-emerald-700">
                            {gradedCount} / {enrolledCount} ({enrolledCount > 0 ? Math.round((gradedCount / enrolledCount) * 100) : 0}%)
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          onClick={() => {
                            setSelectedScheduleId(s.id);
                            setActiveTab("rosters");
                          }}
                          className="flex-1 py-1.5 px-3 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Class Roster</span>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedScheduleId(s.id);
                            setActiveTab("grades");
                          }}
                          className="flex-1 py-1.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>Enter Grades</span>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedScheduleId(s.id);
                            setPrintModalFormType("ROSTER");
                            setShowPrintModal(true);
                          }}
                          className="py-1.5 px-2.5 rounded-lg border border-slate-300 hover:bg-white text-slate-700 text-xs font-semibold shadow-xs flex items-center gap-1"
                          title="Print Official Class Roster (Form 101-R)"
                        >
                          <FileText className="w-3.5 h-3.5 text-blue-700" />
                          <span className="hidden sm:inline">Roster</span>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedScheduleId(s.id);
                            setPrintModalFormType("GRADES");
                            setShowPrintModal(true);
                          }}
                          className="py-1.5 px-2.5 rounded-lg border border-purple-300 bg-purple-50/50 hover:bg-purple-100 text-purple-900 text-xs font-semibold shadow-xs flex items-center gap-1"
                          title="Print Official Report of Grades (Form 102-G)"
                        >
                          <Award className="w-3.5 h-3.5 text-purple-700" />
                          <span className="hidden sm:inline">Grades</span>
                        </button>
                        <button
                          onClick={() => handleReleaseSchedule(s.id)}
                          className="py-1.5 px-2 rounded-lg text-slate-400 hover:text-rose-600 text-xs"
                          title="Release schedule back to open bidding"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CLASS ROSTERS */}
      {activeTab === "rosters" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden" id="rosters">
          {/* Section Header & Class Selector */}
          <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Select Teaching Class Schedule
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedScheduleId}
                  onChange={(e) => setSelectedScheduleId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 font-bold text-sm text-slate-900 bg-white min-w-72 focus:ring-2 focus:ring-blue-500"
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

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Batch Admit All Pending */}
              <button
                onClick={handleAdmitAllPending}
                disabled={admittingBatch || roster.filter((s) => !s.teacherAdmitted).length === 0}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold shadow-xs transition-all ${
                  roster.filter((s) => !s.teacherAdmitted).length > 0
                    ? "bg-purple-700 hover:bg-purple-800 text-white"
                    : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  {admittingBatch
                    ? "Admitting..."
                    : `Admit All Pending (${roster.filter((s) => !s.teacherAdmitted).length})`}
                </span>
              </button>

              {/* Print Official Class Roster Button */}
              <button
                onClick={() => {
                  setPrintModalFormType("ROSTER");
                  setShowPrintModal(true);
                }}
                disabled={!activeSchedule}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition-all"
              >
                <Printer className="w-3.5 h-3.5 text-amber-400" />
                <span>Print Official Class Roster</span>
              </button>

              {/* Switch to Grade Matrix */}
              <button
                onClick={() => setActiveTab("grades")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-all"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Grade Matrix</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="p-4 border-b border-slate-200 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search candidate name or email..."
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" />
                <span>Admission:</span>
              </span>
              <select
                value={admissionFilter}
                onChange={(e) => setAdmissionFilter(e.target.value as any)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium"
              >
                <option value="ALL">All Candidates ({roster.length})</option>
                <option value="CONFIRMED">Confirmed (2/2 Keys)</option>
                <option value="PENDING_TEACHER">Awaiting Faculty Key</option>
                <option value="PENDING_DIRECTOR">Awaiting Director Key</option>
              </select>
            </div>
          </div>

          {/* Roster Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Student Candidate</th>
                  <th className="px-4 py-3">Director Key</th>
                  <th className="px-4 py-3">Faculty Key (Key 2)</th>
                  <th className="px-4 py-3">Two-Key Admission Status</th>
                  <th className="px-4 py-3">Current Grade</th>
                  <th className="px-4 py-3 text-right">Roster Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRoster.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-400 italic">
                      No candidates found matching the selected filters for this class schedule.
                    </td>
                  </tr>
                ) : (
                  filteredRoster.map((ss) => {
                    const student = students.find((st) => st.id === ss.studentId);
                    const isBothKeys = ss.directorApproved && ss.teacherAdmitted;

                    return (
                      <tr key={ss.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">
                            {student?.name || "Juan Dela Cruz"}
                          </div>
                          <div className="text-xs text-slate-500">
                            {student?.email}
                          </div>
                          {student?.studentIdNumber && (
                            <div className="text-[11px] font-mono text-blue-900 font-bold">
                              ID: {student.studentIdNumber}
                            </div>
                          )}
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
                          {ss.teacherAdmitted ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                              <CheckCircle2 className="w-3 h-3 text-purple-700" />
                              Admitted
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                              <Clock className="w-3 h-3 text-amber-600" />
                              Awaiting Key 2
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          {isBothKeys ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              CONFIRMED ENROLLEE
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-200">
                              PENDING ({ss.teacherAdmitted ? 1 : 0}/2 Keys)
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3 font-mono font-bold">
                          {ss.grade ? (
                            <span
                              className={`px-2 py-0.5 rounded text-xs ${
                                ss.passed
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                  : "bg-rose-100 text-rose-800 border border-rose-200"
                              }`}
                            >
                              {ss.grade} {ss.passed ? "(Passed)" : "(Failed)"}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 italic">Ungraded</span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-right">
                          {ss.teacherAdmitted ? (
                            <button
                              onClick={() => handleAdmitStudent(ss.id, false)}
                              className="px-2.5 py-1 text-xs text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            >
                              Revoke Key
                            </button>
                          ) : (
                            <button
                              onClick={() => handleAdmitStudent(ss.id, true)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-xs transition-all"
                            >
                              <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                              <span>1-Click Admit</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: GRADE ENTRY MATRIX */}
      {activeTab === "grades" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden" id="grades">
          {/* Header & Class Selector */}
          <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Class Grade Entry Matrix
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedScheduleId}
                  onChange={(e) => setSelectedScheduleId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 font-bold text-sm text-slate-900 bg-white min-w-72 focus:ring-2 focus:ring-blue-500"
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

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Batch Save All Grades */}
              <button
                onClick={handleSaveAllGrades}
                disabled={!deadlineStatus.allowed || savingBatchGrades || unsavedGradesCount === 0}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-all ${
                  unsavedGradesCount > 0 && deadlineStatus.allowed
                    ? "bg-emerald-700 hover:bg-emerald-800 text-white"
                    : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                }`}
              >
                <Save className="w-4 h-4 text-amber-300" />
                <span>
                  {savingBatchGrades
                    ? "Saving All..."
                    : `Save All Grades (${unsavedGradesCount} Unsaved)`}
                </span>
              </button>

              {/* Print Official Class Grade Sheet */}
              <button
                onClick={() => {
                  setPrintModalFormType("GRADES");
                  setShowPrintModal(true);
                }}
                disabled={!activeSchedule}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-900 hover:bg-purple-800 text-white text-xs font-bold shadow-xs transition-all"
              >
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>Print Official Grade Sheet</span>
              </button>
            </div>
          </div>

          {/* Class Grade Statistics Analytics Bar */}
          <div className="p-4 bg-slate-100/70 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-0.5">
              <span className="text-slate-500 block font-semibold text-[11px]">Class Average GPA</span>
              <span className="font-mono font-black text-sm text-blue-900">{gradeStats.avgGpa}</span>
            </div>

            <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-0.5">
              <span className="text-slate-500 block font-semibold text-[11px]">Passing Rate</span>
              <span className="font-mono font-black text-sm text-emerald-700">{gradeStats.passingRate}%</span>
            </div>

            <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-0.5">
              <span className="text-slate-500 block font-semibold text-[11px]">Graded vs Ungraded</span>
              <span className="font-mono font-black text-sm text-slate-800">
                {gradeStats.gradedCount} / {gradeStats.total} ({gradeStats.ungradedCount} Pending)
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-0.5">
              <span className="text-slate-500 block font-semibold text-[11px]">Passed / Failed Ratio</span>
              <span className="font-mono font-black text-sm text-purple-800">
                {gradeStats.passedCount} Passed • {gradeStats.failedCount} Failed
              </span>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="p-4 border-b border-slate-200 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search candidate name or email..."
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter Grades:</span>
              </span>
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value as any)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium"
              >
                <option value="ALL">All Candidates ({roster.length})</option>
                <option value="UNGRADED">Ungraded Only</option>
                <option value="GRADED">Graded Only</option>
                <option value="PASSED">Passed (≤ 3.00)</option>
                <option value="FAILED">Failed (&gt; 3.00)</option>
              </select>
            </div>
          </div>

          {/* Grade Entry Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Student Candidate</th>
                  <th className="px-4 py-3">Admission Status</th>
                  <th className="px-4 py-3">Select Grade (1.00 - 5.00)</th>
                  <th className="px-4 py-3">Equivalent Status</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Row Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGradeRoster.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-400 italic">
                      No student records found matching the current grade filter.
                    </td>
                  </tr>
                ) : (
                  filteredGradeRoster.map((ss) => {
                    const student = students.find((st) => st.id === ss.studentId);
                    const currentGradeInput = gradeInputs[ss.id] ?? ss.grade ?? "";
                    const isDirty = currentGradeInput !== (savedGrades[ss.id] ?? "");
                    const isSubmitting = submittingGradeId === ss.id;

                    const numGrade = parseFloat(currentGradeInput);
                    const isPassed = !isNaN(numGrade) && numGrade <= 3.0;
                    const isFailed = !isNaN(numGrade) && numGrade > 3.0;
                    const isInc = currentGradeInput === "INC";
                    const isDrp = currentGradeInput === "DRP";

                    return (
                      <tr key={ss.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">
                            {student?.name || "Juan Dela Cruz"}
                          </div>
                          <div className="text-xs text-slate-500">
                            {student?.email}
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          {ss.directorApproved && ss.teacherAdmitted ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              Confirmed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              Pending 2-Key
                            </span>
                          )}
                        </td>

                        {/* Grade Input / Dropdown */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <select
                              disabled={!deadlineStatus.allowed}
                              value={currentGradeInput}
                              onChange={(e) =>
                                setGradeInputs({
                                  ...gradeInputs,
                                  [ss.id]: e.target.value,
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-xs font-bold focus:ring-2 focus:ring-blue-500 bg-white"
                            >
                              <option value="">Select Grade...</option>
                              {PHILIPPINE_GRADES.map((g) => (
                                <option key={g.value} value={g.value}>
                                  {g.label}
                                </option>
                              ))}
                            </select>

                            {/* Or direct input */}
                            <input
                              type="text"
                              placeholder="Grade"
                              disabled={!deadlineStatus.allowed}
                              value={currentGradeInput}
                              onChange={(e) =>
                                setGradeInputs({
                                  ...gradeInputs,
                                  [ss.id]: e.target.value,
                                })
                              }
                              className="w-16 px-2 py-1 rounded-lg border border-slate-300 font-mono text-xs font-bold focus:ring-2 focus:ring-blue-500 bg-white text-center"
                            />
                          </div>
                        </td>

                        {/* Equivalent Status Badge */}
                        <td className="px-4 py-3">
                          {currentGradeInput ? (
                            isPassed ? (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                PASSED (≤ 3.00)
                              </span>
                            ) : isFailed ? (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                FAILED (&gt; 3.00)
                              </span>
                            ) : isInc ? (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                INCOMPLETE
                              </span>
                            ) : isDrp ? (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                                DROPPED
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-600">
                                {currentGradeInput}
                              </span>
                            )
                          ) : (
                            <span className="text-xs text-slate-400 italic">Ungraded</span>
                          )}
                        </td>

                        {/* Dirty / Saved Status */}
                        <td className="px-4 py-3">
                          {isDirty ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600">
                              <AlertCircle className="w-3 h-3" />
                              Unsaved
                            </span>
                          ) : currentGradeInput ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Saved
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </td>

                        {/* Row Action */}
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleSaveGrade(ss.id)}
                            disabled={
                              !deadlineStatus.allowed ||
                              isSubmitting ||
                              !currentGradeInput ||
                              !isDirty
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs ${
                              isDirty && deadlineStatus.allowed
                                ? "bg-blue-900 hover:bg-blue-800 text-white"
                                : "bg-slate-100 text-slate-400 cursor-not-allowed"
                            }`}
                          >
                            {isSubmitting ? "Saving..." : "Save"}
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
      )}

      {/* TAB 4: SCHEDULES & OPEN BIDDING */}
      {activeTab === "schedules" && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4" id="schedules">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-500" />
                <span>Teaching Schedules &amp; Open Modular Bidding</span>
              </h3>
              <p className="text-xs text-slate-500">
                Browse available modular class schedules and claim teaching assignments for Block 2.
              </p>
            </div>

            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
              {openBiddingSchedules.length} Slots Open for Bidding
            </span>
          </div>

          {openBiddingSchedules.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="font-bold text-slate-800 text-sm">
                All Class Schedules Are Currently Assigned
              </p>
              <p className="text-xs text-slate-400">
                There are no open schedule slots available for faculty bidding at this time.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
              {openBiddingSchedules.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 hover:border-blue-400 transition-all shadow-xs"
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
                    className="w-full py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Claim Teaching Schedule</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Official Class Roster & Grade Sheet Printable Form Modal */}
      <PrintableSectionModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        schedule={activeSchedule || null}
        enrolledStudents={roster}
        initialFormType={printModalFormType}
      />
    </div>
  );
}
