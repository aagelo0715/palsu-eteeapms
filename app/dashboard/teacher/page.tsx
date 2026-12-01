"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Schedule,
  StudentSchedule,
  User,
  SubjectBlock,
  Course,
  SubjectAssessment,
  AssessmentStatus,
  CreditSource,
  ApplicationRequirement,
  Program,
} from "@/lib/types";
import {
  canTeacherSubmitGrades,
  ETEEAP_10_REQUIREMENTS,
  detectScheduleConflict,
} from "@/lib/business-logic";
import {
  BookOpen,
  Clock,
  Users,
  Award,
  UserCheck,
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
  FileCheck,
  Check,
  X,
  ExternalLink,
  ChevronRight,
  Briefcase,
  AlertTriangle,
  HelpCircle,
  BadgeCheck,
  Video,
  Eye,
  Download,
  FolderOpen,
  XCircle,
  Paperclip,
  Lock,
} from "lucide-react";
import PrintableSectionModal from "@/components/PrintableSectionModal";
import PrintableApplicationModal from "@/components/PrintableApplicationModal";
import PrintableWeeklyScheduleModal from "@/components/PrintableWeeklyScheduleModal";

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
  const [teachers, setTeachers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [assessments, setAssessments] = useState<SubjectAssessment[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshingQueue, setRefreshingQueue] = useState(false);
  const [selectedAssessorScope, setSelectedAssessorScope] = useState<string>("MY_ASSIGNED");

  // Tab navigation: 'overview' | 'rosters' | 'grades' | 'schedules' | 'assessments'
  const [activeTab, setActiveTab] = useState<
    "overview" | "rosters" | "grades" | "schedules" | "assessments"
  >("overview");

  // Selected schedule for roster & grade matrix view
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>("");

  // Printable section modal state
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printModalFormType, setPrintModalFormType] = useState<"ROSTER" | "GRADES">("ROSTER");

  // Printable Weekly Schedule modal state
  const [showWeeklyScheduleModal, setShowWeeklyScheduleModal] = useState(false);

  // Google Classroom link states
  const [editingClassroomScheduleId, setEditingClassroomScheduleId] = useState<string | null>(null);
  const [classroomUrlInput, setClassroomUrlInput] = useState("");
  const [savingClassroomUrl, setSavingClassroomUrl] = useState(false);

  // Handle Save Google Classroom Link
  const handleSaveClassroomUrl = async (scheduleId: string) => {
    setSavingClassroomUrl(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/schedules", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduleId,
          googleClassroomUrl: classroomUrlInput.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.schedule) {
        setSchedules((prev) =>
          prev.map((s) => (s.id === scheduleId ? { ...s, googleClassroomUrl: data.schedule.googleClassroomUrl } : s))
        );
        setEditingClassroomScheduleId(null);
        setClassroomUrlInput("");
        setFeedback({
          type: "success",
          msg: "Google Classroom link successfully updated! This link is now visible to all enrolled students.",
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to update Google Classroom link." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSavingClassroomUrl(false);
    }
  };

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

  // Bidding Search & Filters
  const [biddingSearch, setBiddingSearch] = useState("");
  const [biddingDayFilter, setBiddingDayFilter] = useState<string>("ALL");
  const [biddingBlockFilter, setBiddingBlockFilter] = useState<string>("ALL");

  // Feedback toast
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Accreditation & Faculty Assessment states
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>("");
  const [viewingApplicantForm, setViewingApplicantForm] = useState<User | null>(null);

  // Candidate Documents & 10-Point CHED Evidence Portfolio states
  const [candidateRequirements, setCandidateRequirements] = useState<ApplicationRequirement[]>([]);
  const [loadingRequirements, setLoadingRequirements] = useState(false);
  const [previewingDoc, setPreviewingDoc] = useState<ApplicationRequirement | null>(null);
  const [documentFilter, setDocumentFilter] = useState<"ALL" | "APPROVED" | "PENDING">("ALL");
  const [documentsExpanded, setDocumentsExpanded] = useState(true);

  // Subject Search and Filter states for Equivalency Matrix
  const [subjectSearch, setSubjectSearch] = useState("");
  const [subjectStatusFilter, setSubjectStatusFilter] = useState<"ALL" | "PENDING" | "CREDITED" | "TO_TAKE">("ALL");

  // Subject Evaluation Modal state
  const [evaluatingCourse, setEvaluatingCourse] = useState<Course | null>(null);
  const [evalStatus, setEvalStatus] = useState<AssessmentStatus>("CREDITED");
  const [evalCreditSource, setEvalCreditSource] = useState<CreditSource>("WORK_PORTFOLIO");
  const [evalGrade, setEvalGrade] = useState<string>("1.25");
  const [evalBasis, setEvalBasis] = useState<string>("");
  const [savingEvaluation, setSavingEvaluation] = useState(false);
  const [autoMappingPla, setAutoMappingPla] = useState(false);
  const [plaSummary, setPlaSummary] = useState<{
    suggestedCreditedCount: number;
    projectedCreditedUnits: number;
    verifiedArtifactsCount: number;
    yearsOfExperience: number;
    appliedCount: number;
  } | null>(null);

  const handleAutoMapPla = async (applySuggested: boolean) => {
    if (!selectedCandidate) return;
    setAutoMappingPla(true);
    try {
      const res = await fetch("/api/assessments/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedCandidate.id,
          applySuggested,
          minConfidence: 65,
        }),
      });
      const data = await res.json();
      if (res.ok && data.mapping) {
        setPlaSummary({
          suggestedCreditedCount: data.mapping.suggestedCreditedCount,
          projectedCreditedUnits: data.mapping.projectedCreditedUnits,
          verifiedArtifactsCount: data.mapping.verifiedArtifactsCount,
          yearsOfExperience: data.mapping.yearsOfExperience,
          appliedCount: data.appliedCount || 0,
        });
        if (applySuggested && data.appliedCount > 0) {
          const aRes = await fetch("/api/assessments", { cache: "no-store" });
          const aData = await aRes.json();
          if (aData.assessments) setAssessments(aData.assessments);
          setFeedback({
            type: "success",
            msg: `PLA Engine auto-credited ${data.appliedCount} course(s) (${data.mapping.projectedCreditedUnits} units) based on ${selectedCandidate.name}'s verified experience & artifacts!`,
          });
        } else {
          setFeedback({
            type: "success",
            msg: `PLA Engine matched ${data.mapping.suggestedCreditedCount} eligible course(s) (${data.mapping.projectedCreditedUnits} units). Click "Apply PLA Matches" to record them.`,
          });
        }
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to run PLA competency mapping." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setAutoMappingPla(false);
    }
  };

  // Synchronize hash with activeTab
  useEffect(() => {
    const syncHash = (rawHash?: string) => {
      const hash = (rawHash ?? window.location.hash).replace("#", "");
      if (hash === "bidding") {
        setActiveTab("schedules");
      } else if (["overview", "rosters", "grades", "schedules", "assessments"].includes(hash)) {
        setActiveTab(hash as any);
      } else if (!hash) {
        setActiveTab("overview");
      }
    };
    syncHash();
    const handleHash = () => syncHash();
    const handleTabNav = (e: Event) => {
      const detail = (e as CustomEvent<{ hash?: string }>).detail;
      syncHash(detail?.hash ?? "");
    };
    window.addEventListener("hashchange", handleHash);
    window.addEventListener("tab-navigation", handleTabNav);
    return () => {
      window.removeEventListener("hashchange", handleHash);
      window.removeEventListener("tab-navigation", handleTabNav);
    };
  }, []);

  const fetchData = async () => {
    try {
      const [uRes, sRes, bRes, ssRes, stRes, cRes, aRes, pRes, tRes] = await Promise.all([
        fetch("/api/auth/session", { cache: "no-store" }),
        fetch("/api/schedules", { cache: "no-store" }),
        fetch("/api/blocks", { cache: "no-store" }),
        fetch("/api/enrollments", { cache: "no-store" }),
        fetch("/api/users?role=STUDENT", { cache: "no-store" }),
        fetch("/api/courses", { cache: "no-store" }),
        fetch("/api/assessments", { cache: "no-store" }),
        fetch("/api/programs", { cache: "no-store" }),
        fetch("/api/users?role=TEACHER", { cache: "no-store" }),
      ]);

      if (uRes.status === 401) {
        window.location.href = "/login";
        return;
      }

      const [uData, sData, bData, ssData, stData, cData, aData, pData, tData] = await Promise.all([
        uRes.json(),
        sRes.json(),
        bRes.json(),
        ssRes.json(),
        stRes.json(),
        cRes.json(),
        aRes.json(),
        pRes.json(),
        tRes.json(),
      ]);

      if (uData.user) setCurrentUser(uData.user);
      if (tData.users) setTeachers(tData.users);
      if (pData.programs) setPrograms(pData.programs);
      if (sData.schedules) {
        setSchedules(sData.schedules);
        // Default select teacher's first assigned schedule
        const teacherSched = sData.schedules.find(
          (s: Schedule) => s.teacherId === uData.user?.id
        );
        if (teacherSched) setSelectedScheduleId(teacherSched.id);
        else setSelectedScheduleId("");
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
      if (cData.courses) setCourses(cData.courses);
      if (aData.assessments) setAssessments(aData.assessments);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Automatically re-fetch whenever the assessor switches to the assessments tab
  useEffect(() => {
    if (activeTab === "assessments") {
      fetchData();
    }
  }, [activeTab]);

  // Listen for real-time user updates across portals (e.g. Director assigning assessor)
  useEffect(() => {
    const handleUsersUpdated = () => {
      fetchData();
    };
    window.addEventListener("users-updated", handleUsersUpdated);
    return () => window.removeEventListener("users-updated", handleUsersUpdated);
  }, []);

  // Manual refresh queue handler with loading indicator
  const handleRefreshQueue = async () => {
    setRefreshingQueue(true);
    await fetchData();
    setRefreshingQueue(false);
  };

  // 1. Claim Open Schedule Slot (Bidding) with Timeslot Conflict Check
  const handleClaimSchedule = async (scheduleId: string) => {
    if (!currentUser) return;
    const targetSchedule = schedules.find((s) => s.id === scheduleId);
    if (targetSchedule) {
      const conflict = detectScheduleConflict(targetSchedule, myAssignedSchedules);
      if (conflict.hasConflict) {
        setFeedback({
          type: "error",
          msg: `Bidding Conflict: You already teach an overlapping schedule (${conflict.conflictingSchedule?.course?.code || "Class"} on ${conflict.conflictingSchedule?.dayOfWeek} at ${conflict.conflictingSchedule?.startTime}–${conflict.conflictingSchedule?.endTime}).`,
        });
        return;
      }
    }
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

  const filteredOpenBiddingSchedules = useMemo(() => {
    return openBiddingSchedules.filter((s) => {
      if (biddingDayFilter !== "ALL" && s.dayOfWeek !== biddingDayFilter) {
        return false;
      }
      if (biddingBlockFilter !== "ALL" && s.blockId !== biddingBlockFilter) {
        return false;
      }
      if (biddingSearch.trim()) {
        const q = biddingSearch.toLowerCase().trim();
        const codeMatch = (s.course?.code || "").toLowerCase().includes(q);
        const titleMatch = (s.course?.title || "").toLowerCase().includes(q);
        const roomMatch = (s.room || "").toLowerCase().includes(q);
        if (!codeMatch && !titleMatch && !roomMatch) return false;
      }
      return true;
    });
  }, [openBiddingSchedules, biddingDayFilter, biddingBlockFilter, biddingSearch]);

  // Active schedule restricted strictly to classes assigned to this faculty member
  const activeSchedule = useMemo(
    () => myAssignedSchedules.find((s) => s.id === selectedScheduleId) || myAssignedSchedules[0] || null,
    [myAssignedSchedules, selectedScheduleId]
  );

  // Automatically keep selectedScheduleId pointing to an assigned class
  useEffect(() => {
    if (myAssignedSchedules.length > 0) {
      if (!selectedScheduleId || !myAssignedSchedules.some((s) => s.id === selectedScheduleId)) {
        setSelectedScheduleId(myAssignedSchedules[0].id);
      }
    } else if (selectedScheduleId) {
      setSelectedScheduleId("");
    }
  }, [myAssignedSchedules, selectedScheduleId]);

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

  // Helper to determine if a candidate's prior learning evaluation is finished
  const isCandidateFinishedEvaluation = (student: User) => {
    // 1. If enrollment status is already advanced beyond assessment stage
    if (
      student.enrollmentStatus === "COR_PAYMENT_PENDING" ||
      student.enrollmentStatus === "ENROLLED" ||
      student.enrollmentStatus === "GRADUATED"
    ) {
      return true;
    }

    // 2. Check candidate's program curriculum courses
    const targetProg = programs.find(
      (p) => p.id === student.programId || p.code === student.programId
    );
    const progId = targetProg ? targetProg.id : (student.programId || "prog_hrm");
    const progCode = targetProg ? targetProg.code : "";
    const studentProgCourses = courses.filter(
      (c) => c.programId === progId || (progCode && c.programId === progCode)
    );

    // If curriculum courses exist, check if all of them have been evaluated (either CREDITED or TO_TAKE)
    if (studentProgCourses.length > 0) {
      const studentAss = assessments.filter((a) => a.studentId === student.id);
      const evaluatedCourseIds = new Set(
        studentAss
          .filter((a) => a.status === "CREDITED" || a.status === "TO_TAKE")
          .map((a) => a.courseId)
      );
      const allEvaluated = studentProgCourses.every((c) => evaluatedCourseIds.has(c.id));
      if (allEvaluated) {
        return true;
      }
    }

    return false;
  };

  // Helper to check if a candidate is actively on for evaluation
  const isCandidateOnForEvaluation = (student: User) => {
    // Must be in assessment stage or assigned to an assessor
    const isAssessmentStage =
      student.enrollmentStatus === "FOR_ASSESSMENT" ||
      student.enrollmentStatus === "ASSESSMENT" ||
      !!student.assignedAssessorId;

    // Must not be an applicant waiting for initial interview / verification
    const isEarlyStage =
      student.enrollmentStatus === "APPLICANT" ||
      student.enrollmentStatus === "DOCUMENT_VERIFICATION" ||
      student.enrollmentStatus === "FOR_INTERVIEW";

    if (!isAssessmentStage || isEarlyStage) {
      return false;
    }

    // Must not have finished evaluation
    return !isCandidateFinishedEvaluation(student);
  };

  // Candidate Accreditation & Assessment computed data (with Assessor Scoping)
  const assignedCandidates = useMemo(() => {
    if (!currentUser) return [];
    // Only candidates who are on for evaluation and not finished evaluation
    const evaluableStudents = students.filter(isCandidateOnForEvaluation);

    if (selectedAssessorScope === "ALL_FOR_ASSESSMENT") {
      return evaluableStudents;
    }
    const targetAssessorId =
      selectedAssessorScope === "MY_ASSIGNED"
        ? currentUser.id
        : selectedAssessorScope;
    return evaluableStudents.filter((s) => s.assignedAssessorId === targetAssessorId);
  }, [students, currentUser, selectedAssessorScope, courses, assessments, programs]);

  // Candidates assigned to the currently logged in teacher that are on for evaluation
  const myAssignedCandidatesCount = useMemo(() => {
    if (!currentUser) return 0;
    return students.filter(
      (s) => s.assignedAssessorId === currentUser.id && isCandidateOnForEvaluation(s)
    ).length;
  }, [students, currentUser, courses, assessments, programs]);

  // Candidates assigned to other faculty evaluators that are on for evaluation
  const candidatesAssignedToOthers = useMemo(() => {
    if (!currentUser) return [];
    return students.filter(
      (s) =>
        !!s.assignedAssessorId &&
        s.assignedAssessorId !== currentUser.id &&
        isCandidateOnForEvaluation(s)
    );
  }, [students, currentUser, courses, assessments, programs]);

  // All candidates in FOR_ASSESSMENT stage or with an assigned assessor who are actively to be evaluated
  const allDepartmentAssessmentCandidates = useMemo(() => {
    return students.filter(isCandidateOnForEvaluation);
  }, [students, courses, assessments, programs]);

  // Finished evaluations count across department
  const finishedEvaluationCandidatesCount = useMemo(() => {
    return students.filter(isCandidateFinishedEvaluation).length;
  }, [students, courses, assessments, programs]);

  const selectedCandidate = useMemo(() => {
    if (!selectedCandidateId) return null;
    return (
      assignedCandidates.find((c) => c.id === selectedCandidateId) ||
      students.find((c) => c.id === selectedCandidateId) ||
      null
    );
  }, [assignedCandidates, selectedCandidateId, students]);

  const candidateCourses = useMemo(() => {
    if (!selectedCandidate) return [];
    const targetProg = programs.find(
      (p) => p.id === selectedCandidate.programId || p.code === selectedCandidate.programId
    );
    const progId = targetProg ? targetProg.id : (selectedCandidate.programId || "prog_hrm");
    const progCode = targetProg ? targetProg.code : "";
    return courses.filter((c) => c.programId === progId || (progCode && c.programId === progCode));
  }, [courses, selectedCandidate, programs]);

  const candidateAssessments = useMemo(() => {
    if (!selectedCandidate) return [];
    return assessments.filter((a) => a.studentId === selectedCandidate.id);
  }, [assessments, selectedCandidate]);

  const candidateCreditedAssessments = useMemo(() => {
    return candidateAssessments.filter((a) => a.status === "CREDITED");
  }, [candidateAssessments]);

  const candidateCreditedCount = candidateCreditedAssessments.length;

  const candidateToTakeCount = useMemo(() => {
    return candidateAssessments.filter((a) => a.status === "TO_TAKE").length;
  }, [candidateAssessments]);

  const candidateCreditedUnits = useMemo(() => {
    return candidateCreditedAssessments.reduce((sum, a) => {
      const c = courses.find((course) => course.id === a.courseId);
      return sum + (c?.units || 3);
    }, 0);
  }, [candidateCreditedAssessments, courses]);

  const candidateRequiredUnits = useMemo(() => {
    return candidateCourses.reduce((sum, c) => sum + (c.units || 0), 0);
  }, [candidateCourses]);

  const candidatePendingCount = useMemo(() => {
    return Math.max(0, candidateCourses.length - candidateCreditedCount - candidateToTakeCount);
  }, [candidateCourses.length, candidateCreditedCount, candidateToTakeCount]);

  const filteredCandidateCourses = useMemo(() => {
    return candidateCourses.filter((course) => {
      // 1. Search term match (Code, Title, or Justification)
      if (subjectSearch.trim()) {
        const query = subjectSearch.toLowerCase().trim();
        const codeMatch = course.code.toLowerCase().includes(query);
        const titleMatch = course.title.toLowerCase().includes(query);
        const assessment = candidateAssessments.find((a) => a.courseId === course.id);
        const basisMatch = assessment?.basisExperience?.toLowerCase().includes(query);
        if (!codeMatch && !titleMatch && !basisMatch) return false;
      }

      // 2. Status filter match
      if (subjectStatusFilter !== "ALL") {
        const assessment = candidateAssessments.find((a) => a.courseId === course.id);
        const status = assessment?.status || "PENDING";
        if (subjectStatusFilter === "CREDITED" && status !== "CREDITED") return false;
        if (subjectStatusFilter === "TO_TAKE" && status !== "TO_TAKE") return false;
        if (subjectStatusFilter === "PENDING" && (status === "CREDITED" || status === "TO_TAKE")) return false;
      }

      return true;
    });
  }, [candidateCourses, candidateAssessments, subjectSearch, subjectStatusFilter]);

  // Fetch candidate requirements whenever selectedCandidate changes
  const fetchCandidateRequirements = async (studentId: string) => {
    if (!studentId) {
      setCandidateRequirements([]);
      return;
    }
    setLoadingRequirements(true);
    try {
      const res = await fetch(`/api/requirements?studentId=${studentId}`, { cache: "no-store" });
      const data = await res.json();
      if (data.requirements) {
        setCandidateRequirements(data.requirements);
      } else {
        setCandidateRequirements([]);
      }
    } catch (err) {
      console.error("Failed to fetch candidate requirements:", err);
    } finally {
      setLoadingRequirements(false);
    }
  };

  useEffect(() => {
    if (selectedCandidate?.id) {
      fetchCandidateRequirements(selectedCandidate.id);
    } else {
      setCandidateRequirements([]);
    }
  }, [selectedCandidate?.id]);

  // Candidate Document & Evidence Statistics (based on 10 CHED Items)
  const candidateApprovedDocsCount = useMemo(() => {
    const approvedTypes = new Set(
      candidateRequirements.filter((r) => r.status === "APPROVED").map((r) => r.documentType)
    );
    return approvedTypes.size;
  }, [candidateRequirements]);

  const candidatePendingDocsCount = useMemo(() => {
    const pendingTypes = new Set(
      candidateRequirements.filter((r) => r.status === "PENDING").map((r) => r.documentType)
    );
    return pendingTypes.size;
  }, [candidateRequirements]);

  const candidateRejectedDocsCount = useMemo(() => {
    const rejectedTypes = new Set(
      candidateRequirements.filter((r) => r.status === "REJECTED").map((r) => r.documentType)
    );
    return rejectedTypes.size;
  }, [candidateRequirements]);

  const candidateMissingDocsCount = useMemo(() => {
    const submittedTypes = new Set(candidateRequirements.map((r) => r.documentType));
    return Math.max(0, ETEEAP_10_REQUIREMENTS.length - submittedTypes.size);
  }, [candidateRequirements]);

  const filteredCandidateRequirementsList = useMemo(() => {
    return ETEEAP_10_REQUIREMENTS.map((item) => {
      const matching =
        candidateRequirements.find((r) => r.documentType === item.type && r.status === "APPROVED") ||
        candidateRequirements.find((r) => r.documentType === item.type);
      return {
        item,
        req: matching || null,
      };
    }).filter(({ req }) => {
      if (documentFilter === "APPROVED") return req?.status === "APPROVED";
      if (documentFilter === "PENDING") return req?.status === "PENDING";
      return true;
    });
  }, [candidateRequirements, documentFilter]);

  const handleOpenEvaluationModal = (course: Course) => {
    const existing = candidateAssessments.find((a) => a.courseId === course.id);
    if (existing) {
      setEvalStatus(existing.status);
      setEvalCreditSource(
        (existing.creditSource as CreditSource) || "WORK_PORTFOLIO"
      );
      setEvalGrade(existing.grade || "1.25");
      setEvalBasis(existing.basisExperience || "");
    } else {
      setEvalStatus("CREDITED");
      setEvalCreditSource("WORK_PORTFOLIO");
      setEvalGrade("1.25");
      setEvalBasis("");
    }
    setEvaluatingCourse(course);
  };

  const handleSaveAssessment = async () => {
    if (!selectedCandidate || !evaluatingCourse || !currentUser) return;
    if (evalStatus === "CREDITED" && !evalBasis.trim()) {
      setFeedback({
        type: "error",
        msg: "Please provide the Basis of Experience / Competency Justification to credit this subject.",
      });
      return;
    }

    setSavingEvaluation(true);
    try {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedCandidate.id,
          courseId: evaluatingCourse.id,
          assessorId: currentUser.id,
          status: evalStatus,
          creditSource: evalStatus === "CREDITED" ? evalCreditSource : null,
          grade: evalStatus === "CREDITED" ? evalGrade : null,
          basisExperience: evalBasis.trim() || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.assessment) {
        setAssessments((prev) => {
          const filtered = prev.filter(
            (a) =>
              !(
                a.studentId === selectedCandidate.id &&
                a.courseId === evaluatingCourse.id
              )
          );
          return [...filtered, data.assessment];
        });
        setEvaluatingCourse(null);
        setFeedback({
          type: "success",
          msg: `Successfully ${
            evalStatus === "CREDITED"
              ? `credited ${evaluatingCourse.code} with Grade ${evalGrade}`
              : `updated ${evaluatingCourse.code} as TO BE TAKEN`
          } for ${selectedCandidate.name}!`,
        });
      } else {
        setFeedback({
          type: "error",
          msg: data.error || "Failed to save subject assessment.",
        });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSavingEvaluation(false);
    }
  };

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

      {/* TAB 1: WORKLOAD OVERVIEW & MY TEACHING SCHEDULES */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Workload Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
                <span className="text-xs font-bold uppercase tracking-wider">Pending Admissions</span>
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

            <div
              onClick={() => {
                setActiveTab("assessments");
                if (typeof window !== "undefined") window.location.hash = "assessments";
              }}
              className="rounded-xl border border-amber-200 bg-amber-50/60 hover:bg-amber-100/70 p-4 shadow-sm space-y-1 cursor-pointer transition-all hover:border-amber-300"
            >
              <div className="flex items-center justify-between text-amber-900">
                <span className="text-xs font-bold uppercase tracking-wider">Assigned Candidates</span>
                <Award className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-black text-amber-900">
                {assignedCandidates.length}
              </div>
              <p className="text-[11px] text-amber-800 font-semibold">
                Candidates in your accreditation queue →
              </p>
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
            <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-900" />
                  <span>My Assigned Class Schedules</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Classes currently under your faculty instructional supervision for this term.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={() => setShowWeeklyScheduleModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-blue-300 hover:border-blue-500 text-blue-900 text-xs font-bold shadow-xs transition-all hover:bg-blue-50"
                  title="Print Official Weekly Class Schedule (Sunday to Saturday)"
                >
                  <Printer className="w-3.5 h-3.5 text-blue-700" />
                  <span>Print Weekly Schedule</span>
                </button>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-200">
                  {myAssignedSchedules.length} Assigned Class{myAssignedSchedules.length === 1 ? "" : "es"}
                </span>
              </div>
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
                          <span className="flex items-center gap-1.5 text-emerald-800 font-semibold">
                            <Video className="w-3 h-3 text-emerald-600" />
                            <span>Google Classroom</span>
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

                      {/* Google Classroom Link Box */}
                      <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-2.5 text-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-emerald-950 flex items-center gap-1.5 text-[11px]">
                            <Video className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Google Classroom Link</span>
                          </span>
                          {editingClassroomScheduleId === s.id ? (
                            <button
                              onClick={() => {
                                setEditingClassroomScheduleId(null);
                                setClassroomUrlInput("");
                              }}
                              className="text-[10px] text-slate-500 hover:text-slate-800 font-semibold"
                            >
                              Cancel
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingClassroomScheduleId(s.id);
                                setClassroomUrlInput(s.googleClassroomUrl || "");
                              }}
                              className="text-[10px] text-emerald-800 hover:text-emerald-950 font-bold underline"
                            >
                              {s.googleClassroomUrl ? "Edit Link" : "+ Add Link"}
                            </button>
                          )}
                        </div>

                        {editingClassroomScheduleId === s.id ? (
                          <div className="flex items-center gap-1.5 pt-1">
                            <input
                              type="url"
                              placeholder="https://classroom.google.com/c/..."
                              value={classroomUrlInput}
                              onChange={(e) => setClassroomUrlInput(e.target.value)}
                              className="flex-1 px-2.5 py-1 text-xs rounded border border-emerald-300 bg-white text-slate-900 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden font-medium"
                            />
                            <button
                              onClick={() => handleSaveClassroomUrl(s.id)}
                              disabled={savingClassroomUrl}
                              className="px-2.5 py-1 text-[11px] font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded shadow-xs disabled:opacity-50"
                            >
                              {savingClassroomUrl ? "Saving..." : "Save"}
                            </button>
                          </div>
                        ) : s.googleClassroomUrl ? (
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <a
                              href={s.googleClassroomUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-emerald-800 hover:text-emerald-950 underline text-[11px] flex items-center gap-1 truncate max-w-[200px] sm:max-w-xs"
                            >
                              <span className="truncate">{s.googleClassroomUrl}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-900 shrink-0">
                              Active for Students
                            </span>
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-500 italic">
                            No Google Classroom link set. Click "+ Add Link" to assign URL for your students.
                          </p>
                        )}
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

      {/* TAB: ACCREDITATION & ASSESSMENTS */}
      {activeTab === "assessments" && (
        <div className="space-y-6" id="assessments">
          {/* Header Card with Evaluator Identity, Scope Tabs, and Refresh */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    <span>PalSU Faculty Assessor Workstation</span>
                  </div>
                  {currentUser && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-900 border border-purple-200 text-xs font-semibold">
                      <BookOpen className="w-3.5 h-3.5 text-purple-600" />
                      <span>Evaluator: <strong>{currentUser.name}</strong> ({currentUser.department || "Faculty Specialist"})</span>
                    </div>
                  )}
                </div>
                <h2 className="text-xl font-black text-slate-900">
                  ETEEAP Competency Accreditation &amp; Subject Crediting
                </h2>
                <p className="text-xs text-slate-600 mt-1 max-w-2xl">
                  Conduct in-depth competency evaluation for assigned candidates. Credit curriculum subjects based on verified work experience or prior college TOR, assign official Philippine grades (1.00 - 3.00), and record formal Basis of Experience justifications for CHED accreditation.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleRefreshQueue}
                  disabled={refreshingQueue}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs"
                  title="Refresh evaluation candidate queue from Director allocations"
                >
                  <RotateCcw className={`w-3.5 h-3.5 text-blue-700 ${refreshingQueue ? "animate-spin" : ""}`} />
                  <span>{refreshingQueue ? "Refreshing..." : "Refresh Queue"}</span>
                </button>
                <span className="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-xs font-black flex items-center gap-1.5 shadow-2xs">
                  <Users className="w-4 h-4 text-blue-700" />
                  <span>
                    {assignedCandidates.length} Assigned {assignedCandidates.length === 1 ? "Candidate" : "Candidates"}
                  </span>
                </span>
              </div>
            </div>

            {/* Evaluator Scope Pills: Allows switching between My Queue, other Faculty Assessors, and All Candidates */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Queue Scope:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedAssessorScope("MY_ASSIGNED")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border flex items-center gap-1.5 ${
                    selectedAssessorScope === "MY_ASSIGNED"
                      ? "bg-blue-900 text-white border-blue-900 shadow-2xs"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>My Queue ({currentUser ? students.filter((s) => s.assignedAssessorId === currentUser.id).length : 0})</span>
                </button>

                {teachers
                  .filter((t) => t.id !== currentUser?.id)
                  .map((otherTeacher) => {
                    const count = students.filter((s) => s.assignedAssessorId === otherTeacher.id).length;
                    const isSelected = selectedAssessorScope === otherTeacher.id;
                    return (
                      <button
                        key={otherTeacher.id}
                        type="button"
                        onClick={() => setSelectedAssessorScope(otherTeacher.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-purple-900 text-white border-purple-900 shadow-2xs"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{otherTeacher.name} ({count})</span>
                      </button>
                    );
                  })}

                <button
                  type="button"
                  onClick={() => setSelectedAssessorScope("ALL_FOR_ASSESSMENT")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border flex items-center gap-1.5 ${
                    selectedAssessorScope === "ALL_FOR_ASSESSMENT"
                      ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>All Candidates ({allDepartmentAssessmentCandidates.length})</span>
                </button>
              </div>
            </div>
          </div>

          {/* If No Candidates Assigned */}
          {assignedCandidates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto shadow-xs">
                <Award className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-lg font-bold text-slate-900">
                  No Candidates Assigned to {selectedAssessorScope === "MY_ASSIGNED" ? (currentUser?.name || "You") : "This Evaluator"} Yet
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Only candidates specifically assigned by the ETEEAP Director after completing their initial interview appear in this queue.
                </p>
              </div>

              {/* Informative helper if other assessors have candidates */}
              {candidatesAssignedToOthers.length > 0 && selectedAssessorScope === "MY_ASSIGNED" && (
                <div className="max-w-xl mx-auto p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 text-left space-y-2.5 shadow-2xs">
                  <div className="flex items-center gap-2 font-bold text-amber-900">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Candidate Allocations Detected in Other Evaluator Queues:</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    There are {candidatesAssignedToOthers.length} candidate(s) currently assigned to other faculty evaluators. If the Director assigned a candidate to another assessor (e.g., Dr. Teresa L. Aquino, CPA), you can view their queue below:
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {teachers
                      .filter((t) => t.id !== currentUser?.id)
                      .map((t) => {
                        const count = students.filter((s) => s.assignedAssessorId === t.id).length;
                        if (count === 0) return null;
                        return (
                          <div key={t.id} className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedAssessorScope(t.id)}
                              className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-950 font-bold hover:bg-amber-100 text-xs shadow-2xs transition-all"
                            >
                              View {t.name}'s Queue ({count})
                            </button>
                          </div>
                        );
                      })}
                    <button
                      type="button"
                      onClick={() => setSelectedAssessorScope("ALL_FOR_ASSESSMENT")}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 text-xs shadow-2xs"
                    >
                      View All Assessment Candidates ({allDepartmentAssessmentCandidates.length})
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRefreshQueue}
                  disabled={refreshingQueue}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold shadow-xs transition-all inline-flex items-center gap-2"
                >
                  <RotateCcw className={`w-3.5 h-3.5 text-blue-700 ${refreshingQueue ? "animate-spin" : ""}`} />
                  <span>{refreshingQueue ? "Refreshing..." : "Refresh Candidate Queue"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("schedules")}
                  className="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition-all inline-flex items-center gap-2"
                >
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Browse Modular Teaching Schedules</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Candidate Dropdown Selector */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-600 block">
                      Select Candidate for Prior Learning Review
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={selectedCandidateId}
                        onChange={(e) => setSelectedCandidateId(e.target.value)}
                        className="px-4 py-2.5 rounded-xl border border-slate-300 font-extrabold text-sm text-slate-900 bg-white min-w-[320px] focus:ring-2 focus:ring-blue-600 shadow-2xs"
                      >
                        <option value="">-Select Candidate-</option>
                        {assignedCandidates.map((cand) => (
                          <option key={cand.id} value={cand.id}>
                            {cand.name} ({cand.programId || "BSBA"} • ID: {cand.studentIdNumber || cand.id})
                          </option>
                        ))}
                      </select>
                      {selectedCandidate && (
                        <span className="px-3 py-1.5 rounded-lg bg-blue-100 text-blue-900 border border-blue-300 font-black text-xs">
                          {selectedCandidate.programId || "BSBA"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Candidates To Evaluate: {assignedCandidates.length}</span>
                    </div>
                    {finishedEvaluationCandidatesCount > 0 && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold" title="Candidates with finished evaluations are excluded from the dropdown list">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Finished: {finishedEvaluationCandidatesCount}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Candidate Selection Quick Pills */}
                {assignedCandidates.length > 1 && (
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span>Quick Select:</span>
                    </span>
                    {assignedCandidates.map((cand) => {
                      const isSelected = selectedCandidate?.id === cand.id;
                      return (
                        <button
                          key={cand.id}
                          onClick={() => setSelectedCandidateId(cand.id)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border whitespace-nowrap flex items-center gap-1.5 ${
                            isSelected
                              ? "bg-blue-900 text-white border-blue-900 shadow-xs"
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? "bg-amber-400" : "bg-blue-500"
                            }`}
                          />
                          <span>{cand.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* If No Candidate Selected */}
              {!selectedCandidate && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 flex items-center justify-center mx-auto shadow-2xs">
                    <Award className="w-7 h-7 text-blue-700" />
                  </div>
                  <h3 className="text-base font-black text-slate-900">
                    No Candidate Selected
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    Please select a candidate awaiting evaluation from the dropdown above to view their verified credentials, 10-point CHED document portfolio, and curriculum courses.
                  </p>
                </div>
              )}

              {/* Selected Candidate Profile & Interview Details Card */}
              {selectedCandidate && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                    {/* Left: Candidate Info */}
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-900 to-indigo-900 text-white flex items-center justify-center font-black text-xl shadow-md shrink-0">
                        {selectedCandidate.name
                          ? selectedCandidate.name
                              .split(" ")
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join("")
                          : "ET"}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-black text-slate-900">
                            {selectedCandidate.name}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-900 border border-blue-300">
                            {selectedCandidate.enrollmentStatus || "FOR_ASSESSMENT"}
                          </span>
                          {selectedCandidate.studentIdNumber && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200">
                              ID: {selectedCandidate.studentIdNumber}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-slate-600">
                          {selectedCandidate.email}
                          {selectedCandidate.applicantEmail &&
                            selectedCandidate.applicantEmail !== selectedCandidate.email && (
                              <span className="text-slate-400">
                                {" "}
                                • App: {selectedCandidate.applicantEmail}
                              </span>
                            )}
                        </p>
                        <p className="text-xs text-blue-950 font-bold flex items-center gap-1.5 pt-0.5">
                          <GraduationCap className="w-3.5 h-3.5 text-blue-700" />
                          <span>
                            {programs.find((p) => p.id === selectedCandidate.programId)?.title
                              ? `${programs.find((p) => p.id === selectedCandidate.programId)?.title} (${candidateRequiredUnits} Units)`
                              : `${selectedCandidate.programId?.toUpperCase() || "BSBA-HRM"} (${candidateRequiredUnits} Units)`}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Middle: Director Initial Interview Schedule & Notes */}
                    <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 text-xs space-y-1.5 lg:max-w-md w-full">
                      <div className="flex items-center justify-between text-amber-900 font-bold border-b border-amber-200/60 pb-1">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-amber-700" />
                          <span>Director Initial Interview</span>
                        </span>
                        <span className="text-[11px] font-semibold text-amber-800">
                          {selectedCandidate.interviewDate || "Completed"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-700">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Time:</span>
                          <span className="font-semibold text-slate-900">
                            {selectedCandidate.interviewTime || "09:00 AM - 10:00 AM"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Venue / Mode:</span>
                          <span className="font-semibold text-slate-900 line-clamp-1">
                            {selectedCandidate.interviewVenue || "PalSU ETEEAP Office"}
                          </span>
                        </div>
                      </div>
                      {selectedCandidate.interviewNotes && (
                        <div className="pt-1 border-t border-amber-200/40 text-[11px] text-slate-600 italic">
                          "{selectedCandidate.interviewNotes}"
                        </div>
                      )}
                    </div>

                    {/* Right: View Full Form Button */}
                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        onClick={() => setViewingApplicantForm(selectedCandidate)}
                        className="px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-2 hover:shadow-md"
                      >
                        <FileText className="w-4 h-4 text-amber-400" />
                        <span>View Complete Application Form</span>
                        <ExternalLink className="w-3.5 h-3.5 text-blue-300" />
                      </button>
                      <p className="text-[10px] text-slate-400 text-center">
                        Inspect verified 7-part CHED form &amp; CV
                      </p>
                    </div>
                  </div>

                  {/* Candidate Accreditation Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Curriculum Courses
                      </div>
                      <div className="text-xl font-black text-slate-900 mt-0.5">
                        {candidateCourses.length}
                      </div>
                      <div className="text-[10px] text-slate-400">Total subjects in degree</div>
                    </div>

                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        Credited (Waived)
                      </div>
                      <div className="text-xl font-black text-emerald-700 mt-0.5">
                        {candidateCreditedCount}
                      </div>
                      <div className="text-[10px] text-emerald-600">
                        {candidateCreditedUnits} Earned Units
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                        To Be Taken
                      </div>
                      <div className="text-xl font-black text-amber-700 mt-0.5">
                        {candidateToTakeCount}
                      </div>
                      <div className="text-[10px] text-amber-600">Must enroll in classes</div>
                    </div>

                    <div className="p-3 rounded-lg bg-purple-50 border border-purple-200">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-purple-800">
                        Pending Assessment
                      </div>
                      <div className="text-xl font-black text-purple-700 mt-0.5">
                        {Math.max(
                          0,
                          candidateCourses.length - candidateCreditedCount - candidateToTakeCount
                        )}
                      </div>
                      <div className="text-[10px] text-purple-600">Requires your evaluation</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Candidate Documents & Evidence Portfolio (10-Point CHED Checklist) */}
              {selectedCandidate && (
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden space-y-0">
                  <div className="p-4 sm:p-5 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-blue-50/30 to-amber-50/20 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                        <FolderOpen className="w-5 h-5 text-amber-700" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-base">
                            Candidate Documents &amp; Evidence Portfolio (10-Point CHED Checklist)
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-900 border border-blue-200">
                            {candidateApprovedDocsCount}/10 Verified
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Inspect certified Certificate of Employment (COE), TOR, Resume, and evidence portfolios to establish equivalency justifications.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
                      {/* Filter pills */}
                      <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
                        <button
                          type="button"
                          onClick={() => setDocumentFilter("ALL")}
                          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                            documentFilter === "ALL"
                              ? "bg-white text-blue-950 shadow-2xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          All (10)
                        </button>
                        <button
                          type="button"
                          onClick={() => setDocumentFilter("APPROVED")}
                          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                            documentFilter === "APPROVED"
                              ? "bg-white text-emerald-800 shadow-2xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          Cleared ({candidateApprovedDocsCount})
                        </button>
                        <button
                          type="button"
                          onClick={() => setDocumentFilter("PENDING")}
                          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                            documentFilter === "PENDING"
                              ? "bg-white text-amber-800 shadow-2xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          Pending ({candidatePendingDocsCount})
                        </button>
                      </div>

                      {/* Reload button */}
                      <button
                        type="button"
                        onClick={() => selectedCandidate && fetchCandidateRequirements(selectedCandidate.id)}
                        disabled={loadingRequirements}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs shadow-2xs transition-colors"
                        title="Reload documents"
                      >
                        <RotateCcw className={`w-3.5 h-3.5 text-blue-800 ${loadingRequirements ? "animate-spin" : ""}`} />
                      </button>

                      {/* Expand/Collapse Toggle */}
                      <button
                        type="button"
                        onClick={() => setDocumentsExpanded(!documentsExpanded)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-2xs transition-colors"
                      >
                        {documentsExpanded ? "Collapse View" : "Expand All (10)"}
                      </button>
                    </div>
                  </div>

                  {/* Documents Grid / Content */}
                  {loadingRequirements ? (
                    <div className="p-8 text-center space-y-2 text-slate-500 bg-slate-50/50">
                      <div className="w-8 h-8 border-2 border-blue-900 border-t-transparent rounded-full animate-spin mx-auto" />
                      <p className="text-xs font-semibold">Loading candidate credential documents...</p>
                    </div>
                  ) : documentsExpanded ? (
                    <div className="p-4 sm:p-5 bg-slate-50/40">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {filteredCandidateRequirementsList.map(({ item, req }) => {
                          const isApproved = req?.status === "APPROVED";
                          const isPending = req?.status === "PENDING";
                          const isRejected = req?.status === "REJECTED";
                          const isMissing = !req;

                          return (
                            <div
                              key={item.type}
                              className={`p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                                isApproved
                                  ? "bg-emerald-50/30 border-emerald-200/90 hover:border-emerald-300"
                                  : isPending
                                  ? "bg-amber-50/30 border-amber-200/90 hover:border-amber-300"
                                  : isRejected
                                  ? "bg-rose-50/30 border-rose-200/90 hover:border-rose-300"
                                  : "bg-white border-slate-200/80 hover:border-slate-300"
                              }`}
                            >
                              <div className="space-y-1.5">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-1.5">
                                    <FileText className={`w-4 h-4 shrink-0 ${
                                      isApproved ? "text-emerald-700" : isPending ? "text-amber-700" : isRejected ? "text-rose-700" : "text-slate-400"
                                    }`} />
                                    <h4 className="font-bold text-xs text-slate-900 leading-snug">
                                      {item.title}
                                    </h4>
                                  </div>

                                  {isApproved && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                                      <BadgeCheck className="w-3 h-3 text-emerald-600" />
                                      <span>APPROVED</span>
                                    </span>
                                  )}
                                  {isPending && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 shrink-0">
                                      <Clock className="w-3 h-3 text-amber-600" />
                                      <span>IN REVIEW</span>
                                    </span>
                                  )}
                                  {isRejected && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300 shrink-0">
                                      <AlertCircle className="w-3 h-3 text-rose-600" />
                                      <span>REJECTED</span>
                                    </span>
                                  )}
                                  {isMissing && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200 shrink-0">
                                      <span>NOT SUBMITTED</span>
                                    </span>
                                  )}
                                </div>

                                <p className="text-[11px] text-slate-500 leading-relaxed">
                                  {item.description}
                                </p>

                                {req?.documentName && (
                                  <div className="p-2 rounded-lg bg-white/90 border border-slate-200/80 space-y-1">
                                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-800">
                                      <span className="font-bold truncate max-w-[200px]" title={req.documentName}>
                                        {req.documentName}
                                      </span>
                                      {req.uploadedAt && (
                                        <span className="text-[10px] text-slate-400 shrink-0 font-sans">
                                          {new Date(req.uploadedAt).toLocaleDateString()}
                                        </span>
                                      )}
                                    </div>
                                    {req.remarks && (
                                      <p className="text-[11px] text-slate-600 italic border-t border-slate-100 pt-1">
                                        Staff Remark: "{req.remarks}"
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>

                              {/* Card Action footer */}
                              <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-2">
                                {req ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => setPreviewingDoc(req)}
                                      className="px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-2xs hover:shadow-xs transition-all flex items-center gap-1.5"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-amber-400" />
                                      <span>View Document</span>
                                    </button>

                                    {req.fileUrl && (
                                      <a
                                        href={req.fileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                                        title="Open file in a new browser tab"
                                      >
                                        <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                                        <span>Open Link</span>
                                      </a>
                                    )}
                                  </>
                                ) : (
                                  <span className="text-[11px] text-slate-400 italic">
                                    Candidate has not uploaded this requirement yet.
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* Summary Bar when Collapsed */
                    <div className="p-3.5 px-5 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
                      <div className="flex items-center gap-4">
                        <span className="font-semibold">
                          Submitted: <strong className="text-slate-900">{candidateRequirements.length}/10</strong>
                        </span>
                        <span>•</span>
                        <span className="font-semibold text-emerald-800">
                          Cleared by Staff: <strong>{candidateApprovedDocsCount}</strong>
                        </span>
                        {candidatePendingDocsCount > 0 && (
                          <>
                            <span>•</span>
                            <span className="font-semibold text-amber-800">
                              Pending Review: <strong>{candidatePendingDocsCount}</strong>
                            </span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setDocumentsExpanded(true)}
                        className="text-xs font-bold text-blue-900 hover:underline flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Show All Documents</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Course Matrix & Subject Crediting Table */}
              {selectedCandidate && (
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/80 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-blue-900" />
                        <span>Degree Curriculum Subjects &amp; Competency Equivalency Matrix</span>
                      </h3>
                      <p className="text-xs text-slate-500">
                        Credit subjects via Prior Learning / Work Experience Portfolio or Previous College TOR with official grades.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                        {candidateCreditedUnits} / {candidateRequiredUnits} Units Credited
                      </span>
                    </div>
                  </div>

                  {/* Searchbar and Status Filter Bar */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
                    {/* Search Input Bar */}
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={subjectSearch}
                        onChange={(e) => setSubjectSearch(e.target.value)}
                        placeholder="Search subjects by course code (e.g. HRM 101), title, or keywords..."
                        className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-2xs font-medium"
                      />
                      {subjectSearch && (
                        <button
                          type="button"
                          onClick={() => setSubjectSearch("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full"
                          title="Clear search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Status Filter Tabs */}
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setSubjectStatusFilter("ALL")}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all border ${
                          subjectStatusFilter === "ALL"
                            ? "bg-blue-900 text-white border-blue-900 shadow-2xs"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        All Subjects ({candidateCourses.length})
                      </button>

                      <button
                        type="button"
                        onClick={() => setSubjectStatusFilter("PENDING")}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all border flex items-center gap-1.5 ${
                          subjectStatusFilter === "PENDING"
                            ? "bg-purple-900 text-white border-purple-900 shadow-2xs"
                            : "bg-white text-purple-900 border-purple-200 hover:bg-purple-50"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                        <span>Pending Evaluation ({candidatePendingCount})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSubjectStatusFilter("CREDITED")}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all border flex items-center gap-1.5 ${
                          subjectStatusFilter === "CREDITED"
                            ? "bg-emerald-800 text-white border-emerald-800 shadow-2xs"
                            : "bg-white text-emerald-900 border-emerald-200 hover:bg-emerald-50"
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        <span>Credited ({candidateCreditedCount})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSubjectStatusFilter("TO_TAKE")}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all border flex items-center gap-1.5 ${
                          subjectStatusFilter === "TO_TAKE"
                            ? "bg-amber-800 text-white border-amber-800 shadow-2xs"
                            : "bg-white text-amber-900 border-amber-200 hover:bg-amber-50"
                        }`}
                      >
                        <Clock className="w-3 h-3 text-amber-500" />
                        <span>To Take ({candidateToTakeCount})</span>
                      </button>

                      <button
                        type="button"
                        disabled={autoMappingPla || !selectedCandidate}
                        onClick={() => handleAutoMapPla(false)}
                        className="px-3 py-1.5 rounded-lg font-medium transition-colors border border-slate-300 bg-white text-[#0F2942] hover:bg-slate-50 disabled:opacity-50 flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#0F2942]" strokeWidth={1.5} />
                        <span>{autoMappingPla ? "Mapping PLA..." : "Auto-map PLA"}</span>
                      </button>

                      {plaSummary && plaSummary.suggestedCreditedCount > 0 && plaSummary.appliedCount === 0 && (
                        <button
                          type="button"
                          disabled={autoMappingPla}
                          onClick={() => handleAutoMapPla(true)}
                          className="px-3 py-1.5 rounded-lg font-medium transition-colors bg-[#0F2942] hover:bg-[#163859] text-white disabled:opacity-50 font-mono tabular-nums"
                        >
                          Apply {plaSummary.suggestedCreditedCount} matches ({plaSummary.projectedCreditedUnits}u)
                        </button>
                      )}

                      {(subjectSearch || subjectStatusFilter !== "ALL") && (
                        <button
                          type="button"
                          onClick={() => {
                            setSubjectSearch("");
                            setSubjectStatusFilter("ALL");
                          }}
                          className="px-2.5 py-1 text-slate-500 hover:text-rose-600 font-bold hover:underline text-[11px]"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3">Course Code &amp; Title</th>
                        <th className="px-5 py-3 text-center">Units</th>
                        <th className="px-5 py-3 text-center">Equivalency Status</th>
                        <th className="px-5 py-3 text-center">Official Grade</th>
                        <th className="px-5 py-3">Credit Source &amp; Competency Justification</th>
                        <th className="px-5 py-3 text-right">Faculty Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCandidateCourses.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-10 text-center text-slate-500 space-y-2">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                              <Search className="w-5 h-5" />
                            </div>
                            <p className="font-bold text-sm text-slate-800">
                              No curriculum subjects match your search or filter.
                            </p>
                            <p className="text-xs text-slate-400 max-w-sm mx-auto">
                              Try searching with another keyword or reset the status filters to view all {candidateCourses.length} subjects in this degree program.
                            </p>
                            {(subjectSearch || subjectStatusFilter !== "ALL") && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSubjectSearch("");
                                  setSubjectStatusFilter("ALL");
                                }}
                                className="px-3.5 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-2xs mt-2"
                              >
                                Clear Search &amp; Show All
                              </button>
                            )}
                          </td>
                        </tr>
                      ) : (
                        filteredCandidateCourses.map((course) => {
                          const assessment = candidateAssessments.find(
                            (a) => a.courseId === course.id
                          );
                          const isCredited = assessment?.status === "CREDITED";
                          const isToTake = assessment?.status === "TO_TAKE";

                          return (
                            <tr key={course.id} className="hover:bg-slate-50/70 transition-colors">
                              {/* Course Code & Title */}
                              <td className="px-5 py-3.5">
                                <div className="font-black text-slate-900 text-sm">
                                  {course.code}
                                </div>
                                <div className="font-semibold text-slate-800">
                                  {course.title}
                                </div>
                                {(course.prerequisiteText || course.prerequisiteCourseId) && (
                                  <div className="text-[10px] text-slate-400 mt-0.5">
                                    Prerequisite: {course.prerequisiteText || course.prerequisiteCourse?.code || "Required"}
                                  </div>
                                )}
                              </td>

                              {/* Units */}
                              <td className="px-5 py-3.5 text-center">
                                <span className="inline-block px-2 py-0.5 rounded font-black bg-blue-50 text-blue-900 border border-blue-200 text-xs">
                                  {course.units}
                                </span>
                              </td>

                              {/* Status */}
                              <td className="px-5 py-3.5 text-center">
                                {isCredited ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>CREDITED</span>
                                  </span>
                                ) : isToTake ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-300">
                                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                                    <span>TO BE TAKEN</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                                    <span>PENDING EVALUATION</span>
                                  </span>
                                )}
                              </td>

                              {/* Grade */}
                              <td className="px-5 py-3.5 text-center">
                                {isCredited && assessment?.grade ? (
                                  <span className="inline-block px-2.5 py-1 rounded-md font-black bg-emerald-50 text-emerald-800 border border-emerald-300 text-sm font-mono">
                                    {assessment.grade}
                                  </span>
                                ) : (
                                  <span className="text-slate-400 font-mono">—</span>
                                )}
                              </td>

                              {/* Basis of Experience / Justification */}
                              <td className="px-5 py-3.5 max-w-xs">
                                {isCredited ? (
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-1.5">
                                      {assessment.creditSource === "PREVIOUS_TOR" ? (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-200">
                                          <FileText className="w-3 h-3 text-indigo-700" />
                                          <span>Previous College TOR</span>
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                                          <Briefcase className="w-3 h-3 text-emerald-700" />
                                          <span>Work Experience Portfolio</span>
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-slate-600 text-[11px] leading-relaxed line-clamp-2">
                                      {assessment.basisExperience ||
                                        "Assessor verified candidate competency portfolio meets CHED ETEEAP criteria."}
                                    </p>
                                  </div>
                                ) : isToTake ? (
                                  <div className="text-slate-500 text-[11px] italic line-clamp-2">
                                    {assessment?.basisExperience ||
                                      "Must complete classroom/modular instructions."}
                                  </div>
                                ) : (
                                  <span className="text-slate-400 italic text-[11px]">
                                    Awaiting assessor evaluation
                                  </span>
                                )}
                              </td>

                              {/* Action */}
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  onClick={() => handleOpenEvaluationModal(course)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-2xs inline-flex items-center gap-1.5 ${
                                    assessment
                                      ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-blue-300"
                                      : "bg-blue-900 hover:bg-blue-800 text-white"
                                  }`}
                                >
                                  {assessment ? (
                                    <>
                                      <span>Edit Evaluation</span>
                                    </>
                                  ) : (
                                    <>
                                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                      <span>Credit / Evaluate</span>
                                    </>
                                  )}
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
          </div>
          )}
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
                  disabled={myAssignedSchedules.length === 0}
                  className="px-3 py-2 rounded-lg border border-slate-300 font-bold text-sm text-slate-900 bg-white min-w-72 focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-400"
                >
                  {myAssignedSchedules.length === 0 ? (
                    <option value="">No Classes Assigned</option>
                  ) : (
                    myAssignedSchedules.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.course?.code} ({s.section || "Section A"}) — {s.dayOfWeek} ({s.startTime}–{s.endTime})
                      </option>
                    ))
                  )}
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
                {myAssignedSchedules.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <div className="max-w-md mx-auto space-y-2">
                        <p className="text-sm font-bold text-slate-700">
                          You are not assigned to any class schedules yet.
                        </p>
                        <p className="text-xs text-slate-500">
                          Please bid on open class slots under Faculty Schedule Bidding to get assigned.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveTab("schedules")}
                          className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs"
                        >
                          Go to Schedule Bidding
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : filteredRoster.length === 0 ? (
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
                  disabled={myAssignedSchedules.length === 0}
                  className="px-3 py-2 rounded-lg border border-slate-300 font-bold text-sm text-slate-900 bg-white min-w-72 focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-400"
                >
                  {myAssignedSchedules.length === 0 ? (
                    <option value="">No Classes Assigned</option>
                  ) : (
                    myAssignedSchedules.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.course?.code} ({s.section || "Section A"}) — {s.dayOfWeek} ({s.startTime}–{s.endTime})
                      </option>
                    ))
                  )}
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
                {myAssignedSchedules.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <div className="max-w-md mx-auto space-y-2">
                        <p className="text-sm font-bold text-slate-700">
                          You are not assigned to any class schedules yet.
                        </p>
                        <p className="text-xs text-slate-500">
                          Please bid on open class slots under Faculty Schedule Bidding to get assigned.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveTab("schedules")}
                          className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs"
                        >
                          Go to Schedule Bidding
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : filteredGradeRoster.length === 0 ? (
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
        <div className="space-y-5" id="schedules">
          {/* Bidding Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Available Bidding Slots</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-slate-900">
                {openBiddingSchedules.length}
              </div>
              <p className="text-[11px] text-slate-500">
                Unassigned modular class sections across all blocks
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-emerald-800">
                <span className="text-xs font-bold uppercase tracking-wider">Conflict-Free (Eligible)</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-800">
                {openBiddingSchedules.filter((s) => !detectScheduleConflict(s, myAssignedSchedules).hasConflict).length}
              </div>
              <p className="text-[11px] text-emerald-700 font-semibold">
                Slots with zero timeslot collisions with your classes
              </p>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-rose-800">
                <span className="text-xs font-bold uppercase tracking-wider">Timeslot Conflicts</span>
                <AlertTriangle className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-2xl font-black text-rose-800">
                {openBiddingSchedules.filter((s) => detectScheduleConflict(s, myAssignedSchedules).hasConflict).length}
              </div>
              <p className="text-[11px] text-rose-700">
                Slots overlapping with your existing teaching schedule
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-blue-900">
                <span className="text-xs font-bold uppercase tracking-wider">My Active Classes</span>
                <BookOpen className="w-4 h-4 text-blue-700" />
              </div>
              <div className="text-2xl font-black text-blue-950">
                {myAssignedSchedules.length}
              </div>
              <p className="text-[11px] text-blue-800">
                Class sections currently under your faculty supervision
              </p>
            </div>
          </div>

          {/* Main Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-500" />
                  <span>Modular Teaching Schedule Bidding Station</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Claim unassigned modular class schedules for your assigned discipline. Real-time conflict prevention guards against schedule overlap.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                  {filteredOpenBiddingSchedules.length} of {openBiddingSchedules.length} Slots Shown
                </span>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-3">
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search course code, title, or room..."
                  value={biddingSearch}
                  onChange={(e) => setBiddingSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500 font-semibold">Day:</span>
                  <select
                    value={biddingDayFilter}
                    onChange={(e) => setBiddingDayFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium"
                  >
                    <option value="ALL">All Days</option>
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500 font-semibold">Block:</span>
                  <select
                    value={biddingBlockFilter}
                    onChange={(e) => setBiddingBlockFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium"
                  >
                    <option value="ALL">All Blocks</option>
                    {blocks.map((b) => (
                      <option key={b.id} value={b.id}>
                        Block {b.blockNumber} ({b.startDate} - {b.endDate})
                      </option>
                    ))}
                  </select>
                </div>

                {(biddingSearch || biddingDayFilter !== "ALL" || biddingBlockFilter !== "ALL") && (
                  <button
                    onClick={() => {
                      setBiddingSearch("");
                      setBiddingDayFilter("ALL");
                      setBiddingBlockFilter("ALL");
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            {openBiddingSchedules.length === 0 ? (
              <div className="p-10 text-center space-y-2 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="font-bold text-slate-800 text-sm">
                  All Class Schedules Are Currently Assigned
                </p>
                <p className="text-xs text-slate-400">
                  There are no open schedule slots available for faculty bidding at this time.
                </p>
              </div>
            ) : filteredOpenBiddingSchedules.length === 0 ? (
              <div className="p-8 text-center space-y-2 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <Search className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="font-bold text-slate-800 text-sm">
                  No Open Schedules Match Your Filters
                </p>
                <p className="text-xs text-slate-400">
                  Try adjusting your search keywords, day filter, or academic block selection.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                {filteredOpenBiddingSchedules.map((s) => {
                  const conflict = detectScheduleConflict(s, myAssignedSchedules);
                  const enrolledCount = studentSchedules.filter((ss) => ss.scheduleId === s.id).length;
                  const targetBlock = blocks.find((b) => b.id === s.blockId);

                  return (
                    <div
                      key={s.id}
                      className={`rounded-xl border p-4 space-y-3 transition-all shadow-xs ${
                        conflict.hasConflict
                          ? "bg-rose-50/30 border-rose-200 hover:border-rose-300"
                          : "bg-slate-50/70 border-slate-200 hover:border-blue-400"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-black text-blue-900 text-base">
                              {s.course?.code}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                              {s.section || "Section A"}
                            </span>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                            {s.course?.units || 3} Units
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-800 line-clamp-1 mt-0.5">
                          {s.course?.title}
                        </p>
                      </div>

                      <div className="rounded-lg bg-white p-2.5 border border-slate-200 text-xs space-y-1.5">
                        <div className="flex items-center gap-2 text-slate-700">
                          <Calendar className="w-3.5 h-3.5 text-blue-600" />
                          <span className="font-bold">{s.dayOfWeek}</span>
                          <span>• {s.startTime} – {s.endTime}</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-600 text-[11px]">
                          <span className="flex items-center gap-1.5">
                            <Building className="w-3.5 h-3.5 text-slate-400" />
                            <span>{s.room || "Audio-Visual Hall"}</span>
                          </span>
                          <span className="font-bold text-blue-900">
                            {enrolledCount} / {s.maxCapacity} Enrolled
                          </span>
                        </div>
                        {targetBlock && (
                          <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                            AY 2025-2026 • Block {targetBlock.blockNumber}
                          </div>
                        )}
                      </div>

                      {/* Conflict Guard Alert */}
                      {conflict.hasConflict ? (
                        <div className="p-2.5 rounded-lg bg-rose-100/80 border border-rose-300 text-rose-950 text-[11px] space-y-0.5">
                          <div className="flex items-center gap-1.5 font-bold text-rose-900">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                            <span>Schedule Conflict Detected</span>
                          </div>
                          <p className="text-rose-800 leading-tight">
                            Overlaps with <strong>{conflict.conflictingSchedule?.course?.code}</strong> ({conflict.conflictingSchedule?.dayOfWeek} {conflict.conflictingSchedule?.startTime}–{conflict.conflictingSchedule?.endTime}).
                          </p>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold px-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Eligible to Claim (No Timeslot Conflicts)</span>
                        </div>
                      )}

                      <button
                        onClick={() => handleClaimSchedule(s.id)}
                        disabled={conflict.hasConflict}
                        className={`w-full py-2 rounded-lg text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 ${
                          conflict.hasConflict
                            ? "bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300"
                            : "bg-blue-900 hover:bg-blue-800 text-white"
                        }`}
                      >
                        {conflict.hasConflict ? (
                          <>
                            <Lock className="w-3.5 h-3.5 text-slate-400" />
                            <span>Cannot Claim (Timeslot Conflict)</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                            <span>Claim Teaching Schedule</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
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

      {/* Subject Evaluation & Competency Justification Modal */}
      {evaluatingCourse && selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-blue-950 to-indigo-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-400 text-slate-950 font-black">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base leading-tight">
                    Course Accreditation &amp; Evaluation
                  </h3>
                  <p className="text-xs text-blue-200 mt-0.5">
                    {evaluatingCourse.code} • {evaluatingCourse.title} ({evaluatingCourse.units} Units)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEvaluatingCourse(null)}
                className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 text-xs">
              {/* Candidate Banner */}
              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
                    Assessing Candidate
                  </span>
                  <span className="font-black text-slate-900 text-sm">
                    {selectedCandidate.name}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-white text-blue-900 border border-blue-200">
                  {selectedCandidate.studentIdNumber || selectedCandidate.applicantEmail || "Candidate"}
                </span>
              </div>

              {/* Status Selector Tiles */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Accreditation Decision *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setEvalStatus("CREDITED")}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      evalStatus === "CREDITED"
                        ? "bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 font-black text-sm text-emerald-950">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Credit Subject (Waive)</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Grant course units based on verified competency, work portfolio, or previous TOR.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEvalStatus("TO_TAKE")}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      evalStatus === "TO_TAKE"
                        ? "bg-amber-50 border-amber-500 ring-2 ring-amber-500/20 shadow-xs"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 font-black text-sm text-amber-950">
                      <Clock className="w-4 h-4 text-amber-600" />
                      <span>Require Subject (To Take)</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Candidate must enroll and complete class sessions in PalSU modular blocks.
                    </p>
                  </button>
                </div>
              </div>

              {/* If CREDITED: Source, Grade, and Basis */}
              {evalStatus === "CREDITED" && (
                <>
                  {/* Credit Source */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      Credit Source *
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setEvalCreditSource("WORK_PORTFOLIO")}
                        className={`p-3 rounded-lg border text-left transition-all flex items-center gap-2 ${
                          evalCreditSource === "WORK_PORTFOLIO"
                            ? "bg-blue-50 border-blue-500 text-blue-950 font-bold shadow-2xs"
                            : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <Briefcase className="w-4 h-4 text-blue-700 shrink-0" />
                        <span>Work Experience Portfolio</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEvalCreditSource("PREVIOUS_TOR")}
                        className={`p-3 rounded-lg border text-left transition-all flex items-center gap-2 ${
                          evalCreditSource === "PREVIOUS_TOR"
                            ? "bg-indigo-50 border-indigo-500 text-indigo-950 font-bold shadow-2xs"
                            : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <FileText className="w-4 h-4 text-indigo-700 shrink-0" />
                        <span>Previous College TOR</span>
                      </button>
                    </div>
                  </div>

                  {/* Equivalent Grade */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      Equivalent Numerical Grade (Philippine Grading Scale) *
                    </label>
                    <select
                      value={evalGrade}
                      onChange={(e) => setEvalGrade(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xs"
                    >
                      {PHILIPPINE_GRADES.filter((g) => g.isPassing).map((g) => (
                        <option key={g.value} value={g.value}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-slate-500">
                      Official passing grade entered on the student's ETEEAP Certificate of Credit.
                    </p>
                  </div>

                  {/* Candidate Evidence Documents Quick Inspection Bar */}
                  <div className="space-y-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <FolderOpen className="w-3.5 h-3.5 text-blue-900" />
                        <span>Candidate Evidence Documents &amp; Credentials</span>
                      </label>
                      <span className="text-[10px] text-slate-500 font-medium">
                        Click document to inspect evidence while assessing
                      </span>
                    </div>

                    {candidateRequirements.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No requirement documents on file.</p>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {candidateRequirements.map((r) => {
                            const isApproved = r.status === "APPROVED";
                            return (
                              <button
                                key={r.id}
                                type="button"
                                onClick={() => setPreviewingDoc(r)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-950 border-slate-300 hover:border-blue-400 shadow-2xs"
                                title={`Inspect ${r.documentName}`}
                              >
                                <Eye className="w-3 h-3 text-blue-700 shrink-0" />
                                <span>{r.documentType.replace(/_/g, " ")}</span>
                                {isApproved ? (
                                  <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                ) : (
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Quick Citation Helpers */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/60 text-[11px]">
                          <span className="text-slate-500 font-semibold text-[10px] uppercase">
                            Insert Citation:
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const citation = "Accredited based on verified Certificate of Employment (COE) confirming 5+ years of relevant industry experience and verified duties in the field.";
                              setEvalBasis((prev) => (prev ? `${prev}\n\n${citation}` : citation));
                            }}
                            className="px-2 py-0.5 rounded bg-blue-100 hover:bg-blue-200 text-blue-900 font-bold text-[10px] transition-colors"
                          >
                            + Cite COE
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const citation = "Accredited based on official Transcript of Records (TOR) with earned passing collegiate grades in equivalent course outcomes.";
                              setEvalBasis((prev) => (prev ? `${prev}\n\n${citation}` : citation));
                            }}
                            className="px-2 py-0.5 rounded bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-bold text-[10px] transition-colors"
                          >
                            + Cite TOR
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const citation = "Accredited based on comprehensive Portfolio of Evidence, project deliverables, and verified professional certificates.";
                              setEvalBasis((prev) => (prev ? `${prev}\n\n${citation}` : citation));
                            }}
                            className="px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-[10px] transition-colors"
                          >
                            + Cite Portfolio
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Basis of Experience / Competency Justification */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      Basis of Experience / Competency Justification *
                    </label>
                    <textarea
                      rows={4}
                      value={evalBasis}
                      onChange={(e) => setEvalBasis(e.target.value)}
                      placeholder="Detail the candidate's specific work responsibilities, verified portfolios, industry certifications, years in role, or past academic achievements that demonstrate mastery of course outcomes..."
                      className="w-full p-3 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <div className="rounded-lg bg-amber-50 p-2.5 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>
                        This justification becomes part of the permanent ETEEAP Accreditation Portfolio and is audited by CHED.
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* If TO_TAKE: Optional Curricular Guidance */}
              {evalStatus === "TO_TAKE" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    Curricular Guidance &amp; Enrollment Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={evalBasis}
                    onChange={(e) => setEvalBasis(e.target.value)}
                    placeholder="Provide specific instructions or modular topics the candidate should prioritize when enrolling in this class..."
                    className="w-full p-3 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEvaluatingCourse(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-white text-xs font-bold transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAssessment}
                disabled={savingEvaluation}
                className="px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                <Save className="w-4 h-4 text-amber-400" />
                <span>
                  {savingEvaluation
                    ? "Saving Assessment..."
                    : evalStatus === "CREDITED"
                    ? "Save & Credit Subject"
                    : "Save as To Be Taken"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assessor Candidate Document & Evidence Dossier Viewer Modal */}
      {previewingDoc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-150">
          <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200 bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-base text-white line-clamp-1">
                      {ETEEAP_10_REQUIREMENTS.find((r) => r.type === previewingDoc.documentType)?.title ||
                        previewingDoc.documentType.replace(/_/g, " ")}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black tracking-wider uppercase ${
                        previewingDoc.status === "APPROVED"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                          : previewingDoc.status === "REJECTED"
                          ? "bg-rose-500/20 text-rose-300 border border-rose-400/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                      }`}
                    >
                      {previewingDoc.status === "APPROVED"
                        ? "CLEARED & VERIFIED"
                        : previewingDoc.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">
                    Candidate: <strong className="text-white">{selectedCandidate?.name || "Candidate"}</strong>
                    {selectedCandidate?.studentIdNumber && (
                      <span className="font-mono text-amber-300"> • ID: {selectedCandidate.studentIdNumber}</span>
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPreviewingDoc(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                title="Close viewer"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            {/* Verification Metadata Banner */}
            <div className="px-5 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-3 text-slate-600">
                <span className="flex items-center gap-1 font-mono font-bold text-slate-800">
                  <Paperclip className="w-3.5 h-3.5 text-blue-700" />
                  <span>{previewingDoc.documentName}</span>
                </span>
                <span>•</span>
                <span>
                  Uploaded:{" "}
                  <strong>
                    {previewingDoc.uploadedAt
                      ? new Date(previewingDoc.uploadedAt).toLocaleDateString()
                      : "Recently"}
                  </strong>
                </span>
                {previewingDoc.verifiedAt && (
                  <>
                    <span>•</span>
                    <span className="text-emerald-800 font-semibold">
                      Verified: {new Date(previewingDoc.verifiedAt).toLocaleDateString()}
                    </span>
                  </>
                )}
              </div>

              {previewingDoc.remarks && (
                <div className="text-[11px] text-slate-700 italic bg-white px-2.5 py-1 rounded-md border border-slate-300 max-w-md truncate">
                  <span className="font-bold text-slate-900 not-italic">Staff Note:</span> "{previewingDoc.remarks}"
                </div>
              )}
            </div>

            {/* Document Content Canvas */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-50 space-y-4">
              {previewingDoc.fileUrl.startsWith("data:image/") ? (
                <div className="flex justify-center p-2 bg-white rounded-xl border border-slate-200 shadow-sm">
                  <img
                    src={previewingDoc.fileUrl}
                    alt={previewingDoc.documentName}
                    className="max-h-[60vh] object-contain rounded-lg"
                  />
                </div>
              ) : previewingDoc.fileUrl.startsWith("data:application/pdf") ? (
                <iframe
                  src={previewingDoc.fileUrl}
                  className="w-full h-[62vh] rounded-xl border border-slate-200 shadow-sm bg-white"
                  title="PDF Preview"
                />
              ) : (
                /* Authentic PalSU ETEEAP Certified Evidence Document Dossier View */
                <div className="rounded-2xl border border-slate-300 bg-white shadow-sm p-6 sm:p-8 space-y-6 max-w-3xl mx-auto">
                  {/* Institutional Header */}
                  <div className="border-b-2 border-blue-900 pb-4 text-center space-y-1">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                      Republic of the Philippines
                    </p>
                    <h3 className="text-lg font-black text-blue-950 uppercase tracking-wide">
                      Palawan State University
                    </h3>
                    <p className="text-xs font-semibold text-slate-600">
                      Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)
                    </p>
                    <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider pt-0.5">
                      ETEEAP Center of Excellence • Faculty Assessor Credential Inspection
                    </p>
                  </div>

                  {/* Certified Dossier Stamp */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Official Evidence Verification Record
                      </span>
                      <h4 className="text-base font-black text-slate-900">
                        {ETEEAP_10_REQUIREMENTS.find((r) => r.type === previewingDoc.documentType)?.title ||
                          previewingDoc.documentType}
                      </h4>
                      <p className="text-xs text-slate-600">
                        {ETEEAP_10_REQUIREMENTS.find((r) => r.type === previewingDoc.documentType)?.description}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border ${
                          previewingDoc.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                            : previewingDoc.status === "REJECTED"
                            ? "bg-rose-100 text-rose-900 border-rose-300"
                            : "bg-amber-100 text-amber-900 border-amber-300"
                        }`}
                      >
                        <BadgeCheck className="w-4 h-4 text-emerald-700" />
                        <span>{previewingDoc.status === "APPROVED" ? "VERIFIED VALID" : previewingDoc.status}</span>
                      </span>
                    </div>
                  </div>

                  {/* Candidate Profile Details */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-blue-50/40 border border-blue-100 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Candidate Name</span>
                      <strong className="text-slate-900">{selectedCandidate?.name}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Student ID</span>
                      <span className="font-mono font-bold text-blue-900">
                        {selectedCandidate?.studentIdNumber || "On File"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Degree Program</span>
                      <span className="font-bold text-slate-800">
                        {programs.find((p) => p.id === selectedCandidate?.programId)?.code ||
                          selectedCandidate?.programId?.toUpperCase() ||
                          "BSBA-HRM"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Audit Status</span>
                      <span className="font-bold text-emerald-800">
                        {selectedCandidate?.enrollmentStatus || "FOR_ASSESSMENT"}
                      </span>
                    </div>
                  </div>

                  {/* Contextual Application Data Preview if Available */}
                  {selectedCandidate?.applicationData && (
                    <div className="space-y-3 pt-2">
                      {/* Work Experiences for COE or Resume */}
                      {["COE_SERVICE_RECORD", "RESUME_CV"].includes(previewingDoc.documentType) &&
                        selectedCandidate.applicationData.workExperiences &&
                        selectedCandidate.applicationData.workExperiences.length > 0 && (
                          <div className="space-y-2">
                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                              <Briefcase className="w-4 h-4 text-blue-800" />
                              <span>Verified Employment History &amp; Professional Service Record</span>
                            </h5>
                            <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100 text-xs">
                              {selectedCandidate.applicationData.workExperiences.map((exp, idx) => (
                                <div key={idx} className="p-3 bg-white space-y-1">
                                  <div className="flex items-start justify-between">
                                    <span className="font-bold text-slate-900">{exp.designation}</span>
                                    <span className="text-[11px] font-semibold text-slate-500">
                                      {exp.fromDate && exp.toDate ? `${exp.fromDate} - ${exp.toDate}` : exp.fromDate || "Present"}
                                    </span>
                                  </div>
                                  <p className="text-slate-600 font-medium">{exp.companyNameAddress}</p>
                                  {exp.actualFunctions && (
                                    <p className="text-[11px] text-slate-500 italic mt-0.5">
                                      "{exp.actualFunctions}"
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* Formal Education for TOR/Diploma */}
                      {previewingDoc.documentType === "TOR_DIPLOMA" &&
                        selectedCandidate.applicationData.formalEducation &&
                        selectedCandidate.applicationData.formalEducation.length > 0 && (
                          <div className="space-y-2">
                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                              <GraduationCap className="w-4 h-4 text-blue-800" />
                              <span>Verified Formal Education Background (TOR)</span>
                            </h5>
                            <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100 text-xs">
                              {selectedCandidate.applicationData.formalEducation.map((edu, idx) => (
                                <div key={idx} className="p-3 bg-white space-y-1">
                                  <div className="flex items-start justify-between">
                                    <span className="font-bold text-slate-900">{edu.courseDegree}</span>
                                    <span className="text-[11px] font-semibold text-slate-500">{edu.inclusiveDates}</span>
                                  </div>
                                  <p className="text-slate-600">{edu.schoolNameAddress}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* Trainings & Seminars */}
                      {previewingDoc.documentType === "TRAININGS_SEMINARS" &&
                        selectedCandidate.applicationData.nonFormalEducation &&
                        selectedCandidate.applicationData.nonFormalEducation.length > 0 && (
                          <div className="space-y-2">
                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                              <Award className="w-4 h-4 text-blue-800" />
                              <span>Documented Non-Formal Trainings &amp; Professional Seminars</span>
                            </h5>
                            <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100 text-xs">
                              {selectedCandidate.applicationData.nonFormalEducation.map((trn, idx) => (
                                <div key={idx} className="p-3 bg-white space-y-1">
                                  <div className="flex items-start justify-between">
                                    <span className="font-bold text-slate-900">{trn.trainingTitle}</span>
                                    <span className="text-[11px] font-semibold text-slate-500">{trn.inclusiveDates}</span>
                                  </div>
                                  {trn.certificateTitle && (
                                    <p className="text-slate-600">{trn.certificateTitle}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* Portfolio of Evidence or Creative Works */}
                      {previewingDoc.documentType === "PORTFOLIO_OF_EVIDENCE" &&
                        selectedCandidate.applicationData.synthesisEssay && (
                          <div className="space-y-2">
                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                              <Sparkles className="w-4 h-4 text-blue-800" />
                              <span>Candidate Synthesis of Learning &amp; Portfolio Statement</span>
                            </h5>
                            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed italic">
                              "{selectedCandidate.applicationData.synthesisEssay}"
                            </div>
                          </div>
                        )}
                    </div>
                  )}

                  {/* Certified Authenticity Footer */}
                  <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span>Official Electronic Archive: </span>
                      <span className="font-mono text-slate-700 font-bold">{previewingDoc.fileUrl}</span>
                    </div>
                    <span className="text-slate-400">
                      Evaluated under CHED CMO No. 8, s. 2008
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {previewingDoc.fileUrl && (
                  <a
                    href={previewingDoc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                    <span>Open Raw Document File</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-600" />
                  <span>Print Dossier</span>
                </button>
              </div>

              {/* Document Paging Navigation */}
              <div className="flex items-center gap-2">
                {candidateRequirements.length > 1 && (
                  <div className="flex items-center gap-1 mr-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        const currentIndex = candidateRequirements.findIndex((r) => r.id === previewingDoc.id);
                        const prevIndex = (currentIndex - 1 + candidateRequirements.length) % candidateRequirements.length;
                        setPreviewingDoc(candidateRequirements[prevIndex]);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold"
                    >
                      ← Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const currentIndex = candidateRequirements.findIndex((r) => r.id === previewingDoc.id);
                        const nextIndex = (currentIndex + 1) % candidateRequirements.length;
                        setPreviewingDoc(candidateRequirements[nextIndex]);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold"
                    >
                      Next →
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setPreviewingDoc(null)}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm"
                >
                  Close Viewer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Candidate Full Application Form Modal */}
      <PrintableApplicationModal
        isOpen={!!viewingApplicantForm}
        onClose={() => setViewingApplicantForm(null)}
        data={viewingApplicantForm?.applicationData || null}
        applicantEmail={viewingApplicantForm?.applicantEmail || viewingApplicantForm?.email}
        submissionDate={viewingApplicantForm?.createdAt}
      />

      {/* Printable Weekly Schedule Modal (Sunday to Saturday) */}
      <PrintableWeeklyScheduleModal
        isOpen={showWeeklyScheduleModal}
        onClose={() => setShowWeeklyScheduleModal(false)}
        user={currentUser}
        role="TEACHER"
        schedules={schedules}
        blocks={blocks}
        programs={programs}
      />
    </div>
  );
}
