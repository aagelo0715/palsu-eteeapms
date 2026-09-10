"use client";

import React, { useState, useEffect } from "react";
import {
  Program,
  Course,
  AcademicYear,
  SubjectBlock,
  Schedule,
  User,
  SubjectAssessment,
  StudentSchedule,
  GraduationAuditResult,
} from "@/lib/types";
import {
  GraduationCap,
  Calendar,
  Clock,
  Award,
  KeyRound,
  ClipboardList,
  Plus,
  CheckCircle2,
  AlertCircle,
  Users,
  ChevronRight,
  BookOpen,
  ArrowRight,
  BadgeCheck,
  Building,
  Printer,
  FolderPlus,
  Layers,
  UserPlus,
  FileText,
  Briefcase,
} from "lucide-react";
import PrintableSectionModal from "@/components/PrintableSectionModal";

export default function DirectorDashboardPage() {
  const [activeTab, setActiveTab] = useState<
    "curriculum" | "blocks" | "schedules" | "assessments" | "approvals" | "audit"
  >("curriculum");

  // Data states
  const [programs, setPrograms] = useState<Program[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [blocks, setBlocks] = useState<SubjectBlock[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [assessments, setAssessments] = useState<SubjectAssessment[]>([]);
  const [studentSchedules, setStudentSchedules] = useState<
    (StudentSchedule & { schedule?: Schedule })[]
  >([]);

  // Selected states
  const [selectedProgramId, setSelectedProgramId] = useState<string>("");
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [auditResult, setAuditResult] = useState<GraduationAuditResult | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);

  // Forms
  const [showAddApplicantModal, setShowAddApplicantModal] = useState(false);
  const [newApplicantName, setNewApplicantName] = useState("");
  const [newApplicantEmail, setNewApplicantEmail] = useState("");
  const [newApplicantProgramId, setNewApplicantProgramId] = useState("");
  const [newApplicantPhone, setNewApplicantPhone] = useState("");
  const [submittingApplicant, setSubmittingApplicant] = useState(false);

  const [showAddProgramModal, setShowAddProgramModal] = useState(false);
  const [newProgramCode, setNewProgramCode] = useState("");
  const [newProgramTitle, setNewProgramTitle] = useState("");
  const [newProgramUnits, setNewProgramUnits] = useState("120");
  const [newProgramDesc, setNewProgramDesc] = useState("");

  const [showAddBlockModal, setShowAddBlockModal] = useState(false);
  const [newBlockAYId, setNewBlockAYId] = useState("");
  const [newBlockNumber, setNewBlockNumber] = useState("3");
  const [newBlockStart, setNewBlockStart] = useState(new Date().toISOString().split("T")[0]);
  const [newBlockEnd, setNewBlockEnd] = useState(
    new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [newBlockMaxSubjects, setNewBlockMaxSubjects] = useState("5");
  const [newBlockGradingDeadline, setNewBlockGradingDeadline] = useState(
    new Date(Date.now() + 75 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );

  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [courseTargetProgramId, setCourseTargetProgramId] = useState("");
  const [newCourseCode, setNewCourseCode] = useState("");
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseUnits, setNewCourseUnits] = useState("3");
  const [newCoursePrereq, setNewCoursePrereq] = useState("");

  const [showAddScheduleModal, setShowAddScheduleModal] = useState(false);
  const [newSchedCourseId, setNewSchedCourseId] = useState("");
  const [newSchedBlockId, setNewSchedBlockId] = useState("");
  const [newSchedSection, setNewSchedSection] = useState("Section A");
  const [newSchedDay, setNewSchedDay] = useState("Saturday");
  const [newSchedStart, setNewSchedStart] = useState("13:00");
  const [newSchedEnd, setNewSchedEnd] = useState("15:00");
  const [newSchedTeacherId, setNewSchedTeacherId] = useState("");
  const [newSchedRoom, setNewSchedRoom] = useState("AVR Executive Room");

  // Printable section modal
  const [printableSchedule, setPrintableSchedule] = useState<Schedule | null>(null);
  const [printableFormType, setPrintableFormType] = useState<"ROSTER" | "GRADES">("ROSTER");

  // Assessment modal / inline form
  const [assessingCourseId, setAssessingCourseId] = useState("");
  const [assessmentStatus, setAssessmentStatus] = useState<"CREDITED" | "TO_TAKE">("CREDITED");
  const [assessmentCreditSource, setAssessmentCreditSource] = useState<"WORK_PORTFOLIO" | "PREVIOUS_TOR">("WORK_PORTFOLIO");
  const [assessmentGrade, setAssessmentGrade] = useState("1.25");
  const [assessmentBasis, setAssessmentBasis] = useState("");

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const fetchData = async () => {
    try {
      const [pRes, cRes, bRes, sRes, tRes, stRes, aRes, ssRes] = await Promise.all([
        fetch("/api/programs"),
        fetch("/api/courses"),
        fetch("/api/blocks"),
        fetch("/api/schedules"),
        fetch("/api/users?role=TEACHER"),
        fetch("/api/users?role=STUDENT"),
        fetch("/api/assessments"),
        fetch("/api/enrollments"),
      ]);

      const [pData, cData, bData, sData, tData, stData, aData, ssData] = await Promise.all([
        pRes.json(),
        cRes.json(),
        bRes.json(),
        sRes.json(),
        tRes.json(),
        stRes.json(),
        aRes.json(),
        ssRes.json(),
      ]);

      if (pData.programs) {
        setPrograms(pData.programs);
        if (pData.programs[0] && !selectedProgramId) {
          setSelectedProgramId(pData.programs[0].id);
        }
      }
      if (cData.courses) setCourses(cData.courses);
      if (bData.academicYears) setAcademicYears(bData.academicYears);
      if (bData.blocks) {
        setBlocks(bData.blocks);
        if (bData.blocks[0] && !newSchedBlockId) {
          setNewSchedBlockId(bData.blocks[0].id);
        }
      }
      if (sData.schedules) setSchedules(sData.schedules);
      if (tData.users) setTeachers(tData.users);
      if (stData.users) {
        setStudents(stData.users);
        if (stData.users[0] && !selectedStudentId) {
          setSelectedStudentId(stData.users[0].id);
        }
      }
      if (aData.assessments) setAssessments(aData.assessments);
      if (ssData.enrollments) setStudentSchedules(ssData.enrollments);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Run audit when selected student changes
  const runAudit = async (studentId: string) => {
    if (!studentId) return;
    setAuditLoading(true);
    try {
      const res = await fetch(`/api/audit?studentId=${studentId}`);
      const data = await res.json();
      if (data.audit) {
        setAuditResult(data.audit);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAuditLoading(false);
    }
  };

  useEffect(() => {
    if (selectedStudentId && activeTab === "audit") {
      runAudit(selectedStudentId);
    }
  }, [selectedStudentId, activeTab]);

  // Handle Register Student Applicant
  const handleAddApplicant = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingApplicant(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newApplicantName,
          email: newApplicantEmail,
          programId: newApplicantProgramId || selectedProgramId || (programs[0]?.id || "prog_hrm"),
          phone: newApplicantPhone || null,
          role: "STUDENT",
          enrollmentStatus: "APPLICANT",
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setStudents([data.user, ...students]);
        setSelectedStudentId(data.user.id);
        setShowAddApplicantModal(false);
        setNewApplicantName("");
        setNewApplicantEmail("");
        setNewApplicantPhone("");
        setFeedback({
          type: "success",
          msg: `New candidate applicant "${data.user.name}" registered successfully with 10 application checklist items initialized!`,
        });
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("users-updated", { detail: { user: data.user } }));
        }
      } else {
        setFeedback({
          type: "error",
          msg: data.error || "Failed to register applicant",
        });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSubmittingApplicant(false);
    }
  };

  // Handle Create Program
  const handleAddProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/programs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: newProgramCode,
          title: newProgramTitle,
          description: newProgramDesc || null,
          totalUnits: newProgramUnits,
        }),
      });
      const data = await res.json();
      if (res.ok && data.program) {
        setPrograms([...programs, data.program]);
        setSelectedProgramId(data.program.id);
        setShowAddProgramModal(false);
        setNewProgramCode("");
        setNewProgramTitle("");
        setNewProgramDesc("");
        setFeedback({ type: "success", msg: `Degree Program ${data.program.code} created successfully!` });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to add program" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // Handle Create Academic Block
  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          academicYearId: newBlockAYId || academicYears[0]?.id || "ay_2025_2026",
          blockNumber: newBlockNumber,
          startDate: newBlockStart,
          endDate: newBlockEnd,
          maxSubjects: newBlockMaxSubjects,
          gradingDeadline: newBlockGradingDeadline,
        }),
      });
      const data = await res.json();
      if (res.ok && data.block) {
        setBlocks([...blocks, data.block]);
        setShowAddBlockModal(false);
        setFeedback({ type: "success", msg: `Academic Subject Block ${data.block.blockNumber} created successfully!` });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to create block" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // Handle Create Course
  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const targetProg = courseTargetProgramId || selectedProgramId;
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programId: targetProg,
          code: newCourseCode,
          title: newCourseTitle,
          units: newCourseUnits,
          prerequisiteCourseId: newCoursePrereq || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.course) {
        setCourses([...courses, data.course]);
        setShowAddCourseModal(false);
        setNewCourseCode("");
        setNewCourseTitle("");
        setNewCoursePrereq("");
        setFeedback({ type: "success", msg: `Course ${data.course.code} added successfully!` });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to add course" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // Handle Create Schedule
  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: newSchedCourseId,
          blockId: newSchedBlockId,
          dayOfWeek: newSchedDay,
          startTime: newSchedStart,
          endTime: newSchedEnd,
          teacherId: newSchedTeacherId || null,
          room: newSchedRoom,
          section: newSchedSection || "Section A",
        }),
      });
      const data = await res.json();
      if (res.ok && data.schedule) {
        setSchedules([...schedules, data.schedule]);
        setShowAddScheduleModal(false);
        setFeedback({ type: "success", msg: `Schedule slot and ${data.schedule.section || "Section A"} opened successfully!` });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to open schedule" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // Handle Two-Key Director Approval
  const handleToggleDirectorKey = async (studentScheduleId: string, currentVal: boolean) => {
    try {
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentScheduleId,
          keyType: "DIRECTOR",
          value: !currentVal,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStudentSchedules(
          studentSchedules.map((ss) =>
            ss.id === studentScheduleId
              ? { ...ss, directorApproved: !currentVal }
              : ss
          )
        );
        setFeedback({ type: "success", msg: data.message });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Equivalency Assessment
  const handleSaveAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedStudentId,
          courseId: assessingCourseId,
          status: assessmentStatus,
          creditSource: assessmentStatus === "CREDITED" ? assessmentCreditSource : null,
          grade: assessmentStatus === "CREDITED" ? assessmentGrade : null,
          basisExperience: assessmentBasis,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAssessments((prev) => {
          const filtered = prev.filter(
            (a) => !(a.studentId === selectedStudentId && a.courseId === assessingCourseId)
          );
          return [...filtered, data.assessment];
        });
        setAssessingCourseId("");
        setAssessmentBasis("");
        setFeedback({ type: "success", msg: data.message });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const selectedProgram = programs.find((p) => p.id === selectedProgramId);
  const programCourses = courses.filter((c) => c.programId === selectedProgramId);
  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl psu-gradient p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-2">
              <img src="/palsu-logo.png" alt="PalSU" className="w-4 h-4 object-contain" />
              <span>Office of the ETEEAP University Director</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              ETEEAP Academic & Accreditation Directorate
            </h1>
            <p className="text-blue-100/80 text-sm mt-1 max-w-2xl">
              Curriculum configuration, prerequisite chains, class schedule management, prior-learning assessment evaluations, two-key schedule approvals, and graduation clearance audits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowAddApplicantModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              <UserPlus className="w-4 h-4 text-amber-300" />
              <span>New Applicant</span>
            </button>
            <button
              onClick={() => setShowAddProgramModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Add Program</span>
            </button>
            <button
              onClick={() => setShowAddBlockModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              <Calendar className="w-4 h-4" />
              <span>Add Block</span>
            </button>
            <button
              onClick={() => {
                setCourseTargetProgramId(selectedProgramId);
                setShowAddCourseModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Course</span>
            </button>
            <button
              onClick={() => setShowAddScheduleModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              <Clock className="w-4 h-4" />
              <span>Open Schedule</span>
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
          { id: "curriculum", label: "Programs & Prerequisites", icon: BookOpen },
          { id: "blocks", label: "Academic Blocks", icon: Calendar },
          { id: "schedules", label: "Class Schedules", icon: Clock },
          { id: "assessments", label: "Accreditation & Assessments", icon: Award },
          { id: "approvals", label: "Two-Key Approvals", icon: KeyRound },
          { id: "audit", label: "Graduation Audit Tool", icon: ClipboardList },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
                isActive
                  ? "border-blue-900 text-blue-900 bg-white shadow-sm"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-blue-900" : "text-slate-400"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Curriculum & Prerequisites */}
      {activeTab === "curriculum" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Select Degree Program
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={selectedProgramId}
                  onChange={(e) => setSelectedProgramId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 font-semibold text-sm text-slate-900 bg-white focus:ring-2 focus:ring-blue-500"
                >
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.title} ({p.totalUnits} Units)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowAddProgramModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold self-start sm:self-auto shadow-sm"
              >
                <FolderPlus className="w-4 h-4" />
                <span>Add Program</span>
              </button>
              <button
                onClick={() => {
                  setCourseTargetProgramId(selectedProgramId);
                  setShowAddCourseModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold self-start sm:self-auto shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Course to Program</span>
              </button>
            </div>
          </div>

          {/* Program Overview Banner */}
          {selectedProgram && (
            <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50/70 to-indigo-50/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-blue-950">{selectedProgram.code}</span>
                  <span className="text-slate-400">•</span>
                  <span className="font-bold text-slate-800">{selectedProgram.title}</span>
                </div>
                {selectedProgram.description && (
                  <p className="text-slate-600 italic text-[11px]">{selectedProgram.description}</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-full bg-white border border-blue-200 text-blue-900 font-bold">
                  {selectedProgram.totalUnits} Units Required
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 font-bold">
                  {programCourses.length} Courses Defined
                </span>
              </div>
            </div>
          )}

          {/* Courses Table with Prerequisite Badges */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">
                Curriculum Matrix for {selectedProgram?.code} ({programCourses.length} Subjects)
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                Required Units: {selectedProgram?.totalUnits}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Course Code</th>
                    <th className="px-4 py-3">Subject Title</th>
                    <th className="px-4 py-3">Units</th>
                    <th className="px-4 py-3">Enforced Prerequisite</th>
                    <th className="px-4 py-3">Dependent Courses</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {programCourses.map((c) => {
                    const prereq = courses.find((p) => p.id === c.prerequisiteCourseId);
                    const dependents = courses.filter((d) => d.prerequisiteCourseId === c.id);

                    return (
                      <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3 font-bold text-blue-900">
                          {c.code}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {c.title}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700">
                            {c.units} Units
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {prereq ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                              <span>Prereq: {prereq.code}</span>
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 italic">None (Entry Level)</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {dependents.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {dependents.map((dep) => (
                                <span
                                  key={dep.id}
                                  className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200 text-[11px] font-semibold"
                                >
                                  {dep.code}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400">Terminal Course</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Academic Blocks */}
      {activeTab === "blocks" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Academic Blocks & Modular Term Configuration
              </h3>
              <p className="text-xs text-slate-500">
                Define accelerated terms, subject load limits, and automated grading cutoff dates.
              </p>
            </div>
            <button
              onClick={() => setShowAddBlockModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Block</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {blocks.map((b) => {
              const schedCount = schedules.filter((s) => s.blockId === b.id).length;
              return (
                <div
                  key={b.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-blue-900 text-amber-400 font-black text-sm">
                        B{b.blockNumber}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-base">
                          Subject Block {b.blockNumber}
                        </h4>
                        <span className="text-xs text-slate-500">AY 2025-2026 Modular Term</span>
                      </div>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      Active
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 block">Term Duration</span>
                      <span className="font-semibold text-slate-800">
                        {new Date(b.startDate).toLocaleDateString()} –{" "}
                        {new Date(b.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Grading Cutoff</span>
                      <span className="font-semibold text-rose-700">
                        {new Date(b.gradingDeadline).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Max Subject Cap</span>
                      <span className="font-semibold text-slate-800">
                        {b.maxSubjects} Subjects / Student
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Open Schedules</span>
                      <span className="font-semibold text-blue-900">
                        {schedCount} Sections Configured
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Class Schedules */}
      {activeTab === "schedules" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Class Schedules & Timeslots (Block 2)
              </h3>
              <p className="text-xs text-slate-500">
                Evening (M-F 7:00–9:00 PM) & Saturday Intensive Slots (1–3 PM, 3–5 PM, 7–9 PM)
              </p>
            </div>
            <button
              onClick={() => setShowAddScheduleModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Create Schedule Section</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {schedules.map((s) => {
              const isBiddingOpen = !s.teacherId;
              return (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3 hover:border-blue-400 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-blue-900 text-base">
                          {s.course?.code || "Subject"}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                          {s.section || "Section A"}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-700 line-clamp-1 mt-0.5">
                        {s.course?.title}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      Enrolled: {studentSchedules.filter((ss) => ss.scheduleId === s.id).length}/{s.maxCapacity}
                    </span>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-2.5 text-xs space-y-1.5">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Calendar className="w-3.5 h-3.5 text-blue-600" />
                      <span className="font-semibold">{s.dayOfWeek}</span>
                      <span className="text-slate-400">•</span>
                      <span>
                        {s.startTime} – {s.endTime}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Building className="w-3.5 h-3.5 text-slate-400" />
                      <span>{s.room || "AVR Room"}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                    <span className="text-slate-500">Assigned Faculty:</span>
                    {s.teacher ? (
                      <span className="font-semibold text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                        {s.teacher.name}
                      </span>
                    ) : (
                      <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-300">
                        Available for Bidding
                      </span>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => {
                        setPrintableSchedule(s);
                        setPrintableFormType("ROSTER");
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 text-xs font-bold transition-all shadow-xs"
                      title="Print Official Class Roster (Form 101-R)"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-800" />
                      <span>Print Roster</span>
                    </button>
                    <button
                      onClick={() => {
                        setPrintableSchedule(s);
                        setPrintableFormType("GRADES");
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold transition-all shadow-xs"
                      title="Print Official Report of Grades (Form 102-G)"
                    >
                      <Award className="w-3.5 h-3.5 text-purple-800" />
                      <span>Grade Sheet</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: Accreditation & Equivalency Assessments */}
      {activeTab === "assessments" && (
        <div className="space-y-6">
          {/* Candidate Selector */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Candidate Portfolio Under Evaluation
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 font-semibold text-sm text-slate-900 bg-white"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.email}) — Status: {s.enrollmentStatus || "APPLICANT"}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setShowAddApplicantModal(true)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-colors"
                  title="Register New Student Applicant"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register Candidate</span>
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-500 text-right">
              Assessor: <strong className="text-slate-900">Dr. Eleanor Vance (Director)</strong>
            </div>
          </div>

          {/* Curriculum Courses Assessment Table */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">
                Prior Work Experience Accreditation Matrix for {selectedStudent?.name}
              </h3>
              <span className="text-xs text-slate-500">
                Issue CREDITED (with grade) or TO_TAKE
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Course Code & Title</th>
                    <th className="px-4 py-3">Units</th>
                    <th className="px-4 py-3">Current Equivalency</th>
                    <th className="px-4 py-3">Accreditation Basis / Justification</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {courses
                    .filter((c) => c.programId === (selectedStudent?.programId || "prog_hrm"))
                    .map((c) => {
                      const asm = assessments.find(
                        (a) => a.studentId === selectedStudentId && a.courseId === c.id
                      );

                      const isAssessing = assessingCourseId === c.id;

                      return (
                        <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-4 py-3">
                            <span className="font-bold text-blue-900">{c.code}</span>
                            <span className="text-xs text-slate-600 block">{c.title}</span>
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold">{c.units} Units</td>
                          <td className="px-4 py-3">
                            {asm ? (
                              asm.status === "CREDITED" ? (
                                <div className="space-y-1">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>CREDITED ({asm.grade || "1.25"})</span>
                                  </span>
                                  <div>
                                    {asm.creditSource === "PREVIOUS_TOR" ||
                                    ((asm.basisExperience || "") + " " + c.code).toLowerCase().includes("tor") ||
                                    ((asm.basisExperience || "") + " " + c.code).toLowerCase().includes("transcript") ? (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                                        <FileText className="w-3 h-3 text-indigo-600 shrink-0" />
                                        <span>Previous TOR</span>
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                        <Briefcase className="w-3 h-3 text-emerald-600 shrink-0" />
                                        <span>Work Portfolio</span>
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
                                  <span>TO TAKE (Module)</span>
                                </span>
                              )
                            ) : (
                              <span className="text-xs text-slate-400 italic">
                                Pending Assessment
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">
                            {asm?.basisExperience || "No prior learning notes encoded."}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => {
                                setAssessingCourseId(c.id);
                                setAssessmentStatus(asm?.status === "CREDITED" ? "CREDITED" : "CREDITED");
                                setAssessmentCreditSource(
                                  (asm?.creditSource as any) ||
                                  (asm?.basisExperience?.toLowerCase().includes("tor") ? "PREVIOUS_TOR" : "WORK_PORTFOLIO")
                                );
                                setAssessmentBasis(asm?.basisExperience || "");
                                setAssessmentGrade(asm?.grade || "1.25");
                              }}
                              className="px-3 py-1 rounded bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
                            >
                              Evaluate
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Inline Assessment Form Modal */}
          {assessingCourseId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
              <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-500" />
                    <span>Equivalency &amp; Prior Learning Decision</span>
                  </h3>
                  <button
                    onClick={() => setAssessingCourseId("")}
                    className="text-slate-400 hover:text-slate-600 font-bold"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSaveAssessment} className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Equivalency Status Decision
                    </label>
                    <select
                      value={assessmentStatus}
                      onChange={(e) => setAssessmentStatus(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold bg-white"
                    >
                      <option value="CREDITED">CREDITED (Accredit Equivalent Units)</option>
                      <option value="TO_TAKE">TO_TAKE (Candidate Must Attend Module)</option>
                    </select>
                  </div>

                  {assessmentStatus === "CREDITED" && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Accreditation Source
                      </label>
                      <select
                        value={assessmentCreditSource}
                        onChange={(e) => setAssessmentCreditSource(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold bg-white"
                      >
                        <option value="WORK_PORTFOLIO">Prior Work Portfolio (Experiential Learning)</option>
                        <option value="PREVIOUS_TOR">Previous TOR (Transcript of Records)</option>
                      </select>
                    </div>
                  )}

                  {assessmentStatus === "CREDITED" && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Accredited Equivalent Grade (1.00 – 3.00)
                      </label>
                      <input
                        type="text"
                        required
                        value={assessmentGrade}
                        onChange={(e) => setAssessmentGrade(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Basis of Experience / Competency Justification
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="e.g. 8 years corporate experience in payroll administration maps directly to CHED syllabus competencies."
                      value={assessmentBasis}
                      onChange={(e) => setAssessmentBasis(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setAssessingCourseId("")}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white rounded-lg shadow-sm"
                    >
                      Confirm Decision
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Two-Key Schedule Approvals */}
      {activeTab === "approvals" && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-500" />
              <span>Two-Key Admission Approvals (Director Key)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Candidate schedule registrations stay in PENDING until both the <strong>ETEEAP Director</strong> and <strong>Assigned Faculty</strong> grant their keys.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Student Candidate</th>
                    <th className="px-4 py-3">Registered Subject</th>
                    <th className="px-4 py-3">Schedule Slot</th>
                    <th className="px-4 py-3">Key 1: Director</th>
                    <th className="px-4 py-3">Key 2: Faculty</th>
                    <th className="px-4 py-3">Two-Key State</th>
                    <th className="px-4 py-3 text-right">Director Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentSchedules.map((ss) => {
                    const student = students.find((st) => st.id === ss.studentId);
                    const isBoth = ss.directorApproved && ss.teacherAdmitted;

                    return (
                      <tr key={ss.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3">
                          <span className="font-semibold text-slate-900">
                            {student?.name || "Candidate"}
                          </span>
                          <span className="text-xs text-slate-500 block">
                            {student?.email}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-blue-900">
                          {ss.schedule?.course?.code || "Subject"}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">
                          {ss.schedule?.dayOfWeek} ({ss.schedule?.startTime}–{ss.schedule?.endTime})
                        </td>
                        <td className="px-4 py-3">
                          {ss.directorApproved ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Approved
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {ss.teacherAdmitted ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-300">
                              <CheckCircle2 className="w-3 h-3 text-purple-600" />
                              Admitted
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-600">
                              Awaiting
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {isBoth ? (
                            <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300">
                              CONFIRMED
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                              PENDING (
                              {ss.directorApproved ? 1 : 0}/2 Keys)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() =>
                              handleToggleDirectorKey(ss.id, ss.directorApproved)
                            }
                            className={`px-3 py-1 rounded text-xs font-bold transition-all shadow-sm ${
                              ss.directorApproved
                                ? "bg-slate-200 hover:bg-slate-300 text-slate-800"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white"
                            }`}
                          >
                            {ss.directorApproved ? "Revoke Approval" : "Grant Director Key"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: Graduation Audit Tool */}
      {activeTab === "audit" && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Candidate to Audit for Graduation Clearance
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 font-semibold text-sm text-slate-900 bg-white"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.email}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setShowAddApplicantModal(true)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-colors"
                  title="Register New Student Applicant"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register Candidate</span>
                </button>
              </div>
            </div>

            <button
              onClick={() => runAudit(selectedStudentId)}
              disabled={auditLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-sm"
            >
              <ClipboardList className="w-4 h-4" />
              <span>{auditLoading ? "Auditing..." : "Re-Calculate Audit"}</span>
            </button>
          </div>

          {auditResult && (
            <div className="space-y-6">
              {/* Summary Metrics Card */}
              <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                      Official ETEEAP Equivalency Audit
                    </span>
                    <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                      {auditResult.studentName} — {auditResult.programCode}
                    </h2>
                    <p className="text-xs text-slate-500">{auditResult.programTitle}</p>
                  </div>

                  <div>
                    {auditResult.isClearedForGraduation ? (
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-black bg-emerald-100 text-emerald-900 border border-emerald-300">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        CLEARED FOR GRADUATION
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-black bg-amber-100 text-amber-900 border border-amber-300">
                        <AlertCircle className="w-5 h-5 text-amber-600" />
                        IN PROGRESS ({auditResult.completionPercentage}% Complete)
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="pt-6 space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-600">
                      Earned Units: {auditResult.earnedUnits} / {auditResult.totalRequiredUnits} Units Required
                    </span>
                    <span className="text-blue-900 font-extrabold">
                      {auditResult.completionPercentage}%
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-900 transition-all duration-500"
                      style={{ width: `${auditResult.completionPercentage}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Course-by-Course Audit Breakdown */}
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50 font-bold text-sm text-slate-900">
                  Curriculum Competency Audit Breakdown
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Course Code</th>
                        <th className="px-4 py-3">Title</th>
                        <th className="px-4 py-3">Units</th>
                        <th className="px-4 py-3">Accreditation Status</th>
                        <th className="px-4 py-3">Grade / Score</th>
                        <th className="px-4 py-3">Audit Clearance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {auditResult.courses.map((item) => (
                        <tr key={item.course.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-bold text-blue-900">
                            {item.course.code}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-800">
                            {item.course.title}
                          </td>
                          <td className="px-4 py-3 text-xs">{item.course.units}</td>
                          <td className="px-4 py-3">
                            {item.status === "CREDITED" && (
                              <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                CREDITED
                              </span>
                            )}
                            {item.status === "PASSED" && (
                              <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
                                PASSED
                              </span>
                            )}
                            {item.status === "ENROLLED" && (
                              <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                ENROLLED
                              </span>
                            )}
                            {item.status === "NOT_TAKEN" && (
                              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-500">
                                TO TAKE
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs font-mono font-bold">
                            {item.grade || "—"}
                          </td>
                          <td className="px-4 py-3">
                            {item.isCreditedOrPassed ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                Satisfied
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                                <AlertCircle className="w-4 h-4 text-amber-600" />
                                Unfulfilled
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Course Modal */}
      {showAddCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900">
                Add Course to Program Curriculum
              </h3>
              <button
                onClick={() => setShowAddCourseModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCourse} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Degree Program
                </label>
                <select
                  value={courseTargetProgramId || selectedProgramId}
                  onChange={(e) => setCourseTargetProgramId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white font-semibold"
                >
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Course Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HRM 450 or MM 320"
                  value={newCourseCode}
                  onChange={(e) => setNewCourseCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Course Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Strategic Talent Analytics"
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Credit Units
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="6"
                  value={newCourseUnits}
                  onChange={(e) => setNewCourseUnits(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Prerequisite Course (Optional)
                </label>
                <select
                  value={newCoursePrereq}
                  onChange={(e) => setNewCoursePrereq(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">None (Entry Level Course)</option>
                  {courses
                    .filter((c) => c.programId === (courseTargetProgramId || selectedProgramId))
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.title}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddCourseModal(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white rounded-lg"
                >
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Degree Program Modal */}
      {showAddProgramModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-emerald-600" />
                <span>Add ETEEAP Degree Program</span>
              </h3>
              <button
                onClick={() => setShowAddProgramModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddProgram} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Program Code (e.g. BSBA-MM, BSCS, BSA)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BSBA-MM"
                  value={newProgramCode}
                  onChange={(e) => setNewProgramCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Program Degree Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bachelor of Science in Business Administration - Major in Marketing Management"
                  value={newProgramTitle}
                  onChange={(e) => setNewProgramTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Units Required for Degree
                </label>
                <input
                  type="number"
                  required
                  min="60"
                  max="200"
                  value={newProgramUnits}
                  onChange={(e) => setNewProgramUnits(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Program Description &amp; Target Demographic (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Accelerated equivalency curriculum designed for working sales professionals and brand managers."
                  value={newProgramDesc}
                  onChange={(e) => setNewProgramDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddProgramModal(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg shadow-sm"
                >
                  Create Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Subject Block Modal */}
      {showAddBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-900" />
                <span>Configure Academic Subject Block</span>
              </h3>
              <button
                onClick={() => setShowAddBlockModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddBlock} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Academic Year
                </label>
                <select
                  value={newBlockAYId || academicYears[0]?.id}
                  onChange={(e) => setNewBlockAYId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white font-semibold"
                >
                  {academicYears.map((ay) => (
                    <option key={ay.id} value={ay.id}>
                      {ay.label} {ay.isActive ? "(Active Term)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Block Number
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="6"
                    value={newBlockNumber}
                    onChange={(e) => setNewBlockNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Max Subject Cap
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="10"
                    value={newBlockMaxSubjects}
                    onChange={(e) => setNewBlockMaxSubjects(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Term Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newBlockStart}
                    onChange={(e) => setNewBlockStart(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Term End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newBlockEnd}
                    onChange={(e) => setNewBlockEnd(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Automated Faculty Grading Cutoff Deadline
                </label>
                <input
                  type="date"
                  required
                  value={newBlockGradingDeadline}
                  onChange={(e) => setNewBlockGradingDeadline(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-rose-500 text-rose-800 font-semibold"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddBlockModal(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white rounded-lg shadow-sm"
                >
                  Create Academic Block
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Schedule Modal */}
      {showAddScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900">
                Open Class Schedule Slot
              </h3>
              <button
                onClick={() => setShowAddScheduleModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSchedule} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Subject Course
                </label>
                <select
                  required
                  value={newSchedCourseId}
                  onChange={(e) => setNewSchedCourseId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Select course...</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Subject Block
                  </label>
                  <select
                    required
                    value={newSchedBlockId}
                    onChange={(e) => setNewSchedBlockId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {blocks.map((b) => (
                      <option key={b.id} value={b.id}>
                        Block {b.blockNumber} (AY 2025-2026)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Class Section Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Section A"
                    value={newSchedSection}
                    onChange={(e) => setNewSchedSection(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Day</label>
                  <select
                    value={newSchedDay}
                    onChange={(e) => setNewSchedDay(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="M-F">M-F (Daily)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start</label>
                  <input
                    type="time"
                    required
                    value={newSchedStart}
                    onChange={(e) => setNewSchedStart(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">End</label>
                  <input
                    type="time"
                    required
                    value={newSchedEnd}
                    onChange={(e) => setNewSchedEnd(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Faculty (Leave empty for Faculty Bidding)
                </label>
                <select
                  value={newSchedTeacherId}
                  onChange={(e) => setNewSchedTeacherId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Leave open for Faculty Bidding</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Room</label>
                <input
                  type="text"
                  value={newSchedRoom}
                  onChange={(e) => setNewSchedRoom(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddScheduleModal(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white rounded-lg"
                >
                  Open Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register New Student Applicant Modal */}
      {showAddApplicantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-600" />
                <span>Register New Student Candidate</span>
              </h3>
              <button
                onClick={() => setShowAddApplicantModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddApplicant} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Candidate Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Carlos Mendoza"
                  value={newApplicantName}
                  onChange={(e) => setNewApplicantName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. carlos.mendoza@palsu.edu.ph"
                  value={newApplicantEmail}
                  onChange={(e) => setNewApplicantEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target ETEEAP Degree Program
                </label>
                <select
                  value={newApplicantProgramId || selectedProgramId || programs[0]?.id}
                  onChange={(e) => setNewApplicantProgramId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white font-semibold"
                >
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +63 917 123 4567"
                  value={newApplicantPhone}
                  onChange={(e) => setNewApplicantPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Automatic 10-Point Checklist Initialization</span>
                </div>
                <p className="text-[11px] text-emerald-700">
                  Registering this candidate will automatically prepare their 10 CHED-mandated verification slots (Resume, COE, TOR, PSA, NBI, etc.).
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddApplicantModal(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingApplicant}
                  className="px-4 py-2 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg shadow-sm transition-all"
                >
                  {submittingApplicant ? "Registering..." : "Confirm & Register Candidate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Section Roster & Grade Sheet Modal */}
      <PrintableSectionModal
        isOpen={!!printableSchedule}
        onClose={() => setPrintableSchedule(null)}
        schedule={printableSchedule}
        enrolledStudents={
          printableSchedule
            ? studentSchedules.filter((ss) => ss.scheduleId === printableSchedule.id)
            : []
        }
        initialFormType={printableFormType}
      />
    </div>
  );
}
