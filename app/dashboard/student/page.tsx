"use client";

import React, { useState, useEffect } from "react";
import {
  User,
  Course,
  Schedule,
  ApplicationRequirement,
  SubjectAssessment,
  StudentSchedule,
} from "@/lib/types";
import {
  ETEEAP_10_REQUIREMENTS,
  detectScheduleConflict,
  checkPrerequisites,
  evaluateAdmissionStatus,
} from "@/lib/business-logic";
import {
  FileText,
  Layers,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Upload,
  Sparkles,
  Building,
  GraduationCap,
  BadgeCheck,
  AlertCircle,
  XCircle,
} from "lucide-react";

export default function StudentDashboardPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [requirements, setRequirements] = useState<ApplicationRequirement[]>([]);
  const [assessments, setAssessments] = useState<SubjectAssessment[]>([]);
  const [studentSchedules, setStudentSchedules] = useState<
    (StudentSchedule & { schedule?: Schedule })[]
  >([]);
  const [loading, setLoading] = useState(true);

  // Upload simulation modal
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null);
  const [uploadFileName, setUploadFileName] = useState("");
  const [uploadSubmitting, setUploadSubmitting] = useState(false);

  // Registering schedule state
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [confirmingSchedule, setConfirmingSchedule] = useState<Schedule | null>(null);

  const fetchData = async () => {
    try {
      const uRes = await fetch("/api/auth/session");
      const uData = await uRes.json();
      const student = uData.user;
      if (student) setCurrentUser(student);

      const studentId = student?.id;
      const [cRes, sRes, rRes, aRes, ssRes] = await Promise.all([
        fetch("/api/courses?programId=" + (student?.programId || "prog_hrm")),
        fetch("/api/schedules"),
        fetch(studentId ? `/api/requirements?studentId=${studentId}` : "/api/requirements"),
        fetch(studentId ? `/api/assessments?studentId=${studentId}` : "/api/assessments"),
        fetch(studentId ? `/api/enrollments?studentId=${studentId}` : "/api/enrollments"),
      ]);

      const [cData, sData, rData, aData, ssData] = await Promise.all([
        cRes.json(),
        sRes.json(),
        rRes.json(),
        aRes.json(),
        ssRes.json(),
      ]);

      if (cData.courses) setCourses(cData.courses);
      if (sData.schedules) setSchedules(sData.schedules);
      if (rData.requirements) setRequirements(rData.requirements);
      if (aData.assessments) setAssessments(aData.assessments);
      if (ssData.enrollments) setStudentSchedules(ssData.enrollments);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle Document Upload
  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !uploadingDocType) return;
    setUploadSubmitting(true);
    try {
      const res = await fetch("/api/requirements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: currentUser.id,
          documentType: uploadingDocType,
          documentName: uploadFileName || `${uploadingDocType}_Submission.pdf`,
          fileUrl: `/uploads/${uploadingDocType.toLowerCase()}.pdf`,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setRequirements((prev) => {
          const filtered = prev.filter((r) => r.documentType !== uploadingDocType);
          return [...filtered, data.requirement];
        });
        setUploadingDocType(null);
        setUploadFileName("");
        setFeedback({ type: "success", msg: data.message });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setUploadSubmitting(false);
    }
  };

  // Handle Register Course Schedule (Triggers Conflict Detector & Prerequisite Guard)
  const handleRegisterSchedule = async (scheduleId: string) => {
    if (!currentUser) return;
    setRegisteringId(scheduleId);
    setFeedback(null);
    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: currentUser.id,
          scheduleId,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        // re-fetch enrollments
        const ssRes = await fetch(`/api/enrollments?studentId=${currentUser.id}`);
        const ssData = await ssRes.json();
        if (ssData.enrollments) setStudentSchedules(ssData.enrollments);
        setFeedback({ type: "success", msg: data.message });
      } else {
        setFeedback({
          type: "error",
          msg: data.error || "Registration could not be completed. Please verify schedule and prerequisites.",
        });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setRegisteringId(null);
    }
  };

  // Handle Drop Schedule
  const handleDropSchedule = async (scheduleId: string) => {
    if (!currentUser) return;
    if (!confirm("Are you sure you want to drop this registered schedule?")) return;
    try {
      const res = await fetch(
        `/api/enrollments?studentId=${currentUser.id}&scheduleId=${scheduleId}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setStudentSchedules(
          studentSchedules.filter((ss) => ss.scheduleId !== scheduleId)
        );
        setFeedback({ type: "success", msg: "Course schedule dropped." });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Active enrolled schedules for conflict checking
  const activeEnrolledSchedules = studentSchedules
    .map((ss) => ss.schedule)
    .filter((s): s is Schedule => !!s);

  // Filter requirements strictly for current student
  const studentRequirements = requirements.filter(
    (r) => !currentUser || r.studentId === currentUser.id
  );

  // Stats calculation - capped strictly at 10 max
  const approvedDocs = Math.min(
    studentRequirements.filter((r) => r.status === "APPROVED").length,
    10
  );
  const creditedAssessments = assessments.filter(
    (a) => a.status === "CREDITED" && (!currentUser || a.studentId === currentUser.id)
  );
  const creditedUnits = creditedAssessments.length * 3; // 3 units per course

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl psu-gradient p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold mb-2">
              <img src="/palsu-logo.png" alt="PalSU" className="w-4 h-4 object-contain" />
              <span>ETEEAP Working Professional Degree Portal</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {currentUser?.name || "Juan Dela Cruz"}
            </h1>
            <p className="text-blue-100/80 text-sm mt-1 max-w-2xl">
              {currentUser?.enrollmentStatus === "APPLICANT"
                ? "Candidate Application Record • 10-Point CHED Document Checklist"
                : "BSBA major in Human Resource Management (120 Units) • Accelerated Modular Program"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-black shadow-md ${
                currentUser?.enrollmentStatus === "ENROLLED"
                  ? "bg-emerald-500 text-slate-950"
                  : currentUser?.enrollmentStatus === "APPLICANT"
                  ? "bg-amber-400 text-slate-950"
                  : "bg-blue-400 text-slate-950"
              }`}
            >
              {currentUser?.enrollmentStatus === "ENROLLED"
                ? "OFFICIALLY ENROLLED"
                : currentUser?.enrollmentStatus === "APPLICANT"
                ? "CANDIDATE APPLICANT"
                : currentUser?.enrollmentStatus || "ETEEAP CANDIDATE"}
            </span>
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

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Document Checklist
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {approvedDocs} <span className="text-sm font-medium text-slate-400">/ 10</span>
          </div>
          <div className="text-xs text-emerald-600 font-semibold mt-1">
            CHED Requirements Cleared
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Accredited Credits
          </div>
          <div className="text-2xl font-black text-blue-900 mt-1">
            {creditedUnits} <span className="text-sm font-medium text-slate-400">Units</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Credited via Prior Work Portfolio
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Enrolled Subjects
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {studentSchedules.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Active in Block 2</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Two-Key Admission
          </div>
          <div className="text-sm font-bold text-slate-900 mt-1 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Active Admissions</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">Director + Faculty Keys</div>
        </div>
      </div>

      {/* SECTION 2: Curriculum Roadmap (Credited vs To-Take) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4" id="roadmap">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-900" />
              <span>BSBA-HRM Curriculum Roadmap: Credited vs. To-Take Modules</span>
            </h3>
            <p className="text-xs text-slate-500">
              Visual roadmap distinguishing accredited prior work competencies from modular subjects required for attendance.
            </p>
          </div>
          <span className="text-xs font-bold text-blue-900 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            {creditedAssessments.length} Credited •{" "}
            {courses.length - creditedAssessments.length} To Take
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {courses.map((c) => {
            const asm = assessments.find((a) => a.courseId === c.id);
            const isCredited = asm?.status === "CREDITED";
            const enrollment = studentSchedules.find((ss) => ss.schedule?.courseId === c.id);
            const isPassed = enrollment?.passed;
            const isEnrolled = !!enrollment;

            return (
              <div
                key={c.id}
                className={`rounded-xl border p-3.5 space-y-2 transition-all ${
                  isCredited
                    ? "bg-emerald-50/70 border-emerald-300"
                    : isPassed
                    ? "bg-blue-50/70 border-blue-300"
                    : isEnrolled
                    ? "bg-amber-50/70 border-amber-300"
                    : "bg-slate-50/80 border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="font-black text-sm text-slate-900">{c.code}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-white/80 border border-slate-200 text-slate-700">
                    {c.units} Units
                  </span>
                </div>

                <p className="text-xs font-semibold text-slate-800 line-clamp-1">{c.title}</p>

                <div>
                  {isCredited ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                      <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                      CREDITED ({asm?.grade || "1.25"})
                    </span>
                  ) : isPassed ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                      PASSED (Grade: {enrollment.grade})
                    </span>
                  ) : isEnrolled ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      ENROLLED (In Progress)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-200 text-slate-700">
                      TO TAKE (Module)
                    </span>
                  )}
                </div>

                {asm?.basisExperience && isCredited && (
                  <p className="text-[10px] text-emerald-900 line-clamp-2 italic pt-1 border-t border-emerald-200">
                    "{asm.basisExperience}"
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: Interactive Schedule Selector with Live Conflict & Prereq Detection */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4" id="selector">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-500" />
              <span>Interactive Schedule Selector (Block 2 Class Schedules)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Select class schedules for your accredited degree track. Schedule conflicts and prerequisite requirements are automatically checked.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            Block Cap: 5 Subjects Max
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {schedules.map((sched) => {
            const course = courses.find((c) => c.id === sched.courseId);
            const isAlreadyEnrolled = studentSchedules.some(
              (ss) => ss.scheduleId === sched.id
            );

            // Run Live Conflict Check
            const conflict = detectScheduleConflict(
              sched,
              activeEnrolledSchedules
            );

            // Run Live Prerequisite Check
            const prereqResult = course
              ? checkPrerequisites(
                  course,
                  courses,
                  assessments,
                  studentSchedules
                )
              : { isSatisfied: true };

            const isDisabled =
              isAlreadyEnrolled ||
              conflict.hasConflict ||
              !prereqResult.isSatisfied;

            return (
              <div
                key={sched.id}
                className={`rounded-xl border p-4 space-y-3 transition-all ${
                  isAlreadyEnrolled
                    ? "bg-blue-50/50 border-blue-300"
                    : conflict.hasConflict
                    ? "bg-rose-50/40 border-rose-300"
                    : !prereqResult.isSatisfied
                    ? "bg-amber-50/40 border-amber-300"
                    : "bg-white border-slate-200 hover:border-blue-400"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className="font-black text-blue-900 text-base">
                      {sched.course?.code}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {sched.course?.units || 3} Units
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 line-clamp-1 mt-0.5">
                    {sched.course?.title}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-2.5 text-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span className="font-bold">{sched.dayOfWeek}</span>
                    <span>• {sched.startTime} – {sched.endTime}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    <span>{sched.room || "AVR Room"}</span>
                  </div>
                </div>

                {/* Validation Banners */}
                {conflict.hasConflict && (
                  <div className="p-2 rounded-lg bg-rose-100 border border-rose-200 text-rose-900 text-[11px] font-semibold flex items-start gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>Time Collision: Conflicts with {conflict.conflictingSchedule?.course?.code} on {sched.dayOfWeek}!</span>
                  </div>
                )}

                {!prereqResult.isSatisfied && (
                  <div className="p-2 rounded-lg bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-semibold flex items-start gap-1.5">
                    <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>Prerequisite Locked: Requires {prereqResult.prerequisiteCourse?.code} to be CREDITED or passed first.</span>
                  </div>
                )}

                {/* Action Button */}
                <div>
                  {isAlreadyEnrolled ? (
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-900">
                        Registered in Schedule
                      </span>
                      <button
                        onClick={() => handleDropSchedule(sched.id)}
                        className="text-xs text-rose-600 hover:underline font-semibold"
                      >
                        Drop
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmingSchedule(sched)}
                      disabled={isDisabled || registeringId === sched.id}
                      className={`w-full py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${
                        isDisabled
                          ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                          : "bg-blue-900 hover:bg-blue-800 text-white hover:scale-105"
                      }`}
                    >
                      {registeringId === sched.id
                        ? "Validating..."
                        : conflict.hasConflict
                        ? "Cannot Select (Time Collision)"
                        : !prereqResult.isSatisfied
                        ? "Cannot Select (Prereq Missing)"
                        : "Choose Schedule Slot"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 4: My Registered Classes & Two-Key Admission Tracker */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4" id="my-classes">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>My Enrolled Classes & Two-Key Admission Tracker</span>
            </h3>
            <p className="text-xs text-slate-500">
              Both the <strong>ETEEAP Director</strong> and <strong>Assigned Faculty</strong> must approve your slot for confirmed admission.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600">
            {studentSchedules.length} Classes Registered
          </span>
        </div>

        {studentSchedules.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-4 text-center">
            You have not registered for any schedule slots yet. Browse the schedule selector above.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {studentSchedules.map((ss) => {
              const admission = evaluateAdmissionStatus(
                ss.directorApproved,
                ss.teacherAdmitted
              );

              return (
                <div key={ss.id} className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-blue-900">
                        {ss.schedule?.course?.code}
                      </span>
                      <span className="text-xs font-medium text-slate-700">
                        — {ss.schedule?.course?.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {ss.schedule?.dayOfWeek} • {ss.schedule?.startTime} – {ss.schedule?.endTime} • Room: {ss.schedule?.room}
                    </p>
                    {ss.grade && (
                      <p className="text-xs font-bold text-blue-900 mt-1">
                        Final Modular Grade: {ss.grade} ({ss.passed ? "PASSED" : "FAILED"})
                      </p>
                    )}
                  </div>

                  {/* Two-Key Indicators */}
                  <div className="flex items-center gap-4">
                    {/* Key 1: Director */}
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">
                        Director Key
                      </span>
                      {ss.directorApproved ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Approved
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          Pending
                        </span>
                      )}
                    </div>

                    {/* Key 2: Faculty */}
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">
                        Faculty Key
                      </span>
                      {ss.teacherAdmitted ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-purple-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
                          Admitted
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          Pending
                        </span>
                      )}
                    </div>

                    {/* Admission Badge */}
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black border ${admission.badgeClass}`}
                    >
                      {admission.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 1: 10 ETEEAP Document Upload Hub */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4" id="requirements">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-700" />
              <span>10-Point CHED ETEEAP Document Upload Hub</span>
            </h3>
            <p className="text-xs text-slate-500">
              Submit all required documents for Office Staff verification and COR encoding.
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {approvedDocs} / 10 Approved
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ETEEAP_10_REQUIREMENTS.map((item) => {
            const req = studentRequirements.find((r) => r.documentType === item.type);
            const isApproved = req?.status === "APPROVED";
            const isRejected = req?.status === "REJECTED";
            const isPending = req && req.status === "PENDING";

            return (
              <div
                key={item.type}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-slate-900">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                    {item.description}
                  </p>
                  {req?.remarks && (
                    <p className="text-[11px] text-slate-600 mt-1 italic">
                      Staff Note: "{req.remarks}"
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isApproved ? (
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                      Approved
                    </span>
                  ) : isRejected ? (
                    <button
                      onClick={() => setUploadingDocType(item.type)}
                      className="px-2 py-1 rounded text-[11px] font-bold bg-rose-100 text-rose-800 hover:bg-rose-200 border border-rose-300"
                    >
                      Re-Upload
                    </button>
                  ) : isPending ? (
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                      In Review
                    </span>
                  ) : (
                    <button
                      onClick={() => setUploadingDocType(item.type)}
                      className="px-2.5 py-1 rounded text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white shadow-sm flex items-center gap-1"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upload Document Modal */}
      {uploadingDocType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900">
                Upload {uploadingDocType.replace("_", " ")}
              </h3>
              <button
                onClick={() => setUploadingDocType(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUploadDocument} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Document Filename
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Juan_Dela_Cruz_Document.pdf"
                  value={uploadFileName}
                  onChange={(e) => setUploadFileName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center text-xs text-slate-500 hover:border-blue-500 transition-colors">
                <Upload className="w-8 h-8 text-blue-900 mx-auto mb-2" />
                <p className="font-semibold text-slate-700">Click or drag PDF document to upload</p>
                <p className="text-[11px] text-slate-400 mt-1">Accepts PDF, PNG, JPEG up to 25MB</p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setUploadingDocType(null)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadSubmitting}
                  className="px-4 py-2 text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white rounded-lg"
                >
                  {uploadSubmitting ? "Uploading..." : "Submit for Verification"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Selection Confirmation Prompt Modal */}
      {confirmingSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-blue-950 to-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white leading-tight">
                    Confirm Class Schedule
                  </h3>
                  <p className="text-xs text-blue-200/80">
                    Please review your schedule details before confirming
                  </p>
                </div>
              </div>
              <button
                onClick={() => setConfirmingSchedule(null)}
                className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Schedule Info Body */}
            <div className="p-5 space-y-4">
              {/* Course Identity */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-black text-blue-950 bg-blue-100/80 px-2.5 py-0.5 rounded border border-blue-200">
                    {confirmingSchedule.course?.code ||
                      courses.find((c) => c.id === confirmingSchedule.courseId)?.code}
                  </span>
                  <span className="text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                    {confirmingSchedule.section || "Section A"}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 pt-1">
                  {confirmingSchedule.course?.title ||
                    courses.find((c) => c.id === confirmingSchedule.courseId)?.title}
                </h4>
                <p className="text-xs text-slate-600 font-medium">
                  {confirmingSchedule.course?.units ||
                    courses.find((c) => c.id === confirmingSchedule.courseId)?.units ||
                    3}.0 Academic Credit Units
                </p>
              </div>

              {/* Schedule Matrix */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                  <span className="text-slate-500 font-medium block flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Day &amp; Timeslot:</span>
                  </span>
                  <span className="font-bold text-slate-900 block">
                    {confirmingSchedule.dayOfWeek}
                  </span>
                  <span className="text-slate-600 block">
                    {confirmingSchedule.startTime} – {confirmingSchedule.endTime}
                  </span>
                </div>

                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                  <span className="text-slate-500 font-medium block flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-purple-600" />
                    <span>Classroom / Room:</span>
                  </span>
                  <span className="font-bold text-slate-900 block">
                    {confirmingSchedule.room || "AVR Center / Online LMS"}
                  </span>
                  <span className="text-slate-600 block">
                    ETEEAP Modular Room
                  </span>
                </div>

                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                  <span className="text-slate-500 font-medium block flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Faculty In-Charge:</span>
                  </span>
                  <span className="font-bold text-slate-900 block truncate">
                    {confirmingSchedule.teacher?.name || "Prof. Roberto Cruz, MBA"}
                  </span>
                  <span className="text-slate-600 block">
                    Assigned Professor
                  </span>
                </div>

                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                  <span className="text-slate-500 font-medium block flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Academic Block:</span>
                  </span>
                  <span className="font-bold text-slate-900 block">
                    AY 2025-2026 • Block {confirmingSchedule.block?.blockNumber || 2}
                  </span>
                  <span className="text-slate-600 block">
                    Capacity: {confirmingSchedule.maxCapacity} Seats
                  </span>
                </div>
              </div>

              {/* Two-Key Notice */}
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Two-Key Admission Requirement:</span>
                  <span className="text-[11px] text-amber-800 leading-relaxed block mt-0.5">
                    Registering this schedule will reserve your slot and queue it for official validation. Both the ETEEAP Director (Key 1) and Teaching Faculty (Key 2) must endorse your registration to confirm your class admission.
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmingSchedule(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = confirmingSchedule.id;
                  setConfirmingSchedule(null);
                  await handleRegisterSchedule(id);
                }}
                disabled={registeringId === confirmingSchedule.id}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
              >
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>Confirm &amp; Register Schedule</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
