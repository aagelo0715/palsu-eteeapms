"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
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
  ApplicationRequirement,
  formatUserFullName,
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
  FileCheck,
  Upload,
  XCircle,
  Briefcase,
  Sparkles,
  Key,
  Copy,
  UserCheck,
  MapPin,
  Search,
  Filter,
  ShieldCheck,
  AlertTriangle,
  GitBranch,
  Eye,
  Check,
  X,
  ExternalLink,
  RefreshCw,
  BarChart3,
  LayoutDashboard,
} from "lucide-react";

import { ETEEAP_10_REQUIREMENTS } from "@/lib/business-logic";
import DocumentPreviewModal from "@/components/DocumentPreviewModal";
import PrintableEndorsementModal from "@/components/PrintableEndorsementModal";
import PrintableSectionModal from "@/components/PrintableSectionModal";
import PrintableApplicationModal from "@/components/PrintableApplicationModal";
import PrintableGraduationClearanceModal from "@/components/PrintableGraduationClearanceModal";
import PrerequisiteGraphView from "@/components/PrerequisiteGraphView";
import TwoKeyAdmissionsManager from "@/components/TwoKeyAdmissionsManager";

// Official PalSU BOR Resolution 62 Curricula Reference Registry
const PALSU_OFFICIAL_CURRICULA: Record<
  string,
  {
    docRef: string;
    borRes: string;
    chedCMO: string;
    units: number;
    major: string;
    college: string;
  }
> = {
  "BSBA-BE": {
    docRef: "PSU-CIM-CUR-007.1B",
    borRes: "BOR Resolution No. 62, s. 2019",
    chedCMO: "CHED CMO No. 15, Series of 2017",
    units: 146,
    major: "Business Economics",
    college: "College of Business & Accountancy",
  },
  "BSBA-FM": {
    docRef: "PSU-CIM-CUR-007.2B",
    borRes: "BOR Resolution No. 62, s. 2019",
    chedCMO: "CHED CMO No. 15, Series of 2017",
    units: 146,
    major: "Financial Management",
    college: "College of Business & Accountancy",
  },
  "BSBA-HRM": {
    docRef: "PSU-CIM-CUR-007.3B",
    borRes: "BOR Resolution No. 62, s. 2019",
    chedCMO: "CHED CMO No. 15, Series of 2017",
    units: 146,
    major: "Human Resource Management",
    college: "College of Business & Accountancy",
  },
  "BSBA-MM": {
    docRef: "PSU-CIM-CUR-007.4B",
    borRes: "BOR Resolution No. 62, s. 2019",
    chedCMO: "CHED CMO No. 15, Series of 2017",
    units: 155,
    major: "Marketing Management",
    college: "College of Business & Accountancy",
  },
  BSPetE: {
    docRef: "PSU-CIM-CUR-015B",
    borRes: "BOR Resolution No. 62, s. 2019",
    chedCMO: "CHED CMO No. 28, Series of 2007",
    units: 212,
    major: "Petroleum Engineering",
    college: "College of Engineering, Architecture & Technology",
  },
};

export default function DirectorDashboardPage() {
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "approvals"
    | "curriculum"
    | "assessments"
    | "blocks"
    | "schedules"
    | "audit"
    | "applicants"
    | "interviews"
    | "documents"
  >("overview");

  // Core Data States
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

  // Applicants states
  const [applicants, setApplicants] = useState<User[]>([]);
  const [pendingApplicantsCount, setPendingApplicantsCount] = useState<number>(0);
  const [selectedApplicantForView, setSelectedApplicantForView] = useState<User | null>(null);
  const [selectedApplicantForPassword, setSelectedApplicantForPassword] = useState<User | null>(null);
  const [applicantPasswordInput, setApplicantPasswordInput] = useState<string>("");
  const [settingPasswordLoading, setSettingPasswordLoading] = useState<boolean>(false);
  const [credentialSlipModal, setCredentialSlipModal] = useState<{ applicant: User; password: string } | null>(null);
  const [copiedCredential, setCopiedCredential] = useState<boolean>(false);

  // Interview & Assessor states
  const [interviewFilter, setInterviewFilter] = useState<"ALL" | "FOR_INTERVIEW" | "FOR_ASSESSMENT">("ALL");
  const [schedulingStudent, setSchedulingStudent] = useState<User | null>(null);
  const [interviewDateInput, setInterviewDateInput] = useState("");
  const [interviewTimeInput, setInterviewTimeInput] = useState("10:00 AM - 11:00 AM");
  const [interviewVenueInput, setInterviewVenueInput] = useState("Office of the University ETEEAP Director, PalSU Main Campus");
  const [interviewNotesInput, setInterviewNotesInput] = useState("");
  const [savingInterview, setSavingInterview] = useState(false);

  const [assigningStudent, setAssigningStudent] = useState<User | null>(null);
  const [selectedAssessorId, setSelectedAssessorId] = useState("");
  const [assessorNotesInput, setAssessorNotesInput] = useState("");
  const [savingAssessor, setSavingAssessor] = useState(false);

  // Selection states
  const [selectedProgramId, setSelectedProgramId] = useState<string>("");
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [auditResult, setAuditResult] = useState<GraduationAuditResult | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [showClearanceModal, setShowClearanceModal] = useState(false);

  // 10-Point Checklist states
  const [requirements, setRequirements] = useState<ApplicationRequirement[]>([]);
  const [docFilter, setDocFilter] = useState<"ALL" | "APPROVED" | "PENDING" | "REJECTED">("ALL");
  const [previewReq, setPreviewReq] = useState<ApplicationRequirement | null>(null);
  const [previewReqDef, setPreviewReqDef] = useState<(typeof ETEEAP_10_REQUIREMENTS)[0] | null>(null);
  const [reviewingReqId, setReviewingReqId] = useState<string | null>(null);
  const [reviewRemarks, setReviewRemarks] = useState<string>("");
  const [showEndorsementModal, setShowEndorsementModal] = useState<boolean>(false);

  // Curriculum tab states
  const [curriculumViewMode, setCurriculumViewMode] = useState<"TABLE" | "GRAPH">("TABLE");
  const [curriculumYearFilter, setCurriculumYearFilter] = useState<string>("ALL");
  const [curriculumSemesterFilter, setCurriculumSemesterFilter] = useState<string>("ALL");
  const [curriculumSearch, setCurriculumSearch] = useState("");
  const [curriculumTypeFilter, setCurriculumTypeFilter] = useState<"ALL" | "WITH_PREREQ" | "LAB" | "TERMINAL">("ALL");

  // Assessment tab states
  const [assessmentFilter, setAssessmentFilter] = useState<"ALL" | "PENDING" | "CREDITED_PORTFOLIO" | "CREDITED_TOR" | "TO_TAKE">("ALL");
  const [assessmentSearch, setAssessmentSearch] = useState("");
  const [assessingCourseId, setAssessingCourseId] = useState("");
  const [assessmentStatus, setAssessmentStatus] = useState<"CREDITED" | "TO_TAKE">("CREDITED");
  const [assessmentCreditSource, setAssessmentCreditSource] = useState<"WORK_PORTFOLIO" | "PREVIOUS_TOR">("WORK_PORTFOLIO");
  const [assessmentGrade, setAssessmentGrade] = useState("1.25");
  const [assessmentBasis, setAssessmentBasis] = useState("");
  const [batchAccreditingGE, setBatchAccreditingGE] = useState(false);

  // Modals for Creating Resources
  const [showAddProgramModal, setShowAddProgramModal] = useState(false);
  const [newProgramCode, setNewProgramCode] = useState("");
  const [newProgramTitle, setNewProgramTitle] = useState("");
  const [newProgramUnits, setNewProgramUnits] = useState("146");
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
  const [courseSourceMode, setCourseSourceMode] = useState<"NEW" | "EXISTING">("EXISTING");
  const [selectedExistingCourseId, setSelectedExistingCourseId] = useState("");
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
  const [newSchedRoom, setNewSchedRoom] = useState("Google Classroom");

  // Printable section modal
  const [printableSchedule, setPrintableSchedule] = useState<Schedule | null>(null);
  const [printableFormType, setPrintableFormType] = useState<"ROSTER" | "GRADES">("ROSTER");

  // Global Feedback Toast
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Fetch initial data
  const fetchData = async () => {
    try {
      const [pRes, cRes, bRes, sRes, tRes, stRes, aRes, ssRes, appRes] = await Promise.all([
        fetch("/api/programs"),
        fetch("/api/courses"),
        fetch("/api/blocks"),
        fetch("/api/schedules"),
        fetch("/api/users?role=TEACHER"),
        fetch("/api/users?role=STUDENT"),
        fetch("/api/assessments"),
        fetch("/api/enrollments"),
        fetch("/api/applicants"),
      ]);

      const [pData, cData, bData, sData, tData, stData, aData, ssData, appData] = await Promise.all([
        pRes.json(),
        cRes.json(),
        bRes.json(),
        sRes.json(),
        tRes.json(),
        stRes.json(),
        aRes.json(),
        ssRes.json(),
        appRes.json(),
      ]);

      if (pData.programs) {
        setPrograms(pData.programs);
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
      }
      if (aData.assessments) setAssessments(aData.assessments);
      if (ssData.enrollments) setStudentSchedules(ssData.enrollments);

      if (appData.applicants) {
        setApplicants(appData.applicants);
        setPendingApplicantsCount(appData.pendingCount || 0);
      }
    } catch (err) {
      console.error("Failed to load director portal data:", err);
    }
  };

  // Synchronize hash with active tab
  useEffect(() => {
    fetchData();
    const handleHash = () => {
      if (typeof window !== "undefined") {
        const hash = window.location.hash.replace("#", "");
        const validTabs = [
          "overview",
          "approvals",
          "curriculum",
          "assessments",
          "blocks",
          "schedules",
          "audit",
          "applicants",
          "interviews",
          "documents",
        ];
        if (validTabs.includes(hash)) {
          setActiveTab(hash as any);
        } else if (!hash) {
          setActiveTab("overview");
        }
      }
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    const customNavListener = (e: any) => {
      if (e.detail?.hash) {
        setActiveTab(e.detail.hash);
      } else {
        setActiveTab("overview");
      }
    };
    window.addEventListener("tab-navigation", customNavListener);
    return () => {
      window.removeEventListener("hashchange", handleHash);
      window.removeEventListener("tab-navigation", customNavListener);
    };
  }, []);

  // Update hash when switching tab
  const handleTabSwitch = (
    tab:
      | "overview"
      | "approvals"
      | "curriculum"
      | "assessments"
      | "blocks"
      | "schedules"
      | "audit"
      | "applicants"
      | "interviews"
      | "documents"
  ) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.location.hash = tab === "overview" ? "" : tab;
    }
  };

  // Fetch requirements for selected student
  const fetchRequirements = async (studentId: string) => {
    if (!studentId) {
      setRequirements([]);
      return;
    }
    try {
      const res = await fetch(`/api/requirements?studentId=${studentId}`);
      const data = await res.json();
      if (data.requirements) {
        setRequirements(data.requirements);
      }
    } catch (err) {
      console.error("Failed to fetch student requirements:", err);
    }
  };

  useEffect(() => {
    if (selectedStudentId) {
      fetchRequirements(selectedStudentId);
    } else {
      setRequirements([]);
    }
  }, [selectedStudentId]);

  // Requirement status update
  const handleUpdateReqStatus = async (
    reqId: string,
    status: "APPROVED" | "REJECTED",
    customRemark?: string
  ) => {
    try {
      const remarksText =
        customRemark ||
        reviewRemarks ||
        (status === "APPROVED"
          ? "Verified and authenticated by ETEEAP Executive Directorate."
          : "Document submission does not meet CHED ETEEAP qualification guidelines.");

      const res = await fetch("/api/requirements", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: reqId,
          status,
          remarks: remarksText,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setRequirements((prev) =>
          prev.map((r) =>
            r.id === reqId ? { ...r, status, remarks: remarksText } : r
          )
        );
        setReviewingReqId(null);
        setReviewRemarks("");
        setFeedback({ type: "success", msg: data.message || "Document verification updated successfully." });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to update requirement." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // Upload or replace candidate document scan
  const handleUploadRequirement = async (documentType: string, file: File) => {
    if (!selectedStudentId) {
      alert("Please select a candidate first.");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const fileUrl = (reader.result as string) || `/uploads/${selectedStudentId}/${documentType.toLowerCase()}.pdf`;
      try {
        const res = await fetch("/api/requirements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: selectedStudentId,
            documentType,
            documentName: file.name,
            fileUrl,
          }),
        });
        const data = await res.json();
        if (res.ok && data.requirement) {
          setRequirements((prev) => {
            const idx = prev.findIndex(
              (r) =>
                r.id === data.requirement.id ||
                (r.studentId === selectedStudentId && r.documentType === documentType)
            );
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = data.requirement;
              return copy;
            }
            return [...prev, data.requirement];
          });
          setFeedback({
            type: "success",
            msg: `Successfully uploaded ${file.name} for ${selectedStudent?.name || "candidate"}.`,
          });
        } else {
          setFeedback({ type: "error", msg: data.error || "Failed to upload document" });
        }
      } catch (err: any) {
        setFeedback({ type: "error", msg: err.message });
      }
    };
    reader.readAsDataURL(file);
  };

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
      console.error("Audit calculation error:", err);
    } finally {
      setAuditLoading(false);
    }
  };

  useEffect(() => {
    if (selectedStudentId && activeTab === "audit") {
      runAudit(selectedStudentId);
    }
  }, [selectedStudentId, activeTab]);

  // Two-Key Toggle Director Key (Key 1)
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
        setStudentSchedules((prev) =>
          prev.map((ss) =>
            ss.id === studentScheduleId
              ? { ...ss, directorApproved: !currentVal, teacherAdmitted: !currentVal ? ss.teacherAdmitted : false }
              : ss
          )
        );
        setFeedback({
          type: "success",
          msg: !currentVal
            ? "Director Key 1 granted! Schedule slot now awaits Faculty Key 2."
            : "Director Key 1 revoked.",
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to update Director Key" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // Two-Key Batch Toggle
  const handleBatchToggleDirectorKey = async (studentScheduleIds: string[], value: boolean) => {
    try {
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentScheduleIds,
          keyType: "DIRECTOR",
          value,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStudentSchedules((prev) =>
          prev.map((ss) =>
            studentScheduleIds.includes(ss.id)
              ? { ...ss, directorApproved: value, teacherAdmitted: value ? ss.teacherAdmitted : false }
              : ss
          )
        );
        setFeedback({
          type: "success",
          msg: `Successfully ${value ? "granted" : "revoked"} Key 1 for ${studentScheduleIds.length} candidate slots.`,
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Batch action failed" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // Update Course Prerequisite
  const handleUpdateCoursePrerequisite = async (courseId: string, newPrereqId: string | null) => {
    try {
      const res = await fetch("/api/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: courseId,
          prerequisiteCourseId: newPrereqId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.course) {
        setCourses((prev) =>
          prev.map((c) => (c.id === courseId ? { ...c, prerequisiteCourseId: newPrereqId } : c))
        );
        setFeedback({
          type: "success",
          msg: `Prerequisite dependency updated for ${data.course.code}.`,
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to update prerequisite" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // Handle Save Equivalency Assessment
  const handleSaveAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !assessingCourseId) return;

    if (assessmentStatus === "CREDITED" && (!assessmentBasis || assessmentBasis.trim().length < 15)) {
      setFeedback({
        type: "error",
        msg: "Accreditation basis required: Please cite experiential evidence (minimum 15 characters).",
      });
      return;
    }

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
        setFeedback({ type: "success", msg: "Competency accreditation saved successfully!" });
        runAudit(selectedStudentId);
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to save assessment" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // Batch Accredit Foundational General Education
  const handleBatchAccreditGE = async (studentId: string) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;
    setBatchAccreditingGE(true);
    try {
      const studentProgId = student.programId || "prog_hrm";
      const studentCourses = courses.filter((c) => c.programId === studentProgId);
      const geCourses = studentCourses.filter(
        (c) =>
          c.code.startsWith("GE-") ||
          c.code.startsWith("NSTP") ||
          c.code.startsWith("PATH Fit") ||
          c.yearLevel === "First Year"
      );
      const uncreditedGE = geCourses.filter(
        (c) => !assessments.some((a) => a.studentId === studentId && a.courseId === c.id && a.status === "CREDITED")
      );

      if (uncreditedGE.length === 0) {
        setFeedback({ type: "success", msg: "All foundational General Education subjects are already credited." });
        return;
      }

      const payload = {
        assessments: uncreditedGE.map((c) => ({
          studentId,
          courseId: c.id,
          status: "CREDITED",
          creditSource: "PREVIOUS_TOR",
          grade: "1.25",
          basisExperience: `Accredited via previous collegiate Transcript of Records and validated General Education foundation per CHED ETEEAP EO 330.`,
        })),
      };

      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        const aRes = await fetch("/api/assessments");
        const aData = await aRes.json();
        if (aData.assessments) setAssessments(aData.assessments);
        runAudit(studentId);
        setFeedback({
          type: "success",
          msg: `Batch accredited ${uncreditedGE.length} foundational subjects for ${student.name} via TOR equivalency!`,
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to batch accredit" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setBatchAccreditingGE(false);
    }
  };

  // Handle Approve and Set Password
  const handleApproveAndSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApplicantForPassword || !applicantPasswordInput) return;
    setSettingPasswordLoading(true);
    try {
      const res = await fetch("/api/applicants", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicantId: selectedApplicantForPassword.id,
          password: applicantPasswordInput,
        }),
      });
      const data = await res.json();
      if (res.ok && data.applicant) {
        setApplicants((prev) =>
          prev.map((a) => (a.id === data.applicant.id ? data.applicant : a))
        );
        setPendingApplicantsCount((prev) => Math.max(0, prev - 1));
        setCredentialSlipModal({
          applicant: data.applicant,
          password: applicantPasswordInput,
        });
        setSelectedApplicantForPassword(null);
        setApplicantPasswordInput("");
        setFeedback({
          type: "success",
          msg: `Applicant ${data.applicant.name} approved! Initial login password set successfully.`,
        });
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("applicants-updated"));
        }
      } else {
        setFeedback({
          type: "error",
          msg: data.error || "Failed to set applicant password",
        });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSettingPasswordLoading(false);
    }
  };

  // Handle Schedule Interview
  const handleSaveInterviewSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingStudent) return;
    setSavingInterview(true);
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: schedulingStudent.id,
          interviewDate: interviewDateInput,
          interviewTime: interviewTimeInput,
          interviewVenue: interviewVenueInput,
          interviewNotes: interviewNotesInput,
          enrollmentStatus: "FOR_INTERVIEW",
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setStudents((prev) =>
          prev.map((s) => (s.id === schedulingStudent.id ? { ...s, ...data.user } : s))
        );
        setApplicants((prev) =>
          prev.map((a) => (a.id === schedulingStudent.id ? { ...a, ...data.user } : a))
        );
        setFeedback({
          type: "success",
          msg: `Initial interview for ${data.user.name} scheduled on ${interviewDateInput} at ${interviewTimeInput}.`,
        });
        setSchedulingStudent(null);
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to save schedule" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSavingInterview(false);
    }
  };

  // Handle Assign Faculty Assessor
  const handleAssignAssessor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningStudent || !selectedAssessorId) return;
    setSavingAssessor(true);
    try {
      const targetTeacher = teachers.find((t) => t.id === selectedAssessorId);
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: assigningStudent.id,
          assignedAssessorId: selectedAssessorId,
          enrollmentStatus: "FOR_ASSESSMENT",
          interviewNotes: assessorNotesInput || assigningStudent.interviewNotes || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setStudents((prev) =>
          prev.map((s) =>
            s.id === assigningStudent.id
              ? { ...s, ...data.user, assignedAssessor: targetTeacher }
              : s
          )
        );
        setFeedback({
          type: "success",
          msg: `Assessor ${targetTeacher?.name || "Faculty"} assigned! Candidate ${data.user.name} is now in FOR_ASSESSMENT stage.`,
        });
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("users-updated"));
        }
        setAssigningStudent(null);
        setSelectedAssessorId("");
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to assign assessor" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSavingAssessor(false);
    }
  };

  // Handle Add Program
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

  // Handle Add Subject Block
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

  // Handle Add Course
  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const targetProg = courseTargetProgramId || selectedProgramId;
      let codeToUse = newCourseCode.trim();
      let titleToUse = newCourseTitle.trim();
      let unitsToUse = newCourseUnits;

      if (courseSourceMode === "EXISTING") {
        const sourceCourse = courses.find((c) => c.id === selectedExistingCourseId);
        if (!sourceCourse) {
          setFeedback({ type: "error", msg: "Please select an existing course to import." });
          return;
        }
        codeToUse = sourceCourse.code;
        titleToUse = sourceCourse.title;
        unitsToUse = String(sourceCourse.units);
      }

      if (!codeToUse || !titleToUse) {
        setFeedback({ type: "error", msg: "Course code and title are required." });
        return;
      }

      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programId: targetProg,
          code: codeToUse,
          title: titleToUse,
          units: unitsToUse,
          prerequisiteCourseId: newCoursePrereq || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.course) {
        setCourses([...courses, data.course]);
        const pRes = await fetch("/api/programs");
        const pData = await pRes.json();
        if (pData.programs) setPrograms(pData.programs);
        setShowAddCourseModal(false);
        setNewCourseCode("");
        setNewCourseTitle("");
        setNewCoursePrereq("");
        setSelectedExistingCourseId("");
        setFeedback({
          type: "success",
          msg: `Course ${data.course.code} (${data.course.units} Units) added to curriculum successfully!`,
        });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to add course" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // Handle Add Schedule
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

  // Computed helper values
  const selectedProgram = programs.find((p) => p.id === selectedProgramId);
  const programCourses = courses.filter((c) => c.programId === selectedProgramId);
  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  const studentRequirements = useMemo(() => {
    if (!selectedStudentId) return [];
    return requirements.filter((r) => r.studentId === selectedStudentId);
  }, [requirements, selectedStudentId]);

  const approvedCount = useMemo(() => {
    return ETEEAP_10_REQUIREMENTS.filter((item) => {
      const req = studentRequirements.find((r) => r.documentType === item.type);
      return req?.status === "APPROVED";
    }).length;
  }, [studentRequirements]);

  const filteredReqDefinitions = useMemo(() => {
    return ETEEAP_10_REQUIREMENTS.filter((item) => {
      if (docFilter === "ALL") return true;
      const req = studentRequirements.find((r) => r.documentType === item.type);
      if (docFilter === "APPROVED") return req?.status === "APPROVED";
      if (docFilter === "REJECTED") return req?.status === "REJECTED";
      if (docFilter === "PENDING") return !req || req.status === "PENDING";
      return true;
    });
  }, [studentRequirements, docFilter]);

  // Key 1 pending count
  const pendingKey1Count = useMemo(() => {
    return studentSchedules.filter((ss) => !ss.directorApproved).length;
  }, [studentSchedules]);

  // Total candidates count
  const totalCandidatesCount = students.length + applicants.length;

  // Pipeline distribution count
  const pipelineCounts = useMemo(() => {
    const counts: Record<string, number> = {
      APPLICANT: 0,
      DOCUMENT_VERIFICATION: 0,
      FOR_INTERVIEW: 0,
      FOR_ASSESSMENT: 0,
      COR_PAYMENT_PENDING: 0,
      ENROLLED: 0,
      GRADUATED: 0,
    };
    [...students, ...applicants].forEach((u) => {
      const status = u.enrollmentStatus || "APPLICANT";
      if (counts[status] !== undefined) {
        counts[status]++;
      } else {
        counts.APPLICANT++;
      }
    });
    return counts;
  }, [students, applicants]);

  // Candidates ready for audit (Enrolled and have substantial credits)
  const auditReadyCandidates = useMemo(() => {
    return students.filter((s) => {
      const studentAss = assessments.filter((a) => a.studentId === s.id && a.status === "CREDITED");
      return studentAss.length >= 5 || s.enrollmentStatus === "ENROLLED";
    });
  }, [students, assessments]);

  // Lecture / Lab units parser
  const parseLecLab = (c: Course) => {
    const total = c.units || 0;
    if (c.unitsDisplay && c.unitsDisplay.includes("/")) {
      const parts = c.unitsDisplay.split("/");
      const lec = parseFloat(parts[0]) || 0;
      const lab = parseFloat(parts[1]) || 0;
      return { lec, lab, total };
    }
    return { lec: total, lab: 0, total };
  };

  // Program total lecture and lab hours
  const programLecLabTotals = useMemo(() => {
    let totalLec = 0;
    let totalLab = 0;
    let totalUnits = 0;
    programCourses.forEach((c) => {
      const { lec, lab, total } = parseLecLab(c);
      totalLec += lec;
      totalLab += lab;
      totalUnits += total;
    });
    return { totalLec, totalLab, totalUnits };
  }, [programCourses]);

  // Filtered Program Courses for Table View
  const filteredProgramCourses = useMemo(() => {
    return programCourses.filter((c) => {
      const matchesSearch =
        c.code.toLowerCase().includes(curriculumSearch.toLowerCase()) ||
        c.title.toLowerCase().includes(curriculumSearch.toLowerCase());
      const matchesYear = curriculumYearFilter === "ALL" || c.yearLevel === curriculumYearFilter;
      const matchesSem = curriculumSemesterFilter === "ALL" || c.semester === curriculumSemesterFilter;

      let matchesType = true;
      if (curriculumTypeFilter === "WITH_PREREQ") {
        matchesType = !!(c.prerequisiteCourseId || c.prerequisiteText);
      } else if (curriculumTypeFilter === "LAB") {
        matchesType = parseLecLab(c).lab > 0;
      } else if (curriculumTypeFilter === "TERMINAL") {
        const hasDependents = courses.some((d) => d.prerequisiteCourseId === c.id);
        matchesType = !hasDependents;
      }

      return matchesSearch && matchesYear && matchesSem && matchesType;
    });
  }, [
    programCourses,
    curriculumSearch,
    curriculumYearFilter,
    curriculumSemesterFilter,
    curriculumTypeFilter,
    courses,
  ]);

  return (
    <div className="space-y-6">
      {/* Top Directorate Banner */}
      <div className="rounded-2xl psu-gradient p-6 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-black mb-2 shadow-inner">
              <img src="/palsu-logo.png" alt="PalSU" className="w-4 h-4 object-contain drop-shadow" />
              <span>Office of the University ETEEAP Director • Palawan State University</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              ETEEAP Academic Governance &amp; Executive Directorate
            </h1>
            <p className="text-blue-100/90 text-xs md:text-sm mt-1 max-w-2xl leading-relaxed">
              Executive authority for curricular accreditation, BOR Resolution 62 compliance, Two-Key schedule admissions, prior learning evaluation, and institutional graduation audit clearance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold transition-all shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Course</span>
            </button>
            <button
              onClick={() => setShowAddScheduleModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold shadow-md transition-all hover:scale-105"
            >
              <Clock className="w-4 h-4" />
              <span>Open Schedule</span>
            </button>
          </div>
        </div>
      </div>

      {/* Global Feedback Alert Toast */}
      {feedback && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl text-sm font-semibold border shadow-sm transition-all ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-900 border-emerald-200"
              : "bg-rose-50 text-rose-900 border-rose-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{feedback.msg}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 text-xs font-bold ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Live Alert for Pending Applicant Setup */}
      {pendingApplicantsCount > 0 && (
        <div
          onClick={() => handleTabSwitch("applicants")}
          className="cursor-pointer p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 shadow-sm hover:bg-amber-100/90 transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black animate-bounce shadow-sm shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-slate-900">
                  Institutional Intake Alert: {pendingApplicantsCount} Candidate Application{pendingApplicantsCount > 1 ? "s" : ""} Pending Review
                </span>
                <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Password Setup Required
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Review submitted application forms, endorse eligibility, and activate student portal access credentials.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 group-hover:translate-x-1.5 transition-transform shrink-0 pl-2">
            <span>Review Applications</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      )}

      {/* Sleek Tab Navigation Bar with Active Badges */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900 text-white shadow-lg border border-slate-800 overflow-x-auto scrollbar-none">
        <button
          onClick={() => handleTabSwitch("overview")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "overview"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-300 hover:text-white hover:bg-slate-800"
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Executive Overview</span>
        </button>

        <button
          onClick={() => handleTabSwitch("approvals")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "approvals"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-300 hover:text-white hover:bg-slate-800"
          }`}
        >
          <KeyRound className="w-4 h-4 text-amber-400" />
          <span>Two-Key Approvals</span>
          {pendingKey1Count > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-slate-950">
              {pendingKey1Count}
            </span>
          )}
        </button>

        <button
          onClick={() => handleTabSwitch("curriculum")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "curriculum"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-300 hover:text-white hover:bg-slate-800"
          }`}
        >
          <GraduationCap className="w-4 h-4 text-emerald-400" />
          <span>Curriculum &amp; Prerequisites</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800">
            BOR 62
          </span>
        </button>

        <button
          onClick={() => handleTabSwitch("audit")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "audit"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-300 hover:text-white hover:bg-slate-800"
          }`}
        >
          <ClipboardList className="w-4 h-4 text-blue-400" />
          <span>Graduation Clearance Audit</span>
        </button>

        <button
          onClick={() => handleTabSwitch("blocks")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "blocks"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-300 hover:text-white hover:bg-slate-800"
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Modular Blocks</span>
        </button>

        <button
          onClick={() => handleTabSwitch("schedules")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "schedules"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-300 hover:text-white hover:bg-slate-800"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Class Schedules</span>
        </button>

        <button
          onClick={() => handleTabSwitch("applicants")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "applicants"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-300 hover:text-white hover:bg-slate-800"
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>New Applicants</span>
          {pendingApplicantsCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-slate-950 animate-pulse">
              {pendingApplicantsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => handleTabSwitch("interviews")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "interviews"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-300 hover:text-white hover:bg-slate-800"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Candidate Interviews</span>
        </button>

        <button
          onClick={() => handleTabSwitch("documents")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "documents"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-300 hover:text-white hover:bg-slate-800"
          }`}
        >
          <FileCheck className="w-4 h-4 text-emerald-400" />
          <span>10-Point Checklist</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800">
            CHED List
          </span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1: EXECUTIVE OVERVIEW & KPI GOVERNANCE COMMAND CENTER
      ========================================================================= */}
      {activeTab === "overview" && (
        <div id="overview" className="space-y-6 scroll-mt-20">
          {/* Executive KPI Metric Tiles */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Total Candidates
              </span>
              <div className="text-3xl font-black text-slate-900">{totalCandidatesCount}</div>
              <p className="text-[11px] text-slate-500">
                {students.length} active students • {applicants.length} applicants
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
              <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wider block">
                Active Admissions Pipeline
              </span>
              <div className="text-3xl font-black text-blue-900">
                {pipelineCounts.APPLICANT +
                  pipelineCounts.DOCUMENT_VERIFICATION +
                  pipelineCounts.FOR_INTERVIEW +
                  pipelineCounts.FOR_ASSESSMENT +
                  pipelineCounts.COR_PAYMENT_PENDING}
              </div>
              <p className="text-[11px] text-slate-500">Across 5 intake stages</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
              <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">
                Official Curricula
              </span>
              <div className="text-3xl font-black text-emerald-800">5 Programs</div>
              <p className="text-[11px] text-emerald-700 font-semibold">100% BOR Res 62 Compliant</p>
            </div>

            <div
              onClick={() => handleTabSwitch("approvals")}
              className="p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 shadow-sm space-y-1 cursor-pointer hover:bg-amber-100/80 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">
                  Pending Key 1
                </span>
                <KeyRound className="w-4 h-4 text-amber-600 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-black text-amber-900">{pendingKey1Count}</div>
              <p className="text-[11px] text-amber-800 font-bold flex items-center gap-1">
                <span>Requires Director Key</span>
                <ArrowRight className="w-3 h-3" />
              </p>
            </div>

            <div
              onClick={() => handleTabSwitch("audit")}
              className="p-5 rounded-2xl bg-purple-50 border-2 border-purple-200 shadow-sm space-y-1 cursor-pointer hover:bg-purple-100/80 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-purple-900 uppercase tracking-wider block">
                  Graduation Ready Audit
                </span>
                <ClipboardList className="w-4 h-4 text-purple-600 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-black text-purple-950">{auditReadyCandidates.length}</div>
              <p className="text-[11px] text-purple-800 font-bold flex items-center gap-1">
                <span>Auditable candidates</span>
                <ArrowRight className="w-3 h-3" />
              </p>
            </div>
          </div>

          {/* Official PalSU Curricula Coverage Cards (5 Official Programs) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-900" />
                  <span>Curricular Governance Across the 5 Official PalSU Curricula</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Enforcing Board of Regents Resolution No. 62, Series of 2019 and CHED CMO Curricular Standards.
                </p>
              </div>
              <button
                onClick={() => handleTabSwitch("curriculum")}
                className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1"
              >
                <span>Curriculum Builder</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {Object.entries(PALSU_OFFICIAL_CURRICULA).map(([code, meta]) => {
                const prog = programs.find((p) => p.code === code);
                const progCoursesList = courses.filter((c) => c.programId === prog?.id);
                const enrolledInProg = students.filter((s) => s.programId === prog?.id).length;

                return (
                  <div
                    key={code}
                    className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-blue-400 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-blue-950 text-sm">{code}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-900 border border-blue-200">
                          {meta.units} Units
                        </span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800 line-clamp-1">{meta.major}</h4>
                      <p className="text-[10px] text-slate-500 font-mono">{meta.docRef}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-[11px]">
                      <div className="flex justify-between text-slate-600">
                        <span>Courses Catalogued:</span>
                        <span className="font-bold text-slate-900">{progCoursesList.length}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Enrolled Candidates:</span>
                        <span className="font-bold text-blue-900">{enrolledInProg}</span>
                      </div>
                      <button
                        onClick={() => {
                          if (prog) setSelectedProgramId(prog.id);
                          handleTabSwitch("curriculum");
                        }}
                        className="w-full mt-2 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-800 hover:text-blue-900 text-xs font-bold transition-colors flex items-center justify-center gap-1"
                      >
                        <span>Inspect Matrix</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Admission Pipeline Stage Flow */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">
                  Active Admissions Pipeline &amp; Candidate Funnel
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time candidate progression through the official 7-stage institutional workflow.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-600">
                Total in Process: {totalCandidatesCount} Candidates
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-7 gap-2 text-center text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Stage 1</span>
                <span className="text-base font-black text-slate-800">{pipelineCounts.APPLICANT}</span>
                <span className="text-[10px] text-slate-600 block mt-0.5">Intake</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Stage 2</span>
                <span className="text-base font-black text-amber-700">{pipelineCounts.DOCUMENT_VERIFICATION}</span>
                <span className="text-[10px] text-slate-600 block mt-0.5">CHED 10-Pt</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Stage 3</span>
                <span className="text-base font-black text-blue-700">{pipelineCounts.FOR_INTERVIEW}</span>
                <span className="text-[10px] text-slate-600 block mt-0.5">Interview</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Stage 4</span>
                <span className="text-base font-black text-purple-700">{pipelineCounts.FOR_ASSESSMENT}</span>
                <span className="text-[10px] text-slate-600 block mt-0.5">Evaluation</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Stage 5</span>
                <span className="text-base font-black text-indigo-700">{pipelineCounts.COR_PAYMENT_PENDING}</span>
                <span className="text-[10px] text-slate-600 block mt-0.5">COR Billing</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] uppercase font-bold text-emerald-600 block">Stage 6</span>
                <span className="text-base font-black text-emerald-800">{pipelineCounts.ENROLLED}</span>
                <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">Enrolled</span>
              </div>
              <div className="p-3 rounded-xl bg-blue-900 text-white">
                <span className="text-[10px] uppercase font-bold text-blue-200 block">Stage 7</span>
                <span className="text-base font-black text-white">{pipelineCounts.GRADUATED}</span>
                <span className="text-[10px] text-blue-100 font-bold block mt-0.5">Graduated</span>
              </div>
            </div>
          </div>

          {/* Quick Action Shortcuts Command Desk */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-blue-950 text-white shadow-lg space-y-4">
            <div>
              <h3 className="font-extrabold text-base text-white">
                Director Governance Command Actions
              </h3>
              <p className="text-xs text-blue-200/80">
                Instant shortcuts to key academic and regulatory executive workflows.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <button
                onClick={() => handleTabSwitch("approvals")}
                className="p-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all hover:-translate-y-0.5 space-y-1"
              >
                <div className="flex items-center justify-between text-amber-300">
                  <KeyRound className="w-5 h-5" />
                  <span className="text-xs font-black">{pendingKey1Count} Pending</span>
                </div>
                <div className="font-bold text-sm text-white">Two-Key Approvals</div>
                <p className="text-[11px] text-blue-200/70">Batch or grant Director Key 1</p>
              </button>

              <button
                onClick={() => handleTabSwitch("interviews")}
                className="p-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all hover:-translate-y-0.5 space-y-1"
              >
                <div className="flex items-center justify-between text-purple-300">
                  <UserCheck className="w-5 h-5" />
                  <span className="text-xs font-black">Assessor Queue</span>
                </div>
                <div className="font-bold text-sm text-white">Candidate Allocations</div>
                <p className="text-[11px] text-blue-200/70">Assign candidates to assessors</p>
              </button>

              <button
                onClick={() => handleTabSwitch("audit")}
                className="p-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all hover:-translate-y-0.5 space-y-1"
              >
                <div className="flex items-center justify-between text-emerald-300">
                  <ClipboardList className="w-5 h-5" />
                  <span className="text-xs font-black">Clearance</span>
                </div>
                <div className="font-bold text-sm text-white">Graduation Audit Engine</div>
                <p className="text-[11px] text-blue-200/70">Print official clearance certificate</p>
              </button>

              <button
                onClick={() => handleTabSwitch("curriculum")}
                className="p-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all hover:-translate-y-0.5 space-y-1"
              >
                <div className="flex items-center justify-between text-blue-300">
                  <GitBranch className="w-5 h-5" />
                  <span className="text-xs font-black">Graph Tree</span>
                </div>
                <div className="font-bold text-sm text-white">Prerequisite Builder</div>
                <p className="text-[11px] text-blue-200/70">Visual dependency tracks</p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: TWO-KEY ADMISSIONS MANAGER (KEY 1 DIRECTOR CLEARANCE)
      ========================================================================= */}
      {activeTab === "approvals" && (
        <div id="approvals" className="space-y-6 scroll-mt-20">
          <TwoKeyAdmissionsManager
            studentSchedules={studentSchedules}
            students={students}
            courses={courses}
            assessments={assessments}
            onToggleDirectorKey={handleToggleDirectorKey}
            onBatchToggleDirectorKey={handleBatchToggleDirectorKey}
          />
        </div>
      )}

      {/* =========================================================================
          TAB 3: CURRICULUM & PREREQUISITE MATRIX BUILDER (BOR RESOLUTION 62)
      ========================================================================= */}
      {activeTab === "curriculum" && (
        <div id="curriculum" className="space-y-6 scroll-mt-20">
          {/* Degree Program Selector & View Mode Switch */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1">
                Select Degree Program (5 Official PalSU Tracks)
              </label>
              <select
                value={selectedProgramId}
                onChange={(e) => setSelectedProgramId(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 font-extrabold text-sm text-blue-950 bg-white focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
              >
                <option value="">-Select Program-</option>
                {programs.map((p) => {
                  const pCourses = courses.filter((c) => c.programId === p.id);
                  const unitsCount =
                    pCourses.length > 0
                      ? pCourses.reduce((sum, c) => sum + (c.units || 0), 0)
                      : p.totalUnits;
                  return (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.title} ({unitsCount} Units)
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedProgram && (
                <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold">
                  <button
                    onClick={() => setCurriculumViewMode("TABLE")}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      curriculumViewMode === "TABLE"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Matrix Table
                  </button>
                  <button
                    onClick={() => setCurriculumViewMode("GRAPH")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                      curriculumViewMode === "GRAPH"
                        ? "bg-blue-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>Dependency Graph</span>
                  </button>
                </div>
              )}

              <button
                onClick={() => setShowAddProgramModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm"
              >
                <FolderPlus className="w-4 h-4" />
                <span>Add Program</span>
              </button>
              {selectedProgram && (
                <button
                  onClick={() => {
                    setCourseTargetProgramId(selectedProgramId);
                    setShowAddCourseModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Course</span>
                </button>
              )}
            </div>
          </div>

          {/* Official BOR Resolution 62 Regulatory Compliance Banner & Courses Display */}
          {selectedProgram ? (
            <>
              <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50/80 to-indigo-50/40 p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-black text-lg text-blue-950">{selectedProgram.code}</span>
                      <span className="text-slate-300">•</span>
                      <span className="font-extrabold text-slate-800 text-sm">{selectedProgram.title}</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Authority:{" "}
                      <strong>
                        {PALSU_OFFICIAL_CURRICULA[selectedProgram.code]?.borRes || "BOR Resolution No. 62, Series of 2019"}
                      </strong>{" "}
                      • Ref:{" "}
                      <code className="font-mono font-bold text-blue-900">
                        {PALSU_OFFICIAL_CURRICULA[selectedProgram.code]?.docRef || "PSU-CIM-CUR"}
                      </code>{" "}
                      • Compliance:{" "}
                      <span className="font-semibold">
                        {PALSU_OFFICIAL_CURRICULA[selectedProgram.code]?.chedCMO || "CHED CMO Accredited"}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-white border border-blue-200 text-blue-900 text-xs font-black shadow-xs">
                      {programLecLabTotals.totalUnits || selectedProgram.totalUnits} Units Required
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white border border-purple-200 text-purple-900 text-xs font-black shadow-xs">
                      {programLecLabTotals.totalLec} Lec / {programLecLabTotals.totalLab} Lab Units
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-1 shadow-xs">
                      <BadgeCheck className="w-4 h-4 text-emerald-600" />
                      <span>CHED Deputized</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Sub-view: Visual Graph vs Table Matrix */}
              {curriculumViewMode === "GRAPH" ? (
                <PrerequisiteGraphView
                  program={selectedProgram || null}
                  courses={programCourses}
                  allCourses={courses}
                  onUpdatePrerequisite={handleUpdateCoursePrerequisite}
                />
              ) : (
                <div className="space-y-4">
                  {/* Table Search & Filters Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white border border-slate-200 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search subject code or title..."
                          value={curriculumSearch}
                          onChange={(e) => setCurriculumSearch(e.target.value)}
                          className="pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 font-medium focus:ring-2 focus:ring-blue-500 w-52"
                        />
                      </div>

                      <select
                        value={curriculumYearFilter}
                        onChange={(e) => setCurriculumYearFilter(e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold bg-white"
                      >
                        <option value="ALL">All Year Levels</option>
                        <option value="First Year">First Year</option>
                        <option value="Second Year">Second Year</option>
                        <option value="Third Year">Third Year</option>
                        <option value="Fourth Year">Fourth Year</option>
                        {selectedProgram?.code === "BSPetE" && <option value="Fifth Year">Fifth Year</option>}
                      </select>

                      <select
                        value={curriculumSemesterFilter}
                        onChange={(e) => setCurriculumSemesterFilter(e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold bg-white"
                      >
                        <option value="ALL">All Semesters</option>
                        <option value="First Semester">First Semester</option>
                        <option value="Second Semester">Second Semester</option>
                      </select>

                      <select
                        value={curriculumTypeFilter}
                        onChange={(e) => setCurriculumTypeFilter(e.target.value as any)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold bg-white"
                      >
                        <option value="ALL">All Course Types</option>
                        <option value="WITH_PREREQ">Has Prerequisite</option>
                        <option value="LAB">Has Laboratory Units</option>
                        <option value="TERMINAL">Terminal Courses</option>
                      </select>
                    </div>

                    <span className="font-extrabold text-slate-700">
                      Showing {filteredProgramCourses.length} of {programCourses.length} Subjects
                    </span>
                  </div>

                  {/* Course Matrix Table */}
                  <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-3">Course Code &amp; Term</th>
                            <th className="px-4 py-3">Subject Title</th>
                            <th className="px-4 py-3">Lecture / Lab Breakdown</th>
                            <th className="px-4 py-3">Enforced Prerequisite</th>
                            <th className="px-4 py-3">Dependent Unlocked Tracks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredProgramCourses.map((c) => {
                            const prereq = courses.find((p) => p.id === c.prerequisiteCourseId);
                            const dependents = courses.filter((d) => d.prerequisiteCourseId === c.id);
                            const { lec, lab, total } = parseLecLab(c);

                            return (
                              <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="px-4 py-3">
                                  <span className="font-black text-blue-900 text-sm">{c.code}</span>
                                  <span className="text-[11px] text-slate-400 block font-medium">
                                    {[c.yearLevel, c.semester].filter(Boolean).join(" • ")}
                                  </span>
                                </td>
                                <td className="px-4 py-3 font-semibold text-slate-800">{c.title}</td>
                                <td className="px-4 py-3">
                                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold">
                                    <span>{total} Units</span>
                                    <span className="text-slate-400">•</span>
                                    <span className="text-[11px] text-slate-600">
                                      {lab > 0 ? `${lec} Lec / ${lab} Lab` : `${lec} Lec / 0 Lab`}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  {prereq || c.prerequisiteText ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-300">
                                      <span>Prereq: {c.prerequisiteText || prereq?.code}</span>
                                    </span>
                                  ) : (
                                    <span className="text-xs text-slate-400 italic">None (Entry Level)</span>
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  {dependents.length > 0 ? (
                                    <div className="flex flex-wrap gap-1">
                                      {dependents.map((dep) => (
                                        <span
                                          key={dep.id}
                                          className="px-2 py-0.5 bg-blue-50 text-blue-800 rounded border border-blue-200 text-[11px] font-bold"
                                        >
                                          {dep.code}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="text-xs text-slate-400">Terminal Subject</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot className="bg-slate-50 border-t-2 border-slate-200 font-bold text-xs text-slate-800">
                          <tr>
                            <td colSpan={2} className="px-4 py-3 text-right uppercase tracking-wider text-[11px] text-slate-600">
                              Total Curriculum Credit Units:
                            </td>
                            <td className="px-4 py-3">
                              <span className="px-2.5 py-1 rounded-md bg-blue-900 text-white font-black text-xs">
                                {programLecLabTotals.totalUnits} Units ({programLecLabTotals.totalLec}L / {programLecLabTotals.totalLab}Lab)
                              </span>
                            </td>
                            <td colSpan={2} className="px-4 py-3 text-slate-500 font-normal italic">
                              Official PalSU Board of Regents Resolution No. 62, s. 2019
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Empty State when no program is selected */
            <div className="p-12 text-center rounded-2xl border-2 border-dashed border-slate-300 bg-white space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-900 flex items-center justify-center mx-auto">
                <BookOpen className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-base text-slate-900">
                  No Degree Program Selected
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Please select one of the 5 official PalSU curricula from the dropdown above (e.g. BSBA-BE, BSBA-FM, BSBA-HRM, BSBA-MM, or BSPetE) to display its curriculum subjects, prerequisite chains, and course breakdown.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 4: PRIOR LEARNING REVIEW (RESTRICTED TO FACULTY ASSESSORS)
      ========================================================================= */}
      {activeTab === "assessments" && (
        <div id="assessments" className="rounded-2xl border border-amber-200 bg-amber-50/80 p-8 text-center space-y-4 shadow-sm scroll-mt-20">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center mx-auto shadow-xs">
            <Award className="w-8 h-8 text-amber-700" />
          </div>
          <div className="max-w-lg mx-auto space-y-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-black bg-amber-200 text-amber-900 uppercase tracking-wider border border-amber-300">
              Assessor-Restricted Module
            </span>
            <h3 className="text-xl font-black text-slate-900">
              Prior Learning Review is Restricted Exclusively to Assigned Faculty Assessors
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              In accordance with PalSU BOR Resolution No. 62, s. 2019 and CHED CMO accreditation standards, candidate prior learning evaluations, portfolio assessments, and subject crediting must be conducted strictly by the appointed Faculty Assessor in the Faculty Assessor Workstation.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => handleTabSwitch("interviews")}
              className="px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition-all inline-flex items-center gap-2"
            >
              <UserCheck className="w-4 h-4 text-amber-400" />
              <span>Go to Candidate Interviews &amp; Assessor Allocation</span>
            </button>
            <a
              href="/dashboard/teacher#assessments"
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold shadow-xs transition-all inline-flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4 text-blue-700" />
              <span>Open Assessor Workstation</span>
            </a>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 5: GRADUATION CLEARANCE & INSTITUTIONAL AUDIT ENGINE
      ========================================================================= */}
      {activeTab === "audit" && (
        <div id="audit" className="space-y-6 scroll-mt-20">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1">
                Select Candidate to Audit for Graduation Clearance
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 font-extrabold text-sm text-blue-950 bg-white"
              >
                <option value="">-Select Candidate-</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.email} ({programs.find((p) => p.id === s.programId)?.code || "Candidate"})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => runAudit(selectedStudentId)}
                disabled={auditLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm"
              >
                <RefreshCw className={`w-4 h-4 ${auditLoading ? "animate-spin" : ""}`} />
                <span>{auditLoading ? "Auditing..." : "Re-Calculate Audit"}</span>
              </button>

              {auditResult && (
                <button
                  onClick={() => setShowClearanceModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Official Clearance Certificate</span>
                </button>
              )}
            </div>
          </div>

          {auditResult && (
            <div className="space-y-6">
              {/* Executive Summary Card */}
              <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-black text-blue-900 uppercase tracking-wider">
                      Official ETEEAP Academic Audit
                    </span>
                    <h2 className="text-2xl font-black text-slate-900 mt-0.5">
                      {auditResult.studentName} — {auditResult.programCode}
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">{auditResult.programTitle}</p>
                  </div>

                  <div>
                    {auditResult.isClearedForGraduation ? (
                      <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-sm">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        <span>CLEARED FOR GRADUATION</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black bg-amber-100 text-amber-900 border border-amber-300 shadow-sm">
                        <AlertCircle className="w-5 h-5 text-amber-600" />
                        <span>IN PROGRESS ({auditResult.completionPercentage}% Complete)</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Bar & Metric Numbers */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-extrabold">
                    <span className="text-slate-600">
                      Earned Units: {auditResult.earnedUnits} / {auditResult.totalRequiredUnits} Units Required
                    </span>
                    <span className="text-blue-900 font-black text-sm">
                      {auditResult.completionPercentage}%
                    </span>
                  </div>
                  <div className="w-full h-3.5 rounded-full bg-slate-100 overflow-hidden p-0.5 border border-slate-200">
                    <div
                      className="h-full rounded-full bg-blue-900 transition-all duration-500"
                      style={{ width: `${auditResult.completionPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Deficiency Summary Bar */}
                {!auditResult.isClearedForGraduation && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs flex items-center justify-between">
                    <div className="flex items-center gap-2 text-amber-900 font-bold">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        Remaining Deficiencies: {Math.max(0, auditResult.totalRequiredUnits - auditResult.earnedUnits)} Units to complete before graduation clearance.
                      </span>
                    </div>
                    <span className="text-amber-800 font-semibold">
                      {auditResult.courses.filter((c) => !c.isCreditedOrPassed).length} subjects pending
                    </span>
                  </div>
                )}
              </div>

              {/* Course-by-Course Audit Table */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50 font-bold text-sm text-slate-900">
                  Curriculum Competency Audit Breakdown ({auditResult.courses.length} Listed Subjects)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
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
                          <td className="px-4 py-3 font-black text-blue-900">{item.course.code}</td>
                          <td className="px-4 py-3 font-medium text-slate-800">{item.course.title}</td>
                          <td className="px-4 py-3 text-xs font-bold text-slate-700">{item.course.units}</td>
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
                          <td className="px-4 py-3 text-xs font-mono font-bold text-slate-900">
                            {item.grade || "—"}
                          </td>
                          <td className="px-4 py-3">
                            {item.isCreditedOrPassed ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                <span>Satisfied</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                                <AlertCircle className="w-4 h-4 text-amber-600" />
                                <span>Unfulfilled</span>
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

      {/* =========================================================================
          TAB 6: MODULAR BLOCKS CONFIGURATION
      ========================================================================= */}
      {activeTab === "blocks" && (
        <div id="blocks" className="space-y-6 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Academic Blocks &amp; Modular Term Configuration
              </h3>
              <p className="text-xs text-slate-500">
                Define accelerated terms, subject load limits, and automated grading cutoff dates.
              </p>
            </div>
            <button
              onClick={() => setShowAddBlockModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-sm"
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
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 hover:border-blue-400 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-blue-900 text-amber-400 font-black text-sm">
                        B{b.blockNumber}
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 text-base">
                          Subject Block {b.blockNumber}
                        </h4>
                        <span className="text-xs text-slate-500">AY 2025-2026 Modular Term</span>
                      </div>
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      Active Term
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 block">Term Duration</span>
                      <span className="font-bold text-slate-800">
                        {new Date(b.startDate).toLocaleDateString()} –{" "}
                        {new Date(b.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Grading Cutoff</span>
                      <span className="font-bold text-rose-700">
                        {new Date(b.gradingDeadline).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Max Subject Cap</span>
                      <span className="font-bold text-slate-800">
                        {b.maxSubjects} Subjects / Student
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Open Schedules</span>
                      <span className="font-bold text-blue-900">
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

      {/* =========================================================================
          TAB 7: CLASS SCHEDULES & TIMESLOTS
      ========================================================================= */}
      {activeTab === "schedules" && (
        <div id="schedules" className="space-y-6 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Class Schedules &amp; Section Timeslots
              </h3>
              <p className="text-xs text-slate-500">
                Evening (M-F 6:00–9:30 PM) &amp; Weekend Intensive Slots (Saturday &amp; Sunday)
              </p>
            </div>
            <button
              onClick={() => setShowAddScheduleModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Create Schedule Section</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {schedules.map((s) => {
              const enrolledInSched = studentSchedules.filter((ss) => ss.scheduleId === s.id).length;

              return (
                <div
                  key={s.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 hover:border-blue-400 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-blue-900 text-base">
                            {s.course?.code || "Subject"}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                            {s.section || "Section A"}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-700 line-clamp-1 mt-0.5">
                          {s.course?.title}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200">
                        {enrolledInSched}/{s.maxCapacity}
                      </span>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-2">
                      <div className="flex items-center gap-2 text-slate-700">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <span className="font-bold">{s.dayOfWeek}</span>
                        <span className="text-slate-400">•</span>
                        <span>
                          {s.startTime} – {s.endTime}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Building className="w-4 h-4 text-slate-400" />
                        <span>{s.room || "Google Classroom Virtual Room"}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                      <span className="text-slate-500 font-medium">Assigned Faculty:</span>
                      {s.teacher ? (
                        <span className="font-bold text-purple-900 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                          {s.teacher.name}
                        </span>
                      ) : (
                        <span className="font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-300">
                          Available for Bidding
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => {
                        setPrintableSchedule(s);
                        setPrintableFormType("ROSTER");
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 text-xs font-bold transition-all shadow-xs"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-800" />
                      <span>Print Roster</span>
                    </button>
                    <button
                      onClick={() => {
                        setPrintableSchedule(s);
                        setPrintableFormType("GRADES");
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold transition-all shadow-xs"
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

      {/* =========================================================================
          TAB 8: NEW APPLICANTS DESK
      ========================================================================= */}
      {activeTab === "applicants" && (
        <div id="applicants" className="space-y-6 scroll-mt-20">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                New Candidate Application Queue ({applicants.length} Total Intake)
              </h3>
              <p className="text-xs text-slate-500">
                Review submitted formal ETEEAP Application Forms and provision portal credentials.
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-300">
              {pendingApplicantsCount} Pending Approval &amp; Password
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Applicant Name</th>
                    <th className="px-4 py-3">Preferred Program</th>
                    <th className="px-4 py-3">Submission Date</th>
                    <th className="px-4 py-3">Account Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applicants.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <span className="font-black text-slate-900">{a.name}</span>
                        <span className="text-xs text-slate-500 block">{a.email}</span>
                      </td>
                      <td className="px-4 py-3 font-bold text-blue-900">
                        {a.applicationData?.firstPriorityProgramTitle || "ETEEAP Degree"}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : "Recent"}
                      </td>
                      <td className="px-4 py-3">
                        {a.isApproved && a.passwordSet ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Activated</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-300">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                            <span>Needs Password</span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => setSelectedApplicantForView(a)}
                          className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all"
                        >
                          View Form
                        </button>
                        {(!a.isApproved || !a.passwordSet) && (
                          <button
                            onClick={() => setSelectedApplicantForPassword(a)}
                            className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold shadow-sm transition-all"
                          >
                            Set Password
                          </button>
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

      {/* =========================================================================
          TAB 9: CANDIDATE INTERVIEWS DESK
      ========================================================================= */}
      {activeTab === "interviews" && (
        <div id="interviews" className="space-y-6 scroll-mt-20">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Candidate Initial Interviews &amp; Assessor Assignment Desk
              </h3>
              <p className="text-xs text-slate-500">
                Conduct executive admissions interviews, verify qualifications, and designate college faculty assessors.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <button
                onClick={() => setInterviewFilter("ALL")}
                className={`px-3 py-1.5 rounded-xl font-bold ${
                  interviewFilter === "ALL" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setInterviewFilter("FOR_INTERVIEW")}
                className={`px-3 py-1.5 rounded-xl font-bold ${
                  interviewFilter === "FOR_INTERVIEW" ? "bg-blue-900 text-white" : "bg-blue-50 text-blue-900"
                }`}
              >
                For Interview
              </button>
              <button
                onClick={() => setInterviewFilter("FOR_ASSESSMENT")}
                className={`px-3 py-1.5 rounded-xl font-bold ${
                  interviewFilter === "FOR_ASSESSMENT" ? "bg-purple-900 text-white" : "bg-purple-50 text-purple-900"
                }`}
              >
                For Assessment
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Candidate</th>
                    <th className="px-4 py-3">Target Degree</th>
                    <th className="px-4 py-3">Scheduled Interview</th>
                    <th className="px-4 py-3">Assigned Assessor</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students
                    .filter((s) => {
                      if (interviewFilter === "FOR_INTERVIEW") return s.enrollmentStatus === "FOR_INTERVIEW";
                      if (interviewFilter === "FOR_ASSESSMENT") return s.enrollmentStatus === "FOR_ASSESSMENT";
                      return true;
                    })
                    .map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <span className="font-black text-slate-900">{s.name}</span>
                          <span className="text-xs text-slate-500 block">{s.email}</span>
                        </td>
                        <td className="px-4 py-3 font-bold text-blue-900">
                          {programs.find((p) => p.id === s.programId)?.code || "ETEEAP Degree"}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {s.interviewDate ? (
                            <div className="font-semibold text-slate-800">
                              <span>{s.interviewDate}</span>
                              <span className="text-slate-400 block">{s.interviewTime}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Unscheduled</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {s.assignedAssessor ? (
                            <span className="font-bold text-purple-900 bg-purple-50 px-2.5 py-0.5 rounded-md border border-purple-200">
                              {s.assignedAssessor.name}
                            </span>
                          ) : (
                            <span className="text-amber-800 font-semibold">Unassigned</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            onClick={() => {
                              setSchedulingStudent(s);
                              setInterviewDateInput(s.interviewDate || new Date().toISOString().split("T")[0]);
                              setInterviewTimeInput(s.interviewTime || "10:00 AM - 11:00 AM");
                              setInterviewVenueInput(
                                s.interviewVenue || "Office of the University ETEEAP Director, PalSU Main Campus"
                              );
                              setInterviewNotesInput(s.interviewNotes || "");
                            }}
                            className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold"
                          >
                            Schedule
                          </button>
                          <button
                            onClick={() => {
                              setAssigningStudent(s);
                              setSelectedAssessorId(s.assignedAssessorId || "");
                              setAssessorNotesInput(s.interviewNotes || "");
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-purple-900 hover:bg-purple-800 text-white text-xs font-bold"
                          >
                            Assign Assessor
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB: 10-POINT CHED REGULATORY APPLICATION CHECKLIST
      ========================================================================= */}
      {activeTab === "documents" && (
        <section id="documents" className="space-y-4 scroll-mt-20">
          {/* Candidate Selector Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-900 shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Active Candidate Document Dossier
                </label>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 font-bold text-sm text-slate-900 bg-white min-w-72 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-Select Candidate-</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.email}) — Status: {s.enrollmentStatus || "APPLICANT"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {selectedStudent && (
              <div className="flex items-center gap-4 border-t sm:border-t-0 sm:border-l border-slate-200 pt-3 sm:pt-0 sm:pl-6">
                <div>
                  <div className="text-xs text-slate-500 font-medium">Document Progress</div>
                  <div className="text-xl font-black text-slate-900">
                    {approvedCount} <span className="text-slate-400 text-sm">/ 10 Approved</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 font-medium">Enrollment Stage</div>
                  <span
                    className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      selectedStudent.enrollmentStatus === "ENROLLED"
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        : "bg-amber-100 text-amber-800 border border-amber-300"
                    }`}
                  >
                    {selectedStudent.enrollmentStatus || "APPLICANT"}
                  </span>
                </div>
                <button
                  onClick={() => setShowEndorsementModal(true)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition-all shrink-0"
                  title="Print official admission endorsement slip"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Endorsement</span>
                </button>
              </div>
            )}
          </div>

          {/* Only show items on CHED-Mandated 10 ETEEAP Application Checklist Items when a candidate is selected */}
          {!selectedStudent ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-blue-100/80 text-blue-900 border border-blue-200 flex items-center justify-center mx-auto shadow-xs mb-3">
                <FileCheck className="w-8 h-8 text-blue-800" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                No Candidate Selected
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
                Please choose a candidate from the <strong>&quot;Active Candidate Document Dossier&quot;</strong> selector above to view and verify their CHED-Mandated 10 ETEEAP Application Checklist Items.
              </p>
            </div>
          ) : (
            /* 10-Item Document Verification Queue Table */
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-emerald-700" />
                    <span>CHED-Mandated 10 ETEEAP Application Checklist Items</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Inspect submitted documents, preview digital scans, and mark Approved or Rejected with institutional remarks.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-xs">
                    <span className="text-slate-500 font-semibold">Filter:</span>
                    <select
                      value={docFilter}
                      onChange={(e) => setDocFilter(e.target.value as any)}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs bg-white font-bold"
                    >
                      <option value="ALL">All Documents (10)</option>
                      <option value="APPROVED">Approved Only</option>
                      <option value="PENDING">Pending Verification</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </div>

                  <div className="w-40">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                      <span>Verified:</span>
                      <span>{Math.round((approvedCount / 10) * 100)}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all"
                        style={{ width: `${(approvedCount / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 10/10 Documents Cleared Banner */}
              {approvedCount === 10 && (
                <div className="p-4 bg-emerald-50 border-b border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <BadgeCheck className="w-6 h-6 text-emerald-600 shrink-0" />
                    <div>
                      <p className="text-sm font-extrabold text-emerald-950">
                        All 10 Documents Verified &amp; Cleared!
                      </p>
                      <p className="text-xs text-emerald-700">
                        Candidate has met all CHED regulatory requirements. Ready for initial interview and COR payment encoding.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowEndorsementModal(true)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs flex items-center gap-1"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Official Endorsement</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="divide-y divide-slate-100">
                {filteredReqDefinitions.map((item) => {
                  const req = studentRequirements.find((r) => r.documentType === item.type);
                  const isApproved = req?.status === "APPROVED";
                  const isRejected = req?.status === "REJECTED";
                  const isPending = !req || req.status === "PENDING";
                  const isReviewing = reviewingReqId === (req?.id || item.type);

                  return (
                    <div key={item.type} className="p-4 hover:bg-slate-50/70 transition-colors">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div
                            className={`p-2 rounded-lg mt-0.5 ${
                              isApproved
                                ? "bg-emerald-100 text-emerald-800"
                                : isRejected
                                ? "bg-rose-100 text-rose-800"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {isApproved ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            ) : isRejected ? (
                              <XCircle className="w-5 h-5 text-rose-600" />
                            ) : (
                              <FileText className="w-5 h-5 text-slate-500" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900">
                                {item.title}
                              </span>
                              {isApproved && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  APPROVED
                                </span>
                              )}
                              {isRejected && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                  REJECTED
                                </span>
                              )}
                              {isPending && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                                  PENDING VERIFICATION
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>
                            {req?.documentName && (
                              <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium mt-1">
                                <FileText className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                                <span className="font-mono text-xs text-slate-800">{req.documentName}</span>
                                {req.uploadedAt && (
                                  <span className="text-[10px] text-slate-400">
                                    • {new Date(req.uploadedAt).toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                            )}
                            {req?.remarks && (
                              <p className="text-xs text-slate-600 mt-1 italic">
                                Remarks: &quot;{req.remarks}&quot;
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 self-end md:self-auto flex-wrap">
                          {req ? (
                            <>
                              <button
                                onClick={() => {
                                  setPreviewReq(req);
                                  setPreviewReqDef(item);
                                }}
                                className="px-3 py-1.5 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                                title="Open document viewer to check and authenticate file"
                              >
                                <Eye className="w-3.5 h-3.5 text-blue-700" />
                                <span>View / Check File</span>
                              </button>

                              <label
                                className="cursor-pointer px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1 transition-colors"
                                title="Upload new scan or replace existing document"
                              >
                                <Upload className="w-3 h-3 text-slate-500" />
                                <span className="hidden sm:inline">Replace</span>
                                <input
                                  type="file"
                                  accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleUploadRequirement(item.type, file);
                                  }}
                                />
                              </label>

                              <button
                                onClick={() => {
                                  setReviewingReqId(req.id);
                                  setReviewRemarks(req.remarks || "");
                                }}
                                className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
                              >
                                Remarks
                              </button>
                              <button
                                onClick={() => handleUpdateReqStatus(req.id, "APPROVED")}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() =>
                                  handleUpdateReqStatus(
                                    req.id,
                                    "REJECTED",
                                    "Document requirement does not meet CHED equivalency standards."
                                  )
                                }
                                className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-400 italic">No file uploaded</span>
                              <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all">
                                <Upload className="w-3.5 h-3.5 text-amber-300" />
                                <span>Upload Scan</span>
                                <input
                                  type="file"
                                  accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleUploadRequirement(item.type, file);
                                  }}
                                />
                              </label>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Inline Review Remark Input */}
                      {isReviewing && req && (
                        <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                          <label className="block text-xs font-bold text-slate-700">
                            Verification Assessment Remarks
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Verified official security watermark from PSA."
                            value={reviewRemarks}
                            onChange={(e) => setReviewRemarks(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setReviewingReqId(null)}
                              className="px-2.5 py-1 text-xs text-slate-600"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleUpdateReqStatus(req.id, "APPROVED")}
                              className="px-3 py-1 text-xs font-bold bg-emerald-600 text-white rounded"
                            >
                              Approve with Remark
                            </button>
                            <button
                              onClick={() =>
                                handleUpdateReqStatus(
                                  req.id,
                                  "REJECTED",
                                  reviewRemarks || "Document does not fulfill CHED regulatory verification requirements."
                                )
                              }
                              className="px-3 py-1 text-xs font-bold bg-rose-600 text-white rounded"
                            >
                              Reject with Remark
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* =========================================================================
          GLOBAL MODALS (ADD PROGRAM, ADD BLOCK, ADD COURSE, ADD SCHEDULE, ETC.)
      ========================================================================= */}

      {/* Add Degree Program Modal */}
      {showAddProgramModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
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
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Program Code (e.g. BSBA-BE, BSBA-FM, BSPetE)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BSBA-BE"
                  value={newProgramCode}
                  onChange={(e) => setNewProgramCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Program Degree Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bachelor of Science in Petroleum Engineering"
                  value={newProgramTitle}
                  onChange={(e) => setNewProgramTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Total Units Required (BOR Res 62)
                </label>
                <input
                  type="number"
                  required
                  min="50"
                  max="300"
                  value={newProgramUnits}
                  onChange={(e) => setNewProgramUnits(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Program Description &amp; Curricular Document Reference
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Curriculum Program of Study Effective SY 2018-2019 (BOR Resolution No. 62, s. 2019) • Doc. Ref. No: PSU-CIM-CUR-015B"
                  value={newProgramDesc}
                  onChange={(e) => setNewProgramDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddProgramModal(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl shadow-sm"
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
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-900" />
                <span>Add Modular Subject Block</span>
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
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Academic Year
                </label>
                <select
                  value={newBlockAYId || academicYears[0]?.id}
                  onChange={(e) => setNewBlockAYId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {academicYears.map((ay) => (
                    <option key={ay.id} value={ay.id}>
                      {ay.label} {ay.isActive ? "(Active AY)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Block Sequence Number
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  required
                  value={newBlockNumber}
                  onChange={(e) => setNewBlockNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newBlockStart}
                    onChange={(e) => setNewBlockStart(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newBlockEnd}
                    onChange={(e) => setNewBlockEnd(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Grading Cutoff Deadline
                </label>
                <input
                  type="date"
                  required
                  value={newBlockGradingDeadline}
                  onChange={(e) => setNewBlockGradingDeadline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddBlockModal(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white rounded-xl shadow-sm"
                >
                  Create Block
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Course Modal */}
      {showAddCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-900" />
                <span>Add Subject to Curriculum</span>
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
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Target Program
                </label>
                <select
                  value={courseTargetProgramId || selectedProgramId}
                  onChange={(e) => setCourseTargetProgramId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                >
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Course Code (e.g. BAC 1, PetE 11PO)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BAC 1"
                  value={newCourseCode}
                  onChange={(e) => setNewCourseCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Subject Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Basic Microeconomics"
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Credit Units
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={newCourseUnits}
                    onChange={(e) => setNewCourseUnits(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Prerequisite (Optional)
                  </label>
                  <select
                    value={newCoursePrereq}
                    onChange={(e) => setNewCoursePrereq(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="">— None (Entry) —</option>
                    {courses
                      .filter((c) => c.programId === (courseTargetProgramId || selectedProgramId))
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddCourseModal(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white rounded-xl shadow-sm"
                >
                  Add Course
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
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-500" />
                <span>Open Subject Schedule Slot</span>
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
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Subject to Schedule
                </label>
                <select
                  required
                  value={newSchedCourseId}
                  onChange={(e) => setNewSchedCourseId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                >
                  <option value="">— Select Subject —</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title} ({c.units} Units)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Subject Block
                  </label>
                  <select
                    value={newSchedBlockId}
                    onChange={(e) => setNewSchedBlockId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-bold"
                  >
                    {blocks.map((b) => (
                      <option key={b.id} value={b.id}>
                        Block {b.blockNumber}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Section Code
                  </label>
                  <input
                    type="text"
                    required
                    value={newSchedSection}
                    onChange={(e) => setNewSchedSection(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Day
                  </label>
                  <select
                    value={newSchedDay}
                    onChange={(e) => setNewSchedDay(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                  >
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                    <option value="M-F">M-F Evening</option>
                    <option value="Monday">Monday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Friday">Friday</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={newSchedStart}
                    onChange={(e) => setNewSchedStart(e.target.value)}
                    className="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={newSchedEnd}
                    onChange={(e) => setNewSchedEnd(e.target.value)}
                    className="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Assigned Faculty Assessor (Optional)
                </label>
                <select
                  value={newSchedTeacherId}
                  onChange={(e) => setNewSchedTeacherId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-medium"
                >
                  <option value="">— Open for Faculty Bidding —</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Virtual Room / Google Classroom URL
                </label>
                <input
                  type="text"
                  required
                  value={newSchedRoom}
                  onChange={(e) => setNewSchedRoom(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddScheduleModal(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl shadow-sm"
                >
                  Open Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Set Password & Approve Applicant Modal */}
      {selectedApplicantForPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Key className="w-5 h-5 text-amber-500" />
                <span>Establish Candidate Portal Password</span>
              </h3>
              <button
                onClick={() => setSelectedApplicantForPassword(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleApproveAndSetPassword} className="mt-4 space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <span className="font-black text-slate-900 text-sm block">
                  {selectedApplicantForPassword.name}
                </span>
                <span className="text-blue-900 font-medium block">
                  {selectedApplicantForPassword.email}
                </span>
                <span className="text-slate-500 block text-[11px]">
                  Preferred Degree:{" "}
                  <strong>
                    {selectedApplicantForPassword.applicationData?.firstPriorityProgramTitle || "ETEEAP Program"}
                  </strong>
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Establish Initial Login Password:
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PalSU@2026Candidate"
                  value={applicantPasswordInput}
                  onChange={(e) => setApplicantPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedApplicantForPassword(null)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={settingPasswordLoading}
                  className="px-4 py-2 text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl shadow-md"
                >
                  {settingPasswordLoading ? "Saving..." : "Approve & Activate Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Credential Slip Modal */}
      {credentialSlipModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div>
              <span className="px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-black uppercase tracking-wider">
                Account Approved &amp; Activated
              </span>
              <h3 className="font-extrabold text-lg text-slate-900 mt-1">Applicant Credential Slip</h3>
              <p className="text-xs text-slate-500">Provide these login credentials to the applicant.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-300 text-left space-y-2 font-mono text-xs">
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-sans font-bold block">Candidate:</span>
                <span className="font-bold text-slate-900 text-sm font-sans">{credentialSlipModal.applicant.name}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-sans font-bold block">Portal Email:</span>
                <span className="font-bold text-blue-900">{credentialSlipModal.applicant.email}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-sans font-bold block">Temporary Password:</span>
                <span className="font-black text-emerald-800 text-sm bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
                  {credentialSlipModal.password}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const app = credentialSlipModal.applicant;
                  setSchedulingStudent(app);
                  setInterviewDateInput(app.interviewDate || new Date().toISOString().split("T")[0]);
                  setInterviewTimeInput(app.interviewTime || "10:00 AM - 11:00 AM");
                  setInterviewVenueInput(
                    app.interviewVenue || "Office of the University ETEEAP Director, PalSU Main Campus"
                  );
                  setInterviewNotesInput(app.interviewNotes || "");
                  setCredentialSlipModal(null);
                }}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Calendar className="w-3.5 h-3.5 text-slate-950" />
                <span>Schedule Interview</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(
                    `PalSU ETEEAP Candidate Credentials\nApplicant: ${credentialSlipModal.applicant.name}\nEmail: ${credentialSlipModal.applicant.email}\nPassword: ${credentialSlipModal.password}\nLogin URL: /login`
                  );
                  setCopiedCredential(true);
                  setTimeout(() => setCopiedCredential(false), 2500);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5 text-amber-300" />
                <span>{copiedCredential ? "Copied!" : "Copy Details"}</span>
              </button>

              <button
                type="button"
                onClick={() => setCredentialSlipModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {schedulingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-500" />
                <span>Schedule Candidate Initial Interview</span>
              </h3>
              <button
                onClick={() => setSchedulingStudent(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveInterviewSchedule} className="mt-4 space-y-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-0.5">
                <span className="font-black text-slate-900 text-sm block">{schedulingStudent.name}</span>
                <span className="text-blue-900 font-medium block">{schedulingStudent.email}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Interview Date:</label>
                <input
                  type="date"
                  required
                  value={interviewDateInput}
                  onChange={(e) => setInterviewDateInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Time Slot:</label>
                <input
                  type="text"
                  required
                  value={interviewTimeInput}
                  onChange={(e) => setInterviewTimeInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Venue / Online Link:</label>
                <input
                  type="text"
                  required
                  value={interviewVenueInput}
                  onChange={(e) => setInterviewVenueInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Director Notes:</label>
                <textarea
                  rows={2}
                  value={interviewNotesInput}
                  onChange={(e) => setInterviewNotesInput(e.target.value)}
                  placeholder="Notes on candidate background or verification focus..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSchedulingStudent(null)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingInterview}
                  className="px-4 py-2 text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl shadow-md"
                >
                  {savingInterview ? "Saving..." : "Save Interview Schedule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Faculty Assessor Modal */}
      {assigningStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-600" />
                <span>Designate Faculty Assessor</span>
              </h3>
              <button
                onClick={() => setAssigningStudent(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAssignAssessor} className="mt-4 space-y-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-0.5">
                <span className="font-black text-slate-900 text-sm block">{assigningStudent.name}</span>
                <span className="text-blue-900 font-medium block">
                  Degree: {programs.find((p) => p.id === assigningStudent.programId)?.code || "ETEEAP Track"}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Designate Certified College Assessor:
                </label>
                <select
                  required
                  value={selectedAssessorId}
                  onChange={(e) => setSelectedAssessorId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                >
                  <option value="">— Select Assessor —</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.department || "Faculty"})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Director Endorsement Instructions:
                </label>
                <textarea
                  rows={2}
                  value={assessorNotesInput}
                  onChange={(e) => setAssessorNotesInput(e.target.value)}
                  placeholder="Instructions for portfolio assessment, TOR validation, or oral defense..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAssigningStudent(null)}
                  className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAssessor}
                  className="px-4 py-2 text-xs font-black bg-purple-900 hover:bg-purple-800 text-white rounded-xl shadow-md"
                >
                  {savingAssessor ? "Assigning..." : "Assign & Forward to Assessment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Modals */}
      <PrintableApplicationModal
        isOpen={!!selectedApplicantForView}
        onClose={() => setSelectedApplicantForView(null)}
        data={selectedApplicantForView?.applicationData || null}
        applicantEmail={selectedApplicantForView?.email}
        submissionDate={selectedApplicantForView?.createdAt}
      />

      <PrintableSectionModal
        isOpen={!!printableSchedule}
        onClose={() => setPrintableSchedule(null)}
        schedule={printableSchedule}
        enrolledStudents={studentSchedules
          .filter((ss) => ss.scheduleId === printableSchedule?.id)
          .map((ss) => ({
            ...ss,
            student: students.find((st) => st.id === ss.studentId),
          }))}
        initialFormType={printableFormType}
        programs={programs}
      />

      <PrintableGraduationClearanceModal
        isOpen={showClearanceModal}
        onClose={() => setShowClearanceModal(false)}
        auditResult={auditResult}
        student={selectedStudent || null}
        program={selectedProgram || null}
      />

      <DocumentPreviewModal
        isOpen={!!previewReq}
        onClose={() => {
          setPreviewReq(null);
          setPreviewReqDef(null);
        }}
        requirement={previewReq}
        requirementDef={previewReqDef}
        student={selectedStudent || null}
        onUpdateStatus={handleUpdateReqStatus}
        onUploadFile={handleUploadRequirement}
      />

      <PrintableEndorsementModal
        isOpen={showEndorsementModal}
        onClose={() => setShowEndorsementModal(false)}
        student={selectedStudent || null}
        program={programs.find((p) => p.id === selectedStudent?.programId) || null}
        approvedCount={approvedCount}
      />
    </div>
  );
}
