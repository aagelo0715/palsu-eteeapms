"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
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
  Briefcase,
  ArrowRight,
  Award,
  Video,
  ExternalLink,
  Printer,
  BookOpen,
} from "lucide-react";
import PrintableWeeklyScheduleModal from "@/components/PrintableWeeklyScheduleModal";
import { SubjectBlock, Program } from "@/lib/types";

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
  const [showAccreditedModal, setShowAccreditedModal] = useState(false);
  const [showWeeklyScheduleModal, setShowWeeklyScheduleModal] = useState(false);
  const [curriculumViewMode, setCurriculumViewMode] = useState<"TO_TAKE" | "ALL">("TO_TAKE");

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
  // Accredited Courses & Units Calculation
  const creditedAssessments = assessments.filter(
    (a) => a.status === "CREDITED" && (!currentUser || a.studentId === currentUser.id)
  );

  const creditedAssessmentsWithCourse = creditedAssessments.map((a) => {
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

  const totalCreditedUnits = creditedAssessmentsWithCourse.reduce((sum, item) => sum + item.units, 0);
  const workPortfolioItems = creditedAssessmentsWithCourse.filter((item) => item.creditType === "WORK_PORTFOLIO");
  const torItems = creditedAssessmentsWithCourse.filter((item) => item.creditType === "PREVIOUS_TOR");
  const workPortfolioUnits = workPortfolioItems.reduce((sum, item) => sum + item.units, 0);
  const torUnits = torItems.reduce((sum, item) => sum + item.units, 0);
  const creditedUnits = totalCreditedUnits;

  const isOfficiallyEnrolled = currentUser?.enrollmentStatus === "ENROLLED";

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
                : `${
                    programs.find((p) => p.id === currentUser?.programId)?.title ||
                    (currentUser?.programId === "prog_be"
                      ? "Bachelor of Science in Business Administration (Major in Business Economics)"
                      : currentUser?.programId === "prog_fm"
                      ? "Bachelor of Science in Business Administration (Major in Financial Management)"
                      : currentUser?.programId === "prog_mm"
                      ? "Bachelor of Science in Business Administration (Major in Marketing Management)"
                      : currentUser?.programId === "prog_pete"
                      ? "Bachelor of Science in Petroleum Engineering"
                      : "Bachelor of Science in Business Administration (Major in Human Resource Management)")
                  } (${courses.reduce((sum, c) => sum + (c.units || 0), 0) || 146} Units) • Accelerated Modular Program`}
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

        <div
          onClick={() => setShowAccreditedModal(true)}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
          title="Click to view full accredited courses breakdown"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Accredited Credits
              </span>
              <span className="text-[11px] font-bold text-blue-900 group-hover:text-blue-950 flex items-center gap-0.5">
                <span>View Courses</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
            <div className="text-2xl font-black text-blue-900 mt-1 flex items-baseline gap-1.5">
              <span>{totalCreditedUnits}</span>
              <span className="text-sm font-semibold text-slate-500">Earned Units</span>
              <span className="text-xs font-bold text-slate-400">
                • {creditedAssessmentsWithCourse.length} Courses
              </span>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <Briefcase className="w-3 h-3 text-emerald-600 shrink-0" />
              <span>{workPortfolioUnits} Units Work Portfolio</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
              <FileText className="w-3 h-3 text-indigo-600 shrink-0" />
              <span>{torUnits} Units Previous TOR</span>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Enrolled Subjects
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {studentSchedules.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Active in Block 1 (Ongoing: Aug 31 – Oct 3)</div>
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

      {/* SECTION: Accredited Courses (Official Recognized Prior Learning & TOR Credits) */}
      <div className="rounded-xl border border-emerald-200 bg-white shadow-sm overflow-hidden" id="accredited-courses">
        <div className="p-5 border-b border-emerald-100 bg-emerald-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-600 text-white shadow-sm">
                <BadgeCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <span>Accredited Courses &amp; Earned Units</span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                    {creditedAssessmentsWithCourse.length} Accredited Courses • {totalCreditedUnits} Earned Units
                  </span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Academic courses credited towards your degree through Prior Work Experience Portfolio and Previous Transcript of Records (TOR).
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-emerald-100/90 text-emerald-900 border border-emerald-200">
              <Briefcase className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>{workPortfolioUnits} Units ({workPortfolioItems.length} {workPortfolioItems.length === 1 ? "Course" : "Courses"}) via Work Portfolio</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-indigo-100/90 text-indigo-900 border border-indigo-200">
              <FileText className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
              <span>{torUnits} Units ({torItems.length} {torItems.length === 1 ? "Course" : "Courses"}) via Previous TOR</span>
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Course Code</th>
                <th className="px-5 py-3">Course Description</th>
                <th className="px-5 py-3 text-center">Earned Units</th>
                <th className="px-5 py-3 text-center">Equivalent Grade</th>
                <th className="px-5 py-3">Credit Source</th>
                <th className="px-5 py-3">Accreditation Basis &amp; Evaluation Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {creditedAssessmentsWithCourse.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    No accredited courses recorded yet for this candidate.
                  </td>
                </tr>
              ) : (
                creditedAssessmentsWithCourse.map((item) => {
                  const c = item.course;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5 font-black text-slate-900 text-sm">
                        {c?.code || item.courseId}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-800">
                        {c?.title || "Degree Curriculum Subject"}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="inline-block px-2.5 py-1 rounded-md font-black bg-blue-50 text-blue-900 border border-blue-200">
                          {item.units} Units
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center font-black text-emerald-700 text-sm">
                        {item.grade || "1.25"}
                      </td>
                      <td className="px-5 py-3.5">
                        {item.creditType === "PREVIOUS_TOR" ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-900 border border-indigo-300">
                            <FileText className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                            <span>Credited via Previous TOR</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                            <Briefcase className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span>Credited via Work Portfolio</span>
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 max-w-sm">
                        <p className="italic leading-relaxed text-[11px]">
                          "{item.basisExperience || "Accredited based on recognized prior learning credentials."}"
                        </p>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2: Subjects to Take (Modular Classes) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4" id="roadmap">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-900" />
              <span>Subjects You Need to Take (Active Modular Classes)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Curriculum subjects required for attendance and module completion. Accredited prior learning courses have already been credited.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setCurriculumViewMode("TO_TAKE")}
                className={`px-3 py-1 rounded-md font-bold transition-all ${
                  curriculumViewMode === "TO_TAKE"
                    ? "bg-white text-blue-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Needs to Take ({subjectsToTake.length})
              </button>
              <button
                type="button"
                onClick={() => setCurriculumViewMode("ALL")}
                className={`px-3 py-1 rounded-md font-bold transition-all ${
                  curriculumViewMode === "ALL"
                    ? "bg-white text-blue-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All Curriculum ({courses.length})
              </button>
            </div>
            <span className="text-xs font-bold text-blue-900 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              {totalUnitsToTake} Units to Take
            </span>
          </div>
        </div>

        {curriculumViewMode === "TO_TAKE" ? (
          subjectsToTake.length === 0 ? (
            <div className="p-8 text-center bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h4 className="font-extrabold text-sm text-slate-900">
                All Curriculum Requirements Satisfied!
              </h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                You have zero pending subjects to take. All degree courses have been accredited through recognized prior learning or successfully completed.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {subjectsToTake.map((c) => {
                const enrollment = studentSchedules.find((ss) => ss.schedule?.courseId === c.id);
                const isEnrolled = !!enrollment;
                const prereqResult = checkPrerequisites(
                  c,
                  courses,
                  assessments,
                  studentSchedules
                );

                return (
                  <div
                    key={c.id}
                    className={`rounded-xl border p-3.5 space-y-2 transition-all ${
                      isEnrolled
                        ? "bg-blue-50/70 border-blue-300 shadow-xs"
                        : !prereqResult.isSatisfied
                        ? "bg-amber-50/40 border-amber-200"
                        : "bg-white border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-black text-sm text-slate-900">{c.code}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-900">
                        {c.units} Units
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-slate-800 line-clamp-1">{c.title}</p>

                    <div className="space-y-1.5">
                      {isEnrolled ? (
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-900 border border-blue-300">
                            <Clock className="w-3.5 h-3.5 text-blue-600" />
                            <span>ENROLLED (In Progress)</span>
                          </span>
                          {enrollment.schedule && (
                            <p className="text-[10px] text-slate-600">
                              {enrollment.schedule.dayOfWeek} • {enrollment.schedule.startTime}–{enrollment.schedule.endTime}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                            <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                            <span>TO TAKE (Requires Modular Class)</span>
                          </span>
                          {!prereqResult.isSatisfied ? (
                            <p className="text-[10px] text-amber-800 font-medium flex items-center gap-1">
                              <Lock className="w-3 h-3 text-amber-600 shrink-0" />
                              <span>Prereq: {prereqResult.prerequisiteCourse?.code}</span>
                            </p>
                          ) : (
                            <p className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span>Prerequisites cleared</span>
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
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
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                            CREDITED ({asm?.grade || "1.25"})
                          </span>
                          <span className="text-[10px] font-bold text-slate-700 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200">
                            {c.units} Units Earned
                          </span>
                        </div>
                        <div>
                          {asm?.creditSource === "PREVIOUS_TOR" ||
                          ((asm?.basisExperience || "") + " " + c.code).toLowerCase().includes("tor") ||
                          ((asm?.basisExperience || "") + " " + c.code).toLowerCase().includes("transcript") ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-200">
                              <FileText className="w-3 h-3 text-indigo-600 shrink-0" />
                              <span>Previous TOR Credit</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                              <Briefcase className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span>Work Portfolio Credit</span>
                            </span>
                          )}
                        </div>
                      </div>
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
        )}
      </div>

      {/* SECTION 3: Interactive Schedule Selector with Live Conflict & Prereq Detection */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4" id="selector">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-500" />
              <span>Interactive Schedule Selector (Block 1 Class Schedules)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Select class schedules for your required subjects. Schedule conflicts and prerequisite requirements are automatically checked.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              Block Cap: 5 Subjects Max
            </span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200">
              {availableSchedules.length} Available Schedule Slots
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableSchedules.length === 0 ? (
            <div className="col-span-full p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl space-y-2">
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
                      <span>Google Classroom</span>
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
                            : "bg-blue-900 hover:bg-blue-800 text-white hover:scale-105"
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

      {/* SECTION 4: My Registered Classes & Two-Key Admission Tracker */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4" id="my-classes">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>My Enrolled Classes & Two-Key Admission Tracker</span>
            </h3>
            <p className="text-xs text-slate-500">
              Both the <strong>ETEEAP Director</strong> and <strong>Assigned Faculty</strong> must approve your slot for confirmed admission.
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
                      {ss.schedule?.dayOfWeek} • {ss.schedule?.startTime} – {ss.schedule?.endTime} • Platform: Google Classroom
                    </p>
                    {ss.schedule?.googleClassroomUrl ? (
                      <div className="mt-1.5">
                        <a
                          href={ss.schedule.googleClassroomUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-300 rounded-md text-xs font-semibold hover:bg-emerald-100 transition-colors"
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
            const hasDocument = !!req?.documentName;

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
              {/* Hidden File Input */}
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

              {/* Drag & Drop File Dropzone */}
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

              {/* Document Display Name */}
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

      {/* Accredited Courses Modal */}
      {showAccreditedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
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

            {/* Modal Metrics Bar */}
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

            {/* Modal Body: Table */}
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
                    {creditedAssessmentsWithCourse.map((item) => {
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
                    })}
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

            {/* Modal Footer */}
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
