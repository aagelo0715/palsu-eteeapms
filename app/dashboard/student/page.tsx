"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  User,
  Course,
  Schedule,
  ApplicationRequirement,
  SubjectAssessment,
  StudentSchedule,
  SubjectBlock,
  Program,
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
  Briefcase,
  ArrowRight,
  Award,
  Video,
  ExternalLink,
  Printer,
  BookOpen,
  Search,
  Filter,
  Check,
  CheckSquare,
  BarChart3,
  RotateCcw,
  UserCheck,
  ShieldAlert,
  ChevronRight,
  Info,
  ListOrdered,
  LayoutDashboard,
  Eye,
} from "lucide-react";
import PrintableWeeklyScheduleModal from "@/components/PrintableWeeklyScheduleModal";

const DAYS_OF_WEEK_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function StudentDashboardPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [blocks, setBlocks] = useState<SubjectBlock[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [requirements, setRequirements] = useState<ApplicationRequirement[]>([]);
  const [assessments, setAssessments] = useState<SubjectAssessment[]>([]);
  const [studentSchedules, setStudentSchedules] = useState<
    (StudentSchedule & { schedule?: Schedule })[]
  >([]);
  const [loading, setLoading] = useState(true);

  // Tab navigation: 'overview' | 'roadmap' | 'schedules' | 'my-classes' | 'requirements'
  const [activeTab, setActiveTab] = useState<
    "overview" | "roadmap" | "schedules" | "my-classes" | "requirements"
  >("overview");

  // Curriculum checklist filters
  const [curriculumSearch, setCurriculumSearch] = useState("");
  const [curriculumStatusFilter, setCurriculumStatusFilter] = useState<
    "ALL" | "CREDITED" | "PASSED" | "ENROLLED" | "REMAINING"
  >("ALL");
  const [curriculumYearFilter, setCurriculumYearFilter] = useState<string>("ALL");
  const [curriculumDisplayMode, setCurriculumDisplayMode] = useState<"TABLE" | "CARDS">("TABLE");

  // Modals state
  const [showAccreditedModal, setShowAccreditedModal] = useState(false);
  const [showWeeklyScheduleModal, setShowWeeklyScheduleModal] = useState(false);

  // Upload document modal state
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null);
  const [uploadFileName, setUploadFileName] = useState("");
  const [uploadSubmitting, setUploadSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewingDoc, setPreviewingDoc] = useState<ApplicationRequirement | null>(null);

  // Registering schedule state
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [confirmingSchedule, setConfirmingSchedule] = useState<Schedule | null>(null);

  // Synchronize hash with activeTab
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === "requirements") setActiveTab("requirements");
      else if (hash === "roadmap") setActiveTab("roadmap");
      else if (hash === "selector" || hash === "schedules") setActiveTab("schedules");
      else if (hash === "my-classes" || hash === "classes") setActiveTab("my-classes");
      else if (hash === "overview") setActiveTab("overview");
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  const fetchData = async () => {
    try {
      const uRes = await fetch("/api/auth/session");
      const uData = await uRes.json();
      const student = uData.user;
      if (student) setCurrentUser(student);

      const studentId = student?.id;
      const [cRes, sRes, rRes, aRes, ssRes, bRes, pRes] = await Promise.all([
        fetch("/api/courses?programId=" + (student?.programId || "prog_hrm")),
        fetch("/api/schedules"),
        fetch(studentId ? `/api/requirements?studentId=${studentId}` : "/api/requirements"),
        fetch(studentId ? `/api/assessments?studentId=${studentId}` : "/api/assessments"),
        fetch(studentId ? `/api/enrollments?studentId=${studentId}` : "/api/enrollments"),
        fetch("/api/blocks"),
        fetch("/api/programs"),
      ]);

      const [cData, sData, rData, aData, ssData, bData, pData] = await Promise.all([
        cRes.json(),
        sRes.json(),
        rRes.json(),
        aRes.json(),
        ssRes.json(),
        bRes.json(),
        pRes.json(),
      ]);

      if (cData.courses) setCourses(cData.courses);
      if (sData.schedules) setSchedules(sData.schedules);
      if (rData.requirements) setRequirements(rData.requirements);
      if (aData.assessments) setAssessments(aData.assessments);
      if (ssData.enrollments) setStudentSchedules(ssData.enrollments);
      if (bData.blocks) setBlocks(bData.blocks);
      if (pData.programs) setPrograms(pData.programs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle file selection and read as data URL
  const handleFileChange = (file: File) => {
    if (file.size > 25 * 1024 * 1024) {
      setFeedback({
        type: "error",
        msg: "File size exceeds 25MB limit. Please upload a smaller document.",
      });
      return;
    }
    setSelectedFile(file);
    setUploadFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      setFileDataUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle Document Upload
  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !uploadingDocType) return;
    setUploadSubmitting(true);
    try {
      const finalFileName =
        uploadFileName.trim() ||
        selectedFile?.name ||
        `${uploadingDocType}_Submission.pdf`;
      const finalFileUrl =
        fileDataUrl || `/uploads/${currentUser.id}/${uploadingDocType.toLowerCase()}.pdf`;

      const res = await fetch("/api/requirements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: currentUser.id,
          documentType: uploadingDocType,
          documentName: finalFileName,
          fileUrl: finalFileUrl,
        }),
      });
      const data = await res.json();
      if (res.ok && data.requirement) {
        setRequirements((prev) => {
          const index = prev.findIndex(
            (r) => r.studentId === currentUser.id && r.documentType === uploadingDocType
          );
          if (index >= 0) {
            const copy = [...prev];
            copy[index] = data.requirement;
            return copy;
          }
          return [...prev, data.requirement];
        });
        setUploadingDocType(null);
        setUploadFileName("");
        setSelectedFile(null);
        setFileDataUrl("");
        setFeedback({
          type: "success",
          msg: `Document "${finalFileName}" successfully submitted for Office Staff verification!`,
        });
      } else {
        setFeedback({
          type: "error",
          msg: data.error || "Failed to submit document.",
        });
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
    if (currentUser.enrollmentStatus !== "ENROLLED") {
      setFeedback({
        type: "error",
        msg: `Schedule selection is locked. Only officially ENROLLED students can select class schedules. Current status: ${currentUser.enrollmentStatus || "APPLICANT"}.`,
      });
      return;
    }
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
  const activeEnrolledSchedules = useMemo(() => {
    return studentSchedules
      .map((ss) => ss.schedule)
      .filter((s): s is Schedule => !!s);
  }, [studentSchedules]);

  // Filter requirements strictly for current student
  const studentRequirements = useMemo(() => {
    return requirements.filter(
      (r) => !currentUser || r.studentId === currentUser.id
    );
  }, [requirements, currentUser]);

  // Stats calculation - capped strictly at 10 max
  const approvedDocs = useMemo(() => {
    return Math.min(
      studentRequirements.filter((r) => r.status === "APPROVED").length,
      10
    );
  }, [studentRequirements]);

  // Accredited Courses & Units Calculation
  const creditedAssessments = useMemo(() => {
    return assessments.filter(
      (a) => a.status === "CREDITED" && (!currentUser || a.studentId === currentUser.id)
    );
  }, [assessments, currentUser]);

  const creditedAssessmentsWithCourse = useMemo(() => {
    return creditedAssessments.map((a) => {
      const course = courses.find((c) => c.id === a.courseId) || a.course;
      const units = course?.units || 3;
      const isTor =
        a.creditSource === "PREVIOUS_TOR" ||
        ((a.basisExperience || "") + " " + (course?.code || "")).toLowerCase().includes("tor") ||
        ((a.basisExperience || "") + " " + (course?.code || "")).toLowerCase().includes("transcript");
      const creditType: "PREVIOUS_TOR" | "WORK_PORTFOLIO" = isTor ? "PREVIOUS_TOR" : "WORK_PORTFOLIO";
      return {
        ...a,
        course,
        units,
        creditType,
      };
    });
  }, [creditedAssessments, courses]);

  const totalCreditedUnits = useMemo(() => {
    return creditedAssessmentsWithCourse.reduce((sum, item) => sum + item.units, 0);
  }, [creditedAssessmentsWithCourse]);

  const workPortfolioItems = useMemo(() => {
    return creditedAssessmentsWithCourse.filter((item) => item.creditType === "WORK_PORTFOLIO");
  }, [creditedAssessmentsWithCourse]);

  const torItems = useMemo(() => {
    return creditedAssessmentsWithCourse.filter((item) => item.creditType === "PREVIOUS_TOR");
  }, [creditedAssessmentsWithCourse]);

  const workPortfolioUnits = useMemo(() => {
    return workPortfolioItems.reduce((sum, item) => sum + item.units, 0);
  }, [workPortfolioItems]);

  const torUnits = useMemo(() => {
    return torItems.reduce((sum, item) => sum + item.units, 0);
  }, [torItems]);

  const creditedUnits = totalCreditedUnits;
  const isOfficiallyEnrolled = currentUser?.enrollmentStatus === "ENROLLED";

  // Active Program Resolution
  const studentProgram = useMemo(() => {
    return (
      programs.find((p) => p.id === currentUser?.programId) ||
      programs.find((p) => p.id === "prog_hrm") ||
      programs[0]
    );
  }, [programs, currentUser]);

  const totalProgramUnits = useMemo(() => {
    return studentProgram?.totalUnits || courses.reduce((sum, c) => sum + (c.units || 0), 0) || 146;
  }, [studentProgram, courses]);

  // Passed Units calculation
  const passedEnrollments = useMemo(() => {
    return studentSchedules.filter((ss) => ss.passed === true);
  }, [studentSchedules]);

  const passedUnits = useMemo(() => {
    return passedEnrollments.reduce((sum, ss) => {
      const c = courses.find((course) => course.id === ss.schedule?.courseId) || ss.schedule?.course;
      return sum + (c?.units || 3);
    }, 0);
  }, [passedEnrollments, courses]);

  // Active Enrolled Units (in progress, not yet passed)
  const activeEnrollments = useMemo(() => {
    return studentSchedules.filter((ss) => !ss.passed);
  }, [studentSchedules]);

  const enrolledUnits = useMemo(() => {
    return activeEnrollments.reduce((sum, ss) => {
      const c = courses.find((course) => course.id === ss.schedule?.courseId) || ss.schedule?.course;
      return sum + (c?.units || 3);
    }, 0);
  }, [activeEnrollments, courses]);

  // Earned Units (Credited + Passed)
  const earnedUnits = totalCreditedUnits + passedUnits;

  // Remaining Units to Graduate
  const remainingUnits = Math.max(0, totalProgramUnits - earnedUnits);

  // Overall Completion Rate (%)
  const completionRate = totalProgramUnits > 0
    ? Math.min(100, Math.round((earnedUnits / totalProgramUnits) * 100))
    : 0;

  // Subjects that the student actually needs to take:
  // ONLY curriculum courses that are NOT credited in assessments and NOT passed
  const subjectsToTake = useMemo(() => {
    return courses.filter((c) => {
      const asm = assessments.find(
        (a) => a.courseId === c.id && (!currentUser || a.studentId === currentUser.id)
      );
      const enrollment = studentSchedules.find(
        (ss) => ss.schedule?.courseId === c.id && (!currentUser || ss.studentId === currentUser.id)
      );
      const isCredited = asm?.status === "CREDITED";
      const isPassed = !!enrollment?.passed;
      return !isCredited && !isPassed;
    });
  }, [courses, assessments, studentSchedules, currentUser]);

  const subjectsToTakeIds = useMemo(() => {
    return new Set(subjectsToTake.map((c) => c.id));
  }, [subjectsToTake]);

  const totalUnitsToTake = useMemo(() => {
    return subjectsToTake.reduce((sum, c) => sum + (c.units || 0), 0);
  }, [subjectsToTake]);

  // Available Schedules in Selector: ONLY schedules for subjects that the student needs to take
  const availableSchedules = useMemo(() => {
    return schedules.filter((sched) => subjectsToTakeIds.has(sched.courseId));
  }, [schedules, subjectsToTakeIds]);

  // Filtered Curriculum Courses for Checklist Matrix
  const filteredCurriculumCourses = useMemo(() => {
    return courses.filter((c) => {
      const asm = assessments.find(
        (a) => a.courseId === c.id && (!currentUser || a.studentId === currentUser.id)
      );
      const enrollment = studentSchedules.find(
        (ss) => ss.schedule?.courseId === c.id && (!currentUser || ss.studentId === currentUser.id)
      );
      const isCredited = asm?.status === "CREDITED";
      const isPassed = !!enrollment?.passed;
      const isEnrolled = !!enrollment && !enrollment.passed;

      // Status filter
      if (curriculumStatusFilter === "CREDITED" && !isCredited) return false;
      if (curriculumStatusFilter === "PASSED" && !isPassed) return false;
      if (curriculumStatusFilter === "ENROLLED" && !isEnrolled) return false;
      if (curriculumStatusFilter === "REMAINING" && (isCredited || isPassed || isEnrolled)) return false;

      // Year Level filter
      if (curriculumYearFilter !== "ALL" && c.yearLevel !== curriculumYearFilter) {
        return false;
      }

      // Search keyword
      if (curriculumSearch.trim()) {
        const q = curriculumSearch.toLowerCase().trim();
        const codeMatch = c.code.toLowerCase().includes(q);
        const titleMatch = c.title.toLowerCase().includes(q);
        if (!codeMatch && !titleMatch) return false;
      }

      return true;
    });
  }, [courses, assessments, studentSchedules, currentUser, curriculumStatusFilter, curriculumYearFilter, curriculumSearch]);

  // Stepper Stage Status Evaluation
  const onboardingSteps = useMemo(() => {
    // Stage 1: Document Checklist
    const isStep1Done = approvedDocs === 10;
    const isStep1InProgress = studentRequirements.length > 0 && !isStep1Done;

    // Stage 2: Initial Interview
    const isStep2Done = [
      "FOR_ASSESSMENT",
      "ASSESSMENT",
      "COR_PAYMENT_PENDING",
      "ENROLLED",
      "GRADUATED",
    ].includes(currentUser?.enrollmentStatus || "");
    const isStep2Scheduled = !isStep2Done && !!currentUser?.interviewDate;
    const isStep2InQueue = !isStep2Done && !isStep2Scheduled && isStep1Done;

    // Stage 3: Competency Assessment
    const isStep3Done =
      creditedUnits > 0 ||
      ["COR_PAYMENT_PENDING", "ENROLLED", "GRADUATED"].includes(currentUser?.enrollmentStatus || "");
    const isStep3Evaluating = !isStep3Done && !!currentUser?.assignedAssessor;
    const isStep3PendingAssessor =
      !isStep3Done && !isStep3Evaluating && currentUser?.enrollmentStatus === "FOR_ASSESSMENT";

    // Stage 4: Official Enrollment
    const isStep4Done = currentUser?.enrollmentStatus === "ENROLLED";
    const isStep4Pending = currentUser?.enrollmentStatus === "COR_PAYMENT_PENDING";

    return [
      {
        id: "step1",
        number: 1,
        title: "10-Point CHED Documents",
        subtitle: `${approvedDocs}/10 Approved by Staff`,
        isCompleted: isStep1Done,
        isActive: !isStep1Done,
        statusText: isStep1Done ? "COMPLETED" : isStep1InProgress ? "IN REVIEW" : "PENDING",
        badgeClass: isStep1Done
          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
          : isStep1InProgress
          ? "bg-amber-100 text-amber-800 border-amber-300"
          : "bg-slate-100 text-slate-600 border-slate-200",
        actionText: "Upload Documents",
        actionTab: "requirements" as const,
      },
      {
        id: "step2",
        number: 2,
        title: "Preliminary Interview",
        subtitle: isStep2Done
          ? "Screening Interview Cleared"
          : currentUser?.interviewDate
          ? `${currentUser.interviewDate} ${currentUser.interviewTime || ""}`
          : isStep1Done
          ? "Awaiting Director Schedule"
          : "Locked (Requires 10/10 Documents)",
        isCompleted: isStep2Done,
        isActive: !isStep2Done && isStep1Done,
        statusText: isStep2Done
          ? "CLEARED"
          : isStep2Scheduled
          ? "CONFIRMED"
          : isStep2InQueue
          ? "IN QUEUE"
          : "LOCKED",
        badgeClass: isStep2Done
          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
          : isStep2Scheduled
          ? "bg-amber-100 text-amber-800 border-amber-300"
          : isStep2InQueue
          ? "bg-blue-100 text-blue-800 border-blue-300"
          : "bg-slate-100 text-slate-500 border-slate-200",
        actionText: "Interview Details",
        actionTab: "overview" as const,
      },
      {
        id: "step3",
        number: 3,
        title: "Prior Learning Crediting",
        subtitle: isStep3Done
          ? `${creditedUnits} Units Credited (PLA/TOR)`
          : currentUser?.assignedAssessor
          ? `Assessor: ${currentUser.assignedAssessor.name}`
          : "Awaiting Assessor Allocation",
        isCompleted: isStep3Done,
        isActive: !isStep3Done && isStep2Done,
        statusText: isStep3Done
          ? "ACCREDITED"
          : isStep3Evaluating
          ? "EVALUATING"
          : isStep3PendingAssessor
          ? "PENDING ASSESSOR"
          : "LOCKED",
        badgeClass: isStep3Done
          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
          : isStep3Evaluating
          ? "bg-purple-100 text-purple-800 border-purple-300"
          : isStep3PendingAssessor
          ? "bg-amber-100 text-amber-800 border-amber-300"
          : "bg-slate-100 text-slate-500 border-slate-200",
        actionText: "View Accredited Units",
        actionTab: "roadmap" as const,
      },
      {
        id: "step4",
        number: 4,
        title: "Official Enrollment & COR",
        subtitle: isStep4Done
          ? `ID: ${currentUser?.studentIdNumber || "Active Enrollee"}`
          : isStep4Pending
          ? "Payment Verification Pending"
          : "Awaiting Assessment Clearance",
        isCompleted: isStep4Done,
        isActive: !isStep4Done && isStep3Done,
        statusText: isStep4Done
          ? "OFFICIALLY ENROLLED"
          : isStep4Pending
          ? "PROCESSING"
          : "LOCKED",
        badgeClass: isStep4Done
          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
          : isStep4Pending
          ? "bg-amber-100 text-amber-800 border-amber-300"
          : "bg-slate-100 text-slate-500 border-slate-200",
        actionText: "Modular Registration",
        actionTab: "schedules" as const,
      },
    ];
  }, [
    approvedDocs,
    studentRequirements.length,
    currentUser?.enrollmentStatus,
    currentUser?.interviewDate,
    currentUser?.interviewTime,
    currentUser?.assignedAssessor,
    currentUser?.studentIdNumber,
    creditedUnits,
  ]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl psu-gradient p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold mb-2">
              <img src="/palsu-logo.png" alt="PalSU" className="w-4 h-4 object-contain" />
              <span>PalSU ETEEAP Candidate Academic Portal</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {currentUser?.name || "Juan Dela Cruz"}
            </h1>
            <p className="text-blue-100/80 text-sm mt-1 max-w-2xl leading-relaxed">
              <strong>{studentProgram?.title || "Degree Program"}</strong> ({totalProgramUnits} Units Required) • PalSU BOR Res. No. 62, s. 2019
            </p>
            {currentUser?.studentIdNumber && (
              <div className="mt-2 inline-flex items-center gap-2 px-2.5 py-0.5 rounded-md bg-blue-950/60 border border-blue-400/40 text-xs font-mono text-amber-300">
                <span>Official Student ID:</span>
                <span className="font-bold">{currentUser.studentIdNumber}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-black shadow-md border ${
                currentUser?.enrollmentStatus === "ENROLLED"
                  ? "bg-emerald-500 text-slate-950 border-emerald-400"
                  : currentUser?.enrollmentStatus === "APPLICANT"
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-blue-400 text-slate-950 border-blue-300"
              }`}
            >
              {currentUser?.enrollmentStatus === "ENROLLED"
                ? "OFFICIALLY ENROLLED"
                : currentUser?.enrollmentStatus === "APPLICANT"
                ? "CANDIDATE APPLICANT"
                : currentUser?.enrollmentStatus || "ETEEAP CANDIDATE"}
            </span>

            <button
              onClick={() => setShowWeeklyScheduleModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all shadow-xs"
              title="Print official weekly class schedule"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Schedule</span>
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

      {/* SEGMENTED NAVIGATION PILLS */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto pb-1">
        {[
          { id: "overview", label: "Onboarding & Progress", icon: LayoutDashboard },
          {
            id: "roadmap",
            label: `Curriculum Checklist (${earnedUnits}/${totalProgramUnits}u)`,
            icon: Layers,
            badge: `${completionRate}%`,
          },
          {
            id: "schedules",
            label: `Modular Registration (${availableSchedules.length})`,
            icon: Calendar,
          },
          {
            id: "my-classes",
            label: `Enrolled Classes (${studentSchedules.length})`,
            icon: CheckCircle2,
          },
          {
            id: "requirements",
            label: `10-Point CHED Hub (${approvedDocs}/10)`,
            icon: FileText,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                if (typeof window !== "undefined") {
                  window.location.hash = tab.id;
                }
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all border whitespace-nowrap ${
                isActive
                  ? "bg-blue-900 text-white border-blue-900 shadow-sm"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-amber-400" : "text-slate-400"}`} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  isActive ? "bg-amber-400 text-slate-950" : "bg-blue-100 text-blue-900"
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* 4-STAGE APPLICATION & ONBOARDING PROGRESS TRACKER STEPPER       */}
      {/* ============================================================== */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <ListOrdered className="w-5 h-5 text-blue-900" />
              <span>Candidate Application &amp; Onboarding Progress Tracker</span>
            </h3>
            <p className="text-xs text-slate-500">
              Complete the four regulatory phases of PalSU ETEEAP from 10-point CHED document intake to official matriculation.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200 self-start sm:self-auto">
            Stage {onboardingSteps.filter((s) => s.isCompleted).length} of 4 Cleared
          </span>
        </div>

        {/* Stepper Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {onboardingSteps.map((step) => {
            return (
              <div
                key={step.id}
                className={`rounded-xl border p-4 space-y-2.5 transition-all flex flex-col justify-between ${
                  step.isCompleted
                    ? "bg-emerald-50/50 border-emerald-300 shadow-2xs"
                    : step.isActive
                    ? "bg-blue-50/40 border-blue-300 ring-2 ring-blue-500/20 shadow-xs"
                    : "bg-slate-50/70 border-slate-200 opacity-75"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                          step.isCompleted
                            ? "bg-emerald-600 text-white"
                            : step.isActive
                            ? "bg-blue-900 text-amber-400"
                            : "bg-slate-300 text-slate-700"
                        }`}
                      >
                        {step.isCompleted ? <Check className="w-3.5 h-3.5" /> : step.number}
                      </div>
                      <span className="text-xs font-black text-slate-900">
                        {step.title}
                      </span>
                    </div>

                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${step.badgeClass}`}>
                      {step.statusText}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-slate-600 line-clamp-2">
                    {step.subtitle}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setActiveTab(step.actionTab);
                      if (typeof window !== "undefined") {
                        window.location.hash = step.actionTab;
                      }
                    }}
                    className={`text-[11px] font-bold flex items-center gap-1 transition-all ${
                      step.isCompleted
                        ? "text-emerald-700 hover:text-emerald-900"
                        : step.isActive
                        ? "text-blue-900 hover:text-blue-950 font-black underline"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <span>{step.actionText}</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB: OVERVIEW & EXECUTIVE WORKLOAD METRICS                      */}
      {/* ============================================================== */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Candidate Status Alert: FOR_INTERVIEW */}
          {currentUser?.enrollmentStatus === "FOR_INTERVIEW" && (
            <div className="rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50/50 p-5 shadow-sm text-slate-800">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950 font-black shrink-0 shadow-xs">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-200 text-amber-950 border border-amber-300">
                        STAGE 2: INITIAL INTERVIEW
                      </span>
                      <span className="text-xs text-amber-800 font-bold">
                        10/10 CHED Documents Approved
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900">
                      {currentUser.interviewDate
                        ? "Candidate Initial Interview Scheduled"
                        : "Initial Interview Pending Director Schedule"}
                    </h3>
                    <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                      Congratulations! All 10 CHED admission requirements have been fully verified and approved by the ETEEAP Office Staff. The ETEEAP Director conducts the preliminary screening interview prior to assigning your Faculty Assessor.
                    </p>
                  </div>
                </div>

                {currentUser.interviewDate ? (
                  <div className="rounded-xl bg-white p-3.5 border border-amber-200 shadow-xs text-xs space-y-1 shrink-0 min-w-64">
                    <div className="flex items-center justify-between font-bold text-amber-950 border-b border-slate-100 pb-1">
                      <span>Interview Schedule</span>
                      <span className="text-emerald-700 font-black">Confirmed</span>
                    </div>
                    <div className="text-slate-700">
                      <span className="font-semibold text-slate-900">{currentUser.interviewDate}</span>
                      {currentUser.interviewTime && <span> • {currentUser.interviewTime}</span>}
                    </div>
                    <div className="text-slate-500 text-[11px]">
                      Venue: <span className="font-semibold text-slate-800">{currentUser.interviewVenue || "PalSU ETEEAP Center"}</span>
                    </div>
                    {currentUser.interviewNotes && (
                      <div className="text-[11px] text-amber-900 italic pt-1 border-t border-slate-100">
                        "{currentUser.interviewNotes}"
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl bg-amber-100/70 p-3 border border-amber-300 text-xs text-amber-900 font-semibold shrink-0">
                    Awaiting Director Schedule Confirmation
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Candidate Status Alert: FOR_ASSESSMENT */}
          {currentUser?.enrollmentStatus === "FOR_ASSESSMENT" && (
            <div className="rounded-xl border border-blue-300 bg-gradient-to-r from-blue-50 to-indigo-50/50 p-5 shadow-sm text-slate-800">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-blue-900 text-amber-400 font-black shrink-0 shadow-xs">
                    <Award className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-200 text-blue-950 border border-blue-300">
                        STAGE 3: ACCREDITATION &amp; ASSESSMENT
                      </span>
                      <span className="text-xs text-blue-800 font-bold">
                        Interview Completed
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900">
                      Under Faculty Competency Evaluation &amp; Subject Crediting
                    </h3>
                    <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                      Your initial interview has been completed and the ETEEAP Director has assigned a specialized Faculty Assessor to evaluate your portfolio, work experience, and prior academic records for degree subject crediting.
                    </p>
                  </div>
                </div>

                {currentUser.assignedAssessor && (
                  <div className="rounded-xl bg-white p-3.5 border border-blue-200 shadow-xs text-xs space-y-1 shrink-0 min-w-64">
                    <div className="flex items-center justify-between font-bold text-blue-950 border-b border-slate-100 pb-1">
                      <span>Assigned Faculty Assessor</span>
                      <span className="text-blue-700 font-black">Active</span>
                    </div>
                    <div className="font-bold text-slate-900">
                      {currentUser.assignedAssessor.name}
                    </div>
                    <div className="text-slate-500 text-[11px]">
                      {currentUser.assignedAssessor.department || "Faculty Subject Specialist"}
                    </div>
                    <div className="text-[11px] text-emerald-700 font-semibold pt-1 border-t border-slate-100 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Evaluating curriculum equivalency matrix</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Academic Units KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Curriculum Total</span>
                <BookOpen className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl font-black text-slate-900">
                {totalProgramUnits} <span className="text-sm font-semibold text-slate-400">Units</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Official PalSU {studentProgram?.code} Degree Requirement
              </p>
            </div>

            <div
              onClick={() => {
                setActiveTab("roadmap");
                setShowAccreditedModal(true);
              }}
              className="rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/60 p-4 shadow-sm space-y-1 cursor-pointer transition-all"
            >
              <div className="flex items-center justify-between text-emerald-800">
                <span className="text-xs font-bold uppercase tracking-wider">Credited Units</span>
                <BadgeCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-900">
                {totalCreditedUnits} <span className="text-sm font-semibold text-emerald-700">Units</span>
              </div>
              <p className="text-[11px] text-emerald-800 font-semibold">
                {workPortfolioUnits}u Portfolio + {torUnits}u TOR →
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-blue-800">
                <span className="text-xs font-bold uppercase tracking-wider">Passed Units</span>
                <Award className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl font-black text-blue-900">
                {passedUnits} <span className="text-sm font-semibold text-blue-700">Units</span>
              </div>
              <p className="text-[11px] text-blue-700">
                Completed modular coursework
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-amber-800">
                <span className="text-xs font-bold uppercase tracking-wider">Active Enrolled</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-black text-amber-900">
                {enrolledUnits} <span className="text-sm font-semibold text-amber-700">Units</span>
              </div>
              <p className="text-[11px] text-amber-800">
                {studentSchedules.length} enrolled modular classes
              </p>
            </div>

            <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-4 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-purple-800">
                <span className="text-xs font-bold uppercase tracking-wider">Remaining Units</span>
                <GraduationCap className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-2xl font-black text-purple-900">
                {remainingUnits} <span className="text-sm font-semibold text-purple-700">Units</span>
              </div>
              <p className="text-[11px] text-purple-700 font-semibold">
                {completionRate}% Degree Completed
              </p>
            </div>
          </div>

          {/* Visual Degree Progress Bar */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-sm text-slate-900">
                  Accelerated Degree Completion Meter
                </h4>
                <p className="text-xs text-slate-500">
                  {earnedUnits} earned units of {totalProgramUnits} total required ({completionRate}% completed)
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-emerald-800">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  <span>Credited: {totalCreditedUnits}u</span>
                </span>
                <span className="flex items-center gap-1.5 text-blue-800">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span>Passed: {passedUnits}u</span>
                </span>
                <span className="flex items-center gap-1.5 text-amber-800">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>Enrolled: {enrolledUnits}u</span>
                </span>
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span>Remaining: {remainingUnits}u</span>
                </span>
              </div>
            </div>

            {/* Segmented Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-3 flex overflow-hidden">
              <div
                className="bg-emerald-600 h-3 transition-all"
                style={{ width: `${(totalCreditedUnits / totalProgramUnits) * 100}%` }}
                title={`Credited: ${totalCreditedUnits} Units`}
              />
              <div
                className="bg-blue-600 h-3 transition-all"
                style={{ width: `${(passedUnits / totalProgramUnits) * 100}%` }}
                title={`Passed: ${passedUnits} Units`}
              />
              <div
                className="bg-amber-500 h-3 transition-all"
                style={{ width: `${(enrolledUnits / totalProgramUnits) * 100}%` }}
                title={`Enrolled: ${enrolledUnits} Units`}
              />
            </div>
          </div>

          {/* Interactive Weekly Class Timetable Preview */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-900" />
                  <span>Weekly Modular Class Timetable</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Overview of your enrolled classes and Google Classroom links for the active academic term.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowWeeklyScheduleModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-bold shadow-xs hover:bg-blue-800 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Schedule Form</span>
                </button>
              </div>
            </div>

            {studentSchedules.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-2">
                <Clock className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="font-bold text-slate-800 text-sm">No Class Schedules Registered Yet</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {isOfficiallyEnrolled
                    ? "Head over to the Schedule Selector tab to choose your modular classes."
                    : "Complete your 10 CHED requirements, interview, and assessment to enroll in classes."}
                </p>
                {isOfficiallyEnrolled && (
                  <button
                    onClick={() => setActiveTab("schedules")}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-bold hover:bg-blue-800 transition-all shadow-xs"
                  >
                    <span>Browse Schedule Selector →</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {studentSchedules.map((ss) => {
                  const s = ss.schedule;
                  if (!s) return null;
                  const admission = evaluateAdmissionStatus(ss.directorApproved, ss.teacherAdmitted);

                  return (
                    <div
                      key={ss.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 hover:border-blue-300 transition-all shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-blue-900 text-sm">
                              {s.course?.code}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                              {s.section || "Section A"}
                            </span>
                          </div>
                          <h5 className="text-xs font-semibold text-slate-800 line-clamp-1 mt-0.5">
                            {s.course?.title}
                          </h5>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                          {s.course?.units || 3} Units
                        </span>
                      </div>

                      <div className="rounded-lg bg-white p-2.5 border border-slate-200 text-xs space-y-1">
                        <div className="flex items-center gap-2 text-slate-700">
                          <Calendar className="w-3.5 h-3.5 text-blue-600" />
                          <span className="font-bold">{s.dayOfWeek}</span>
                          <span>• {s.startTime} – {s.endTime}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-600">
                          <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                          <span>{s.teacher?.name || "Assigned Professor"}</span>
                        </div>
                      </div>

                      {/* Google Classroom Launcher */}
                      {s.googleClassroomUrl ? (
                        <a
                          href={s.googleClassroomUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Google Classroom</span>
                          <ExternalLink className="w-3 h-3 text-emerald-200" />
                        </a>
                      ) : (
                        <div className="text-[11px] text-slate-400 italic text-center py-1 flex items-center justify-center gap-1">
                          <Video className="w-3.5 h-3.5 text-slate-300" />
                          <span>Classroom link pending faculty update</span>
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px]">
                        <span className={`px-2 py-0.5 rounded-full font-bold border ${admission.badgeClass}`}>
                          {admission.label}
                        </span>
                        {ss.grade && (
                          <span className="font-black text-blue-900">
                            Grade: {ss.grade} ({ss.passed ? "PASSED" : "FAILED"})
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: CURRICULUM CHECKLIST MATRIX & ACADEMIC AUDIT               */}
      {/* ============================================================== */}
      {activeTab === "roadmap" && (
        <div className="space-y-6" id="roadmap">
          {/* Degree Program Banner */}
          <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50/50 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-md bg-blue-900 text-white text-xs font-black">
                  {studentProgram?.code || "BSBA"}
                </span>
                <span className="text-xs font-bold text-slate-600">
                  PalSU BOR Resolution No. 62, s. 2019
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900">
                {studentProgram?.title}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Total Required: <strong>{totalProgramUnits} Units</strong> • Credited: <strong>{totalCreditedUnits}u</strong> • Passed: <strong>{passedUnits}u</strong> • Remaining: <strong>{remainingUnits}u</strong>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowAccreditedModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-all"
              >
                <BadgeCheck className="w-4 h-4 text-emerald-300" />
                <span>Accredited Courses Breakdown ({creditedAssessmentsWithCourse.length})</span>
              </button>
            </div>
          </div>

          {/* Search & Filters Bar */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search course code or title..."
                value={curriculumSearch}
                onChange={(e) => setCurriculumSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-semibold">Status:</span>
                <select
                  value={curriculumStatusFilter}
                  onChange={(e) => setCurriculumStatusFilter(e.target.value as any)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium"
                >
                  <option value="ALL">All Subjects ({courses.length})</option>
                  <option value="CREDITED">Credited ({creditedAssessments.length})</option>
                  <option value="PASSED">Passed ({passedEnrollments.length})</option>
                  <option value="ENROLLED">Enrolled ({activeEnrollments.length})</option>
                  <option value="REMAINING">Remaining / To Take ({subjectsToTake.length})</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-semibold">Year:</span>
                <select
                  value={curriculumYearFilter}
                  onChange={(e) => setCurriculumYearFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium"
                >
                  <option value="ALL">All Years</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>

              {(curriculumSearch || curriculumStatusFilter !== "ALL" || curriculumYearFilter !== "ALL") && (
                <button
                  onClick={() => {
                    setCurriculumSearch("");
                    setCurriculumStatusFilter("ALL");
                    setCurriculumYearFilter("ALL");
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Curriculum Checklist Table */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Course Code</th>
                    <th className="px-4 py-3">Course Title</th>
                    <th className="px-4 py-3 text-center">Units</th>
                    <th className="px-4 py-3">Year / Term</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">Grade</th>
                    <th className="px-4 py-3">Credit Source / Prerequisite</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCurriculumCourses.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-400 italic">
                        No courses found matching your search and filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredCurriculumCourses.map((c) => {
                      const asm = assessments.find(
                        (a) => a.courseId === c.id && (!currentUser || a.studentId === currentUser.id)
                      );
                      const enrollment = studentSchedules.find(
                        (ss) => ss.schedule?.courseId === c.id && (!currentUser || ss.studentId === currentUser.id)
                      );
                      const isCredited = asm?.status === "CREDITED";
                      const isPassed = !!enrollment?.passed;
                      const isEnrolled = !!enrollment && !enrollment.passed;
                      const prereqResult = checkPrerequisites(
                        c,
                        courses,
                        assessments,
                        studentSchedules
                      );

                      return (
                        <tr
                          key={c.id}
                          className={`hover:bg-slate-50/80 transition-colors ${
                            isCredited
                              ? "bg-emerald-50/20"
                              : isPassed
                              ? "bg-blue-50/20"
                              : isEnrolled
                              ? "bg-amber-50/20"
                              : ""
                          }`}
                        >
                          <td className="px-4 py-3 font-black text-slate-900 text-sm">
                            {c.code}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-800">
                            {c.title}
                          </td>
                          <td className="px-4 py-3 text-center font-bold text-slate-700">
                            {c.units} Units
                          </td>
                          <td className="px-4 py-3 text-slate-500">
                            {c.yearLevel || "Curriculum"} {c.semester ? `• ${c.semester}` : ""}
                          </td>
                          <td className="px-4 py-3">
                            {isCredited ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                                <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                                CREDITED
                              </span>
                            ) : isPassed ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-blue-100 text-blue-800 border border-blue-300">
                                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                                PASSED
                              </span>
                            ) : isEnrolled ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                <Clock className="w-3.5 h-3.5 text-amber-600" />
                                ENROLLED
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                                TO TAKE
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center font-black text-sm">
                            {isCredited ? (
                              <span className="text-emerald-700">{asm?.grade || "1.25"}</span>
                            ) : isPassed ? (
                              <span className="text-blue-700">{enrollment?.grade || "3.00"}</span>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {isCredited ? (
                              asm?.creditSource === "PREVIOUS_TOR" ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700">
                                  <FileText className="w-3 h-3 text-indigo-600" />
                                  <span>Credited via Previous TOR</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                                  <Briefcase className="w-3 h-3 text-emerald-600" />
                                  <span>Credited via Work Portfolio</span>
                                </span>
                              )
                            ) : !prereqResult.isSatisfied ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800">
                                <Lock className="w-3 h-3 text-amber-600 shrink-0" />
                                <span>Prereq: {prereqResult.prerequisiteCourse?.code}</span>
                              </span>
                            ) : c.prerequisiteText ? (
                              <span className="text-[11px] text-slate-500">
                                Prereq: {c.prerequisiteText} (Cleared)
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-400">None</span>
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
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: MODULAR COURSE REGISTRATION & TIMETABLE                    */}
      {/* ============================================================== */}
      {activeTab === "schedules" && (
        <div className="space-y-6" id="selector">
          {/* Header */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-amber-500" />
                  <span>Modular Course Schedule Selector &amp; Registration</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Select modular class schedules for your required subjects. Schedule conflicts and prerequisites are verified automatically.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                  Block Cap: 5 Subjects Max
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200">
                  {availableSchedules.length} Available Slots
                </span>
              </div>
            </div>

            {/* Enrollment Lock Notice if not officially ENROLLED */}
            {!isOfficiallyEnrolled && (
              <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/90 text-amber-950 flex items-start gap-3 shadow-xs">
                <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-200 text-amber-950 border border-amber-300">
                      Schedule Selection Locked
                    </span>
                    <span className="text-xs font-bold text-amber-800">
                      Current Status: {currentUser?.enrollmentStatus || "APPLICANT"}
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-slate-900">
                    Class Schedule Selection is Reserved for Officially ENROLLED Students
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Students are only able to select and register for class schedules after they are officially <strong>ENROLLED</strong> and their <strong>Certificate of Registration (COR)</strong> has been issued. Complete your 10 CHED requirements, preliminary interview, and assessment to proceed to official enrollment.
                  </p>
                </div>
              </div>
            )}

            {/* Schedule Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
              {availableSchedules.length === 0 ? (
                <div className="col-span-full p-10 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h4 className="text-sm font-bold text-slate-800">No Pending Schedules to Select</h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    All your required subjects are either credited through recognized prior learning or already registered in your class schedule.
                  </p>
                </div>
              ) : (
                availableSchedules.map((sched) => {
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
                    !isOfficiallyEnrolled ||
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
                          : !isOfficiallyEnrolled
                          ? "bg-slate-50/60 border-slate-200 opacity-80"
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
                        <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                          <Video className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Google Classroom Online</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-600">
                          <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                          <span>{sched.teacher?.name || "Assigned Professor"}</span>
                        </div>
                      </div>

                      {/* Validation Banners */}
                      {!isOfficiallyEnrolled ? (
                        <div className="p-2 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold flex items-start gap-1.5">
                          <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                          <span>Locked: Requires official enrollment status (COR issued).</span>
                        </div>
                      ) : conflict.hasConflict ? (
                        <div className="p-2 rounded-lg bg-rose-100 border border-rose-200 text-rose-900 text-[11px] font-semibold flex items-start gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <span>Time Collision: Conflicts with {conflict.conflictingSchedule?.course?.code} on {sched.dayOfWeek}!</span>
                        </div>
                      ) : !prereqResult.isSatisfied ? (
                        <div className="p-2 rounded-lg bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-semibold flex items-start gap-1.5">
                          <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>Prerequisite Locked: Requires {prereqResult.prerequisiteCourse?.code} to be CREDITED or passed first.</span>
                        </div>
                      ) : null}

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
                            onClick={() => {
                              if (!isOfficiallyEnrolled) return;
                              setConfirmingSchedule(sched);
                            }}
                            disabled={isDisabled || registeringId === sched.id}
                            className={`w-full py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${
                              isDisabled
                                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                                : "bg-blue-900 hover:bg-blue-800 text-white"
                            }`}
                          >
                            {registeringId === sched.id
                              ? "Validating..."
                              : !isOfficiallyEnrolled
                              ? "Locked (Enrollment Required)"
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
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: MY ENROLLED CLASSES & TWO-KEY ADMISSION TRACKER           */}
      {/* ============================================================== */}
      {activeTab === "my-classes" && (
        <div className="space-y-6" id="my-classes">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>My Enrolled Classes &amp; Two-Key Admission Tracker</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Both the <strong>ETEEAP Director (Key 1)</strong> and <strong>Assigned Faculty (Key 2)</strong> must validate your slot for confirmed admission.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setShowWeeklyScheduleModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-900 text-white rounded-lg text-xs font-semibold hover:bg-blue-800 transition-colors shadow-sm"
                  title="Print and view weekly schedule for enrolled courses"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Weekly Schedule</span>
                </button>
                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                  {studentSchedules.length} Registered
                </span>
              </div>
            </div>

            {studentSchedules.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center">
                You have not registered for any schedule slots yet. Browse the modular registration selector tab.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {studentSchedules.map((ss) => {
                  const admission = evaluateAdmissionStatus(
                    ss.directorApproved,
                    ss.teacherAdmitted
                  );

                  return (
                    <div key={ss.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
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
                          {ss.schedule?.dayOfWeek} • {ss.schedule?.startTime} – {ss.schedule?.endTime} • Platform: Google Classroom
                        </p>
                        {ss.schedule?.googleClassroomUrl ? (
                          <div className="mt-1.5">
                            <a
                              href={ss.schedule.googleClassroomUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-300 rounded-md text-xs font-bold hover:bg-emerald-100 transition-colors shadow-2xs"
                            >
                              <Video className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Join Google Classroom</span>
                              <ExternalLink className="w-3 h-3 text-emerald-500" />
                            </a>
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic mt-1 flex items-center gap-1">
                            <Video className="w-3 h-3 text-slate-300" />
                            <span>Classroom link will be posted by faculty</span>
                          </p>
                        )}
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
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: 10-POINT CHED DOCUMENT UPLOAD HUB                          */}
      {/* ============================================================== */}
      {activeTab === "requirements" && (
        <div className="space-y-6" id="requirements">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-700" />
                  <span>10-Point CHED Regulatory Document Upload Hub</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Submit all required regulatory credentials for Office Staff verification (CMO 08, s. 2008 &amp; Executive Order 330).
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
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs text-slate-900">
                          {item.title}
                        </span>
                        {isApproved ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                            APPROVED
                          </span>
                        ) : isRejected ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300">
                            REJECTED
                          </span>
                        ) : isPending ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                            IN REVIEW
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-200 text-slate-700">
                            NOT SUBMITTED
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1">
                        {item.description}
                      </p>
                      {req?.documentName && (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-medium pt-0.5">
                          <FileText className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                          <span className="line-clamp-1 font-mono text-[11px] text-slate-800">
                            {req.documentName}
                          </span>
                          {req.uploadedAt && (
                            <span className="text-[10px] text-slate-400 shrink-0">
                              • {new Date(req.uploadedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      )}
                      {req?.remarks && (
                        <p className="text-[11px] text-slate-600 italic bg-white/80 p-1.5 rounded border border-slate-200">
                          Staff Note: "{req.remarks}"
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                      {req?.fileUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewingDoc(req)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 shadow-2xs flex items-center gap-1 transition-colors"
                          title="View submitted document"
                        >
                          <ExternalLink className="w-3 h-3 text-slate-500" />
                          <span>View</span>
                        </button>
                      )}

                      {isApproved ? (
                        <button
                          type="button"
                          onClick={() => {
                            setUploadingDocType(item.type);
                            setUploadFileName(req?.documentName || "");
                            setSelectedFile(null);
                            setFileDataUrl("");
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition-colors"
                          title="Update or replace document"
                        >
                          Update
                        </button>
                      ) : isRejected ? (
                        <button
                          type="button"
                          onClick={() => {
                            setUploadingDocType(item.type);
                            setUploadFileName("");
                            setSelectedFile(null);
                            setFileDataUrl("");
                          }}
                          className="px-3 py-1 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs flex items-center gap-1 transition-colors"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Re-Upload</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setUploadingDocType(item.type);
                            setUploadFileName(req?.documentName || "");
                            setSelectedFile(null);
                            setFileDataUrl("");
                          }}
                          className="px-3 py-1 rounded-lg text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white shadow-xs flex items-center gap-1 transition-colors"
                        >
                          <Upload className="w-3 h-3" />
                          <span>{req ? "Replace File" : "Upload"}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {uploadingDocType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-100 text-blue-900">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    Upload Requirement Document
                  </h3>
                  <p className="text-xs text-slate-500">
                    {ETEEAP_10_REQUIREMENTS.find((r) => r.type === uploadingDocType)?.title || uploadingDocType.replace(/_/g, " ")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUploadingDocType(null);
                  setSelectedFile(null);
                  setFileDataUrl("");
                  setUploadFileName("");
                }}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadDocument} className="space-y-4">
              <input
                type="file"
                ref={fileInputRef}
                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileChange(e.target.files[0]);
                  }
                }}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileChange(e.dataTransfer.files[0]);
                  }
                }}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                  isDragging
                    ? "border-blue-600 bg-blue-50/60 scale-[1.01]"
                    : selectedFile
                    ? "border-emerald-400 bg-emerald-50/40"
                    : "border-slate-300 hover:border-blue-500 hover:bg-slate-50"
                }`}
              >
                {selectedFile ? (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-extrabold text-sm text-slate-900 line-clamp-1">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • {selectedFile.type || "Document File"}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-800 hover:underline pt-1">
                      Click to choose a different file
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-900 flex items-center justify-center mx-auto shadow-xs">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-800">
                        Click to browse or drag and drop your document
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Supports PDF, PNG, JPG, DOCX (up to 25MB)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="px-3 py-1 rounded-lg bg-blue-900 text-white text-xs font-bold shadow-xs hover:bg-blue-800"
                    >
                      Browse Files
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Document Filename / Label
                </label>
                <input
                  type="text"
                  placeholder="e.g. Juan_Dela_Cruz_Certificate.pdf"
                  value={uploadFileName}
                  onChange={(e) => setUploadFileName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setUploadingDocType(null);
                    setSelectedFile(null);
                    setFileDataUrl("");
                    setUploadFileName("");
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadSubmitting || (!selectedFile && !uploadFileName.trim())}
                  className={`px-5 py-2 text-xs font-bold rounded-lg shadow-sm transition-all ${
                    uploadSubmitting || (!selectedFile && !uploadFileName.trim())
                      ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                      : "bg-blue-900 hover:bg-blue-800 text-white hover:scale-105"
                  }`}
                >
                  {uploadSubmitting ? "Uploading..." : "Submit for Verification"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {previewingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <div>
                  <h4 className="font-bold text-sm text-white line-clamp-1">
                    {previewingDoc.documentName || "Submitted Document"}
                  </h4>
                  <p className="text-[11px] text-slate-300">
                    {previewingDoc.documentType.replace(/_/g, " ")} • Status: {previewingDoc.status}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewingDoc(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 flex flex-col items-center justify-center min-h-[300px] bg-slate-50">
              {previewingDoc.fileUrl.startsWith("data:image/") ? (
                <img
                  src={previewingDoc.fileUrl}
                  alt={previewingDoc.documentName}
                  className="max-h-[60vh] object-contain rounded-lg shadow-sm border border-slate-200"
                />
              ) : previewingDoc.fileUrl.startsWith("data:application/pdf") ? (
                <iframe
                  src={previewingDoc.fileUrl}
                  className="w-full h-[55vh] rounded-lg border border-slate-200"
                  title="PDF Preview"
                />
              ) : (
                <div className="text-center space-y-3 p-6 bg-white rounded-xl border border-slate-200 shadow-xs max-w-md">
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-900 flex items-center justify-center mx-auto">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-slate-900 text-sm">{previewingDoc.documentName}</h5>
                    <p className="text-xs text-slate-500 mt-1">Official ETEEAP Requirement Document</p>
                  </div>
                  <div className="pt-2 flex items-center justify-center gap-2">
                    <a
                      href={previewingDoc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900 text-white text-xs font-bold hover:bg-blue-800 shadow-sm"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Document</span>
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 border-t border-slate-200 bg-white flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Uploaded: {previewingDoc.uploadedAt ? new Date(previewingDoc.uploadedAt).toLocaleString() : "Recently"}
              </span>
              <button
                type="button"
                onClick={() => setPreviewingDoc(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Selection Confirmation Prompt Modal */}
      {confirmingSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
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

            <div className="p-5 space-y-4">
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
                    <Video className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Learning Platform:</span>
                  </span>
                  <span className="font-bold text-slate-900 block">
                    Google Classroom
                  </span>
                  <span className="text-slate-600 block text-xs">
                    Online Modular Instruction
                  </span>
                </div>

                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                  <span className="text-slate-500 font-medium block flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Faculty In-Charge:</span>
                  </span>
                  <span className="font-bold text-slate-900 block truncate">
                    {confirmingSchedule.teacher?.name || "Assigned Professor"}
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
                    AY 2025-2026 • Block {confirmingSchedule.block?.blockNumber || 1}
                  </span>
                  <span className="text-slate-600 block">
                    Capacity: {confirmingSchedule.maxCapacity} Seats
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Two-Key Admission Requirement:</span>
                  <span className="text-[11px] text-amber-800 leading-relaxed block mt-0.5">
                    Registering this schedule reserves your slot. Both the ETEEAP Director (Key 1) and Teaching Faculty (Key 2) must validate your registration to confirm your class admission.
                  </span>
                </div>
              </div>
            </div>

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

      {/* Accredited Courses Modal */}
      {showAccreditedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-blue-900 to-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/10 border border-white/20">
                  <BadgeCheck className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-white">
                    Official Accredited Courses Breakdown
                  </h3>
                  <p className="text-xs text-blue-200/80">
                    PalSU ETEEAP • Prior Learning Equivalency &amp; Academic Credits
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAccreditedModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-sm transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Accredited Courses
                </span>
                <span className="text-xl font-black text-slate-900">
                  {creditedAssessmentsWithCourse.length}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Total Earned Units
                </span>
                <span className="text-xl font-black text-blue-900">
                  {totalCreditedUnits} Units
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block flex items-center justify-center gap-1">
                  <Briefcase className="w-3 h-3 text-emerald-600" />
                  Work Portfolio
                </span>
                <span className="text-xl font-black text-emerald-900">
                  {workPortfolioUnits} Units
                </span>
                <span className="text-[10px] text-emerald-700 block font-semibold">
                  {workPortfolioItems.length} {workPortfolioItems.length === 1 ? "Course" : "Courses"}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-800 block flex items-center justify-center gap-1">
                  <FileText className="w-3 h-3 text-indigo-600" />
                  Previous TOR
                </span>
                <span className="text-xl font-black text-indigo-900">
                  {torUnits} Units
                </span>
                <span className="text-[10px] text-indigo-700 block font-semibold">
                  {torItems.length} {torItems.length === 1 ? "Course" : "Courses"}
                </span>
              </div>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Course Code</th>
                      <th className="px-4 py-3">Course Description</th>
                      <th className="px-4 py-3 text-center">Units</th>
                      <th className="px-4 py-3 text-center">Grade</th>
                      <th className="px-4 py-3">Credit Source</th>
                      <th className="px-4 py-3">Basis / Justification Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {creditedAssessmentsWithCourse.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                          No accredited courses recorded yet for this candidate.
                        </td>
                      </tr>
                    ) : (
                      creditedAssessmentsWithCourse.map((item) => {
                        const c = item.course;
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="px-4 py-3.5 font-extrabold text-slate-900 text-sm">
                              {c?.code || item.courseId}
                            </td>
                            <td className="px-4 py-3.5 font-bold text-slate-800">
                              {c?.title || "Degree Course Subject"}
                            </td>
                            <td className="px-4 py-3.5 text-center">
                              <span className="inline-block px-2 py-0.5 rounded font-extrabold bg-blue-50 text-blue-900 border border-blue-200">
                                {item.units} Units
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-center font-extrabold text-emerald-700 text-sm">
                              {item.grade || "1.25"}
                            </td>
                            <td className="px-4 py-3.5">
                              {item.creditType === "PREVIOUS_TOR" ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-900 border border-indigo-300">
                                  <FileText className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                                  <span>Previous TOR</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                                  <Briefcase className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                  <span>Work Portfolio</span>
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-slate-600 max-w-xs">
                              <p className="italic text-[11px] leading-relaxed">
                                "{item.basisExperience || "Accredited according to ETEEAP competency assessment."}"
                              </p>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 text-xs text-blue-900 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>ETEEAP Policy Reference:</strong> Accredited courses are officially recognized towards graduation requirements in accordance with CHED ETEEAP guidelines. These units are exempted from classroom attendance and credited towards your accelerated bachelor's degree program.
                </p>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setShowAccreditedModal(false)}
                className="px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-sm transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Weekly Schedule Modal */}
      <PrintableWeeklyScheduleModal
        isOpen={showWeeklyScheduleModal}
        onClose={() => setShowWeeklyScheduleModal(false)}
        user={currentUser}
        role="STUDENT"
        schedules={schedules}
        blocks={blocks}
        programs={programs}
        studentEnrollments={studentSchedules}
      />
    </div>
  );
}
