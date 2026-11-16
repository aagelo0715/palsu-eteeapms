"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { User, ApplicationRequirement, Schedule, StudentSchedule, Program } from "@/lib/types";
import { ETEEAP_10_REQUIREMENTS } from "@/lib/business-logic";
import {
  FileCheck,
  CreditCard,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  AlertCircle,
  Receipt,
  FileText,
  BadgeCheck,
  Printer,
  Calendar,
  Building,
  UserPlus,
  Award,
  Sparkles,
  Key,
  Copy,
  ArrowRight,
  Search,
  Filter,
  Eye,
  Upload,
  Download,
  ShieldCheck,
  RefreshCw,
  LayoutDashboard,
} from "lucide-react";
import PrintableSectionModal from "@/components/PrintableSectionModal";
import PrintableApplicationModal from "@/components/PrintableApplicationModal";
import DocumentPreviewModal from "@/components/DocumentPreviewModal";
import PrintableEndorsementModal from "@/components/PrintableEndorsementModal";
import PrintableCORModal from "@/components/PrintableCORModal";
import PrintableQueueSummaryModal from "@/components/PrintableQueueSummaryModal";

const PROGRAM_TRACK_CODES: Record<string, { code: string; label: string }> = {
  prog_be: { code: "01", label: "BSBA-BE (Business Economics)" },
  prog_fm: { code: "02", label: "BSBA-FM (Financial Management)" },
  prog_hrm: { code: "03", label: "BSBA-HRM (Human Resource Management)" },
  prog_mm: { code: "04", label: "BSBA-MM (Marketing Management)" },
  prog_pete: { code: "05", label: "BSPetE (Petroleum Engineering)" },
};

export default function StaffDashboardPage() {
  const [students, setStudents] = useState<User[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [requirements, setRequirements] = useState<ApplicationRequirement[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [studentSchedules, setStudentSchedules] = useState<
    (StudentSchedule & { schedule?: Schedule; student?: User })[]
  >([]);
  const [printableSchedule, setPrintableSchedule] = useState<Schedule | null>(null);
  const [printableFormType, setPrintableFormType] = useState<"ROSTER" | "GRADES">("ROSTER");
  const [loading, setLoading] = useState(true);

  // Active Workspace: 'overview' | 'applicants' | 'documents' | 'cor' | 'sections' | 'students'
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "applicants"
    | "documents"
    | "cor"
    | "sections"
    | "students"
  >("overview");

  // Sync activeTab with URL hash and tab-navigation custom events
  useEffect(() => {
    const handleHash = () => {
      if (typeof window !== "undefined") {
        const hash = window.location.hash.replace("#", "");
        const validTabs = [
          "overview",
          "applicants",
          "documents",
          "cor",
          "sections",
          "students",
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
      const targetHash = e.detail?.hash;
      const validTabs = [
        "overview",
        "applicants",
        "documents",
        "cor",
        "sections",
        "students",
      ];
      if (targetHash && validTabs.includes(targetHash)) {
        setActiveTab(targetHash);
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

  const handleTabSwitch = (
    tab: "overview" | "applicants" | "documents" | "cor" | "sections" | "students"
  ) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.location.hash = tab === "overview" ? "" : tab;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Applicants state
  const [applicants, setApplicants] = useState<User[]>([]);
  const [pendingApplicantsCount, setPendingApplicantsCount] = useState<number>(0);
  const [selectedApplicantForView, setSelectedApplicantForView] = useState<User | null>(null);
  const [selectedApplicantForPassword, setSelectedApplicantForPassword] = useState<User | null>(null);
  const [applicantPasswordInput, setApplicantPasswordInput] = useState<string>("");
  const [settingPasswordLoading, setSettingPasswordLoading] = useState<boolean>(false);
  const [credentialSlipModal, setCredentialSlipModal] = useState<{ applicant: User; password: string } | null>(null);
  const [copiedCredential, setCopiedCredential] = useState<boolean>(false);

  // Intake Queue Filters
  const [applicantSearch, setApplicantSearch] = useState("");
  const [applicantProgramFilter, setApplicantProgramFilter] = useState("ALL");
  const [applicantStatusFilter, setApplicantStatusFilter] = useState("ALL");

  // Interview scheduling states
  const [schedulingStudent, setSchedulingStudent] = useState<User | null>(null);
  const [interviewDateInput, setInterviewDateInput] = useState("");
  const [interviewTimeInput, setInterviewTimeInput] = useState("10:00 AM - 11:00 AM");
  const [interviewVenueInput, setInterviewVenueInput] = useState("PalSU ETEEAP Center / Admissions Secretariat Room 204");
  const [interviewNotesInput, setInterviewNotesInput] = useState("");
  const [savingInterview, setSavingInterview] = useState(false);

  // New Applicant Registration Modal state
  const [showAddApplicantModal, setShowAddApplicantModal] = useState(false);
  const [newApplicantPrefix, setNewApplicantPrefix] = useState("");
  const [newApplicantFirstName, setNewApplicantFirstName] = useState("");
  const [newApplicantMiddleName, setNewApplicantMiddleName] = useState("");
  const [newApplicantLastName, setNewApplicantLastName] = useState("");
  const [newApplicantNameExt, setNewApplicantNameExt] = useState("");
  const [newApplicantSuffixTitle, setNewApplicantSuffixTitle] = useState("");
  const [newApplicantEmail, setNewApplicantEmail] = useState("");
  const [newApplicantProgramId, setNewApplicantProgramId] = useState("");
  const [newApplicantPhone, setNewApplicantPhone] = useState("");
  const [submittingApplicant, setSubmittingApplicant] = useState(false);

  // Document Preview Modal state
  const [previewReq, setPreviewReq] = useState<ApplicationRequirement | null>(null);
  const [previewReqDef, setPreviewReqDef] = useState<(typeof ETEEAP_10_REQUIREMENTS)[0] | null>(null);
  const [docFilter, setDocFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");

  // Printable Endorsement & COR modals
  const [showEndorsementModal, setShowEndorsementModal] = useState(false);
  const [showCORModal, setShowCORModal] = useState(false);
  const [showQueueSummaryModal, setShowQueueSummaryModal] = useState(false);

  // COR Payment Form state
  const [corStudentIdNumber, setCorStudentIdNumber] = useState("");
  const [corReceiptNo, setCorReceiptNo] = useState("OR-2025-99411");
  const [corAmount, setCorAmount] = useState("18500.00");
  const [corDate, setCorDate] = useState(new Date().toISOString().split("T")[0]);
  const [corSubmitting, setCorSubmitting] = useState(false);

  // Requirement inline review state
  const [reviewingReqId, setReviewingReqId] = useState<string | null>(null);
  const [reviewRemarks, setReviewRemarks] = useState("");

  const [feedback, setFeedback] = useState<{ type: "success" | "error" | "info"; msg: string } | null>(null);

  const fetchData = async () => {
    try {
      const [uRes, sRes, ssRes, pRes, appRes] = await Promise.all([
        fetch("/api/users?role=STUDENT"),
        fetch("/api/schedules"),
        fetch("/api/enrollments"),
        fetch("/api/programs"),
        fetch("/api/applicants"),
      ]);
      const [uData, sData, ssData, pData, appData] = await Promise.all([
        uRes.json(),
        sRes.json(),
        ssRes.json(),
        pRes.json(),
        appRes.json(),
      ]);
      if (uData.users) {
        setStudents(uData.users);
      }
      if (pData.programs) {
        setPrograms(pData.programs);
        if (pData.programs[0] && !newApplicantProgramId) {
          setNewApplicantProgramId(pData.programs[0].id);
        }
      }
      if (sData.schedules) setSchedules(sData.schedules);
      if (ssData.enrollments) setStudentSchedules(ssData.enrollments);

      if (appData.applicants) {
        setApplicants(appData.applicants);
        setPendingApplicantsCount(appData.pendingCount || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRequirements = async (studentId: string) => {
    if (!studentId) return;
    try {
      const res = await fetch(`/api/requirements?studentId=${studentId}`);
      const data = await res.json();
      if (data.requirements) {
        setRequirements(data.requirements);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedStudentId) {
      fetchRequirements(selectedStudentId);
      const curStudent = students.find((s) => s.id === selectedStudentId);
      if (curStudent) {
        setCorStudentIdNumber(curStudent.studentIdNumber || "");
        if (curStudent.corReceiptNo) setCorReceiptNo(curStudent.corReceiptNo);
        if (curStudent.corPaidAmount) setCorAmount(curStudent.corPaidAmount.toString());
        if (curStudent.corPaidDate) setCorDate(curStudent.corPaidDate.split("T")[0]);
      }
    }
  }, [selectedStudentId, students]);

  // Generate Student ID Number with official track codes
  const handleSuggestStudentId = () => {
    const yr = new Date().getFullYear();
    const curStudent = students.find((s) => s.id === selectedStudentId);
    const progId = curStudent?.programId || "prog_be";
    const trackCode = PROGRAM_TRACK_CODES[progId]?.code || "01";
    const rnd = Math.floor(1000 + Math.random() * 9000);
    const suggested = `${yr}-${trackCode}-${rnd}`;
    setCorStudentIdNumber(suggested);
  };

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
          ? "Verified and authenticated by Admissions Secretariat."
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

  // COR Payment Encoder Handler
  const handleEncodeCOR = async (e: React.FormEvent) => {
    e.preventDefault();
    setCorSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/cor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedStudentId,
          corReceiptNo,
          corPaidAmount: corAmount,
          corPaidDate: corDate,
          studentIdNumber: corStudentIdNumber,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStudents((prev) =>
          prev.map((s) => (s.id === selectedStudentId ? data.user : s))
        );
        setFeedback({ type: "success", msg: data.message });
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setCorSubmitting(false);
    }
  };

  // Register New Applicant Handler
  const handleAddApplicant = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingApplicant(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prefixTitle: newApplicantPrefix || null,
          firstName: newApplicantFirstName,
          middleName: newApplicantMiddleName || null,
          lastName: newApplicantLastName,
          nameExtension: newApplicantNameExt || null,
          suffixTitle: newApplicantSuffixTitle || null,
          email: newApplicantEmail,
          programId: newApplicantProgramId || (programs[0]?.id || "prog_hrm"),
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
        setNewApplicantPrefix("");
        setNewApplicantFirstName("");
        setNewApplicantMiddleName("");
        setNewApplicantLastName("");
        setNewApplicantNameExt("");
        setNewApplicantSuffixTitle("");
        setNewApplicantEmail("");
        setNewApplicantPhone("");
        fetchRequirements(data.user.id);
        setFeedback({
          type: "success",
          msg: `Candidate "${data.user.name}" registered successfully with 10 application checklist items initialized!`,
        });
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("users-updated", { detail: { user: data.user } }));
        }
      } else {
        setFeedback({
          type: "error",
          msg: data.error || "Failed to register candidate applicant",
        });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSubmittingApplicant(false);
    }
  };

  // Set Password & Approve Applicant Handler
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

  // Schedule Initial Interview Handler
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
        setFeedback({
          type: "error",
          msg: data.error || "Failed to schedule initial interview",
        });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSavingInterview(false);
    }
  };

  const selectedStudent = students.find((s) => s.id === selectedStudentId);
  const selectedStudentProgram = programs.find((p) => p.id === selectedStudent?.programId) || null;

  const studentRequirements = selectedStudentId
    ? requirements.filter((r) => r.studentId === selectedStudentId)
    : [];
  const approvedCount = Math.min(
    studentRequirements.filter((r) => r.status === "APPROVED").length,
    10
  );
  const isAllApproved = approvedCount >= 10;

  // Filter Applicants in Intake Queue
  const filteredApplicants = applicants.filter((app) => {
    const q = applicantSearch.toLowerCase();
    const matchesSearch =
      app.name.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q) ||
      (app.phone && app.phone.toLowerCase().includes(q));

    const matchesProgram =
      applicantProgramFilter === "ALL" || app.programId === applicantProgramFilter;

    let matchesStatus = true;
    if (applicantStatusFilter === "PENDING_PASSWORD") {
      matchesStatus = !app.passwordSet || !app.isApproved;
    } else if (applicantStatusFilter === "APPROVED") {
      matchesStatus = Boolean(app.isApproved && app.passwordSet);
    } else if (applicantStatusFilter === "INTERVIEW_SET") {
      matchesStatus = Boolean(app.interviewDate);
    } else if (applicantStatusFilter === "ENROLLED") {
      matchesStatus = app.enrollmentStatus === "ENROLLED";
    }

    return matchesSearch && matchesProgram && matchesStatus;
  });

  // Filter 10 Requirements
  const filteredReqDefinitions = ETEEAP_10_REQUIREMENTS.filter((item) => {
    if (docFilter === "ALL") return true;
    const req = studentRequirements.find((r) => r.documentType === item.type);
    if (docFilter === "APPROVED") return req?.status === "APPROVED";
    if (docFilter === "REJECTED") return req?.status === "REJECTED";
    if (docFilter === "PENDING") return !req || req.status === "PENDING";
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl psu-gradient p-6 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-2">
              <img src="/palsu-logo.png" alt="PalSU" className="w-4 h-4 object-contain" />
              <span>Admissions Secretariat Desk</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              ETEEAP Office Staff Portal
            </h1>
            <p className="text-blue-100/80 text-sm mt-1 max-w-2xl">
              Verify CHED-mandated 10-point application checklists, encode official Certificate of Registration (COR) payments,
              and manage admissions intake across all 5 official PalSU curricula.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setShowAddApplicantModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              <UserPlus className="w-4 h-4 text-amber-300" />
              <span>Register New Applicant</span>
            </button>

            <button
              onClick={() => setShowQueueSummaryModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-all"
            >
              <Printer className="w-4 h-4 text-amber-300" />
              <span>Print Queue Summary</span>
            </button>
          </div>
        </div>

        {/* Decorative corner glow */}
        <div className="absolute -right-10 -bottom-10 w-56 h-56 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl text-sm font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-900 border-emerald-200"
              : feedback.type === "info"
              ? "bg-blue-50 text-blue-900 border-blue-200"
              : "bg-rose-50 text-rose-900 border-rose-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : feedback.type === "info" ? (
              <FileCheck className="w-5 h-5 text-blue-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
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

      {/* Live Notification Alert for New Applicants */}
      {pendingApplicantsCount > 0 && (
        <button
          type="button"
          onClick={() => handleTabSwitch("applicants")}
          className="w-full text-left cursor-pointer p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 shadow-md hover:bg-amber-100/90 transition-all flex items-center justify-between group block"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black animate-bounce shadow-sm shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-slate-900">
                  Notification: {pendingApplicantsCount} Candidate Application{pendingApplicantsCount > 1 ? "s" : ""} Pending Review
                </span>
                <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Password Required
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Click to inspect official candidate application forms, approve applicants, and assign their institutional portal passwords.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 group-hover:translate-x-1.5 transition-transform shrink-0 pl-2">
            <span>Review Applicants</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>
      )}

      {/* Sleek Workspace Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200">
        <button
          type="button"
          onClick={() => handleTabSwitch("overview")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "overview"
              ? "bg-blue-900 text-white shadow-md shadow-blue-900/20"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <LayoutDashboard className="w-4 h-4 text-amber-400" />
          <span>Dashboard Overview</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabSwitch("applicants")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "applicants"
              ? "bg-blue-900 text-white shadow-md shadow-blue-900/20"
              : pendingApplicantsCount > 0
              ? "text-amber-900 bg-amber-50 border border-amber-300 hover:bg-amber-100 font-extrabold"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <UserPlus className="w-4 h-4 text-emerald-500" />
          <span>New Applicants</span>
          {pendingApplicantsCount > 0 ? (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-slate-950 animate-pulse">
              {pendingApplicantsCount}
            </span>
          ) : (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
              {applicants.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleTabSwitch("documents")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "documents"
              ? "bg-blue-900 text-white shadow-md shadow-blue-900/20"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <FileCheck className="w-4 h-4 text-blue-500" />
          <span>10-Point Checklist</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-900 border border-blue-200">
            CHED
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleTabSwitch("cor")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "cor"
              ? "bg-blue-900 text-white shadow-md shadow-blue-900/20"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <CreditCard className="w-4 h-4 text-purple-500" />
          <span>COR Payment &amp; Enrollment</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 text-purple-900 border border-purple-200">
            Encoder
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleTabSwitch("sections")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "sections"
              ? "bg-blue-900 text-white shadow-md shadow-blue-900/20"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Building className="w-4 h-4 text-amber-500" />
          <span>Class Sections &amp; Rosters</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-900 border border-amber-200">
            Rosters
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleTabSwitch("students")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === "students"
              ? "bg-blue-900 text-white shadow-md shadow-blue-900/20"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Users className="w-4 h-4 text-slate-500" />
          <span>Student Directory</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
            {students.length}
          </span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1: OFFICE STAFF DASHBOARD OVERVIEW WORKSPACE
         ========================================================================= */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Header Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-900 flex items-center justify-center font-bold shrink-0">
                <Users className="w-5 h-5 text-blue-800" />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block">Intake Queue</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900">{applicants.length}</span>
                  <span className="text-xs text-slate-500 font-semibold">Total Applicants</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 shadow-sm flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-amber-900 font-bold uppercase tracking-wider block">Pending Password</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-amber-950">{pendingApplicantsCount}</span>
                  <span className="text-xs text-amber-700 font-semibold">Requires Setup</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 shadow-sm flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-emerald-900 font-bold uppercase tracking-wider block">Officially Enrolled</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-emerald-950">
                    {students.filter((s) => s.enrollmentStatus === "ENROLLED").length}
                  </span>
                  <span className="text-xs text-emerald-700 font-semibold">With Issued COR</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-300 shadow-sm flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-purple-700 text-white flex items-center justify-center font-bold shrink-0">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-purple-900 font-bold uppercase tracking-wider block">Active Sections</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-purple-950">{schedules.length}</span>
                  <span className="text-xs text-purple-700 font-semibold">Class Offerings</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick-Access Workspaces Hub */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <LayoutDashboard className="w-5 h-5 text-blue-900" />
                  <span>Office Staff Workspaces</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Select a specialized workspace below to open it directly.
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                PalSU ETEEAP Operations
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
              {/* Card 1: New Applicants */}
              <div
                onClick={() => handleTabSwitch("applicants")}
                className="cursor-pointer group p-5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-emerald-300 hover:shadow-md transition-all space-y-3 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  {pendingApplicantsCount > 0 ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-slate-950 animate-pulse">
                      {pendingApplicantsCount} Pending
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                      {applicants.length} Total
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">
                    New Applicants Intake Queue
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Review candidate submissions, set institutional portal credentials, and schedule initial interviews.
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-emerald-800">
                  <span>Open Intake Queue</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 2: 10-Point Checklist */}
              <div
                onClick={() => handleTabSwitch("documents")}
                className="cursor-pointer group p-5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-blue-300 hover:shadow-md transition-all space-y-3 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200">
                    CHED 10-Point
                  </span>
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm group-hover:text-blue-800 transition-colors">
                    10-Point Checklist Verification
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Inspect, authenticate, and approve required documents including TOR, Employment Certificates, and CV.
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-blue-900">
                  <span>Open Document Checklist</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 3: COR Payment */}
              <div
                onClick={() => handleTabSwitch("cor")}
                className="cursor-pointer group p-5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-purple-300 hover:shadow-md transition-all space-y-3 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-200">
                    Encoder
                  </span>
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm group-hover:text-purple-800 transition-colors">
                    COR Payment &amp; Enrollment
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Encode official cashier receipt numbers (OR), set paid amounts, and officially enroll verified candidates.
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-purple-900">
                  <span>Open COR Encoder</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 4: Class Sections */}
              <div
                onClick={() => handleTabSwitch("sections")}
                className="cursor-pointer group p-5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-amber-300 hover:shadow-md transition-all space-y-3 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                    <Building className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                    {schedules.length} Sections
                  </span>
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm group-hover:text-amber-800 transition-colors">
                    Class Sections &amp; Rosters
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Inspect class capacities, faculty assignments, admitted candidates, and print official class rosters.
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-amber-900">
                  <span>Open Class Sections</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 5: Student Directory */}
              <div
                onClick={() => handleTabSwitch("students")}
                className="cursor-pointer group p-5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-400 hover:shadow-md transition-all space-y-3 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-800 flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                    <Users className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    {students.length} Records
                  </span>
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm group-hover:text-slate-900 transition-colors">
                    Student Directory
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Browse all ETEEAP students across all 5 programs, inspect permanent student IDs, and access records.
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-slate-800">
                  <span>Open Directory</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>

          {/* Recent Applicants Quick Table on Overview */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="font-black text-sm text-slate-900">
                  Recent Applicant Submissions
                </h3>
                <p className="text-xs text-slate-500">
                  Latest online applications submitted through the PalSU ETEEAP portal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleTabSwitch("applicants")}
                className="text-xs font-bold text-blue-900 hover:underline flex items-center gap-1"
              >
                <span>View Full Intake Queue ({applicants.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Applicant Name</th>
                    <th className="px-4 py-3">Degree Program</th>
                    <th className="px-4 py-3">Contact Email</th>
                    <th className="px-4 py-3">Application Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applicants.slice(0, 5).map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {app.name}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-slate-700">
                          {programs.find((p) => p.id === app.programId)?.code || "ETEEAP"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {app.applicantEmail || app.email}
                      </td>
                      <td className="px-4 py-3">
                        {app.passwordSet ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Active Account
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-300">
                            Pending Password
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            handleTabSwitch("applicants");
                          }}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold text-[11px] border border-blue-200"
                        >
                          Manage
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
          SECTION 1: NEW APPLICANTS MANAGEMENT DASHBOARD & INTAKE QUEUE
         ========================================================================= */}
      {activeTab === "applicants" && (
        <section id="applicants" className="space-y-4 scroll-mt-20">
        {/* Header Stats Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-900 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block">Total Applicants</span>
              <span className="text-xl font-black text-slate-900">{applicants.length}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-amber-900 font-bold uppercase tracking-wider block">Pending Password</span>
              <span className="text-xl font-black text-amber-950">{pendingApplicantsCount}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-emerald-900 font-bold uppercase tracking-wider block">Approved &amp; Active</span>
              <span className="text-xl font-black text-emerald-950">
                {applicants.filter((a) => a.isApproved && a.passwordSet).length}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50 border border-purple-300 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-700 text-white flex items-center justify-center font-bold">
              <BadgeCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-purple-900 font-bold uppercase tracking-wider block">Total Enrolled</span>
              <span className="text-xl font-black text-purple-950">
                {students.filter((s) => s.enrollmentStatus === "ENROLLED").length}
              </span>
            </div>
          </div>
        </div>

        {/* Applicants Table Card */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-emerald-600" />
                <span>Application Intake &amp; Candidate Verification Queue</span>
              </h3>
              <p className="text-xs text-slate-500">
                Filter across the 5 official PalSU curricula, verify applicant credentials, and issue initial passwords.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search applicant..."
                  value={applicantSearch}
                  onChange={(e) => setApplicantSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 bg-white w-48 font-medium"
                />
              </div>

              <select
                value={applicantProgramFilter}
                onChange={(e) => setApplicantProgramFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-semibold text-slate-700"
              >
                <option value="ALL">All Curricula</option>
                <option value="prog_be">BSBA-BE</option>
                <option value="prog_fm">BSBA-FM</option>
                <option value="prog_hrm">BSBA-HRM</option>
                <option value="prog_mm">BSBA-MM</option>
                <option value="prog_pete">BSPetE</option>
              </select>

              <select
                value={applicantStatusFilter}
                onChange={(e) => setApplicantStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-semibold text-slate-700"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING_PASSWORD">Pending Password</option>
                <option value="APPROVED">Approved &amp; Active</option>
                <option value="INTERVIEW_SET">Interview Scheduled</option>
                <option value="ENROLLED">Enrolled</option>
              </select>

              <Link
                href="/apply"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-xs"
              >
                <FileText className="w-3.5 h-3.5 text-blue-900" />
                <span>Open Public Form</span>
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/70 text-slate-600 uppercase tracking-wider font-bold text-[11px] border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Applicant Name</th>
                  <th className="px-4 py-3">Login Email</th>
                  <th className="px-4 py-3">Degree Curriculum Track</th>
                  <th className="px-4 py-3">Application Date</th>
                  <th className="px-4 py-3">Account Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApplicants.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-400 italic">
                      No candidate applications match the filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredApplicants.map((app) => {
                    const isPending = !app.isApproved || !app.passwordSet;
                    const prog = programs.find((p) => p.id === app.programId);
                    return (
                      <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-slate-900 text-sm">{app.name}</div>
                          <div className="text-slate-500 text-[11px]">{app.phone || "No phone provided"}</div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-blue-950">
                          {app.email}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-semibold text-slate-800">
                            {prog?.code || "ETEEAP"}
                          </span>
                          <span className="text-[11px] text-slate-500 block truncate max-w-xs">
                            {prog?.title || "Equivalency Degree"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">
                          {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "—"}
                        </td>
                        <td className="px-4 py-3.5">
                          {isPending ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                              <span>PENDING PASSWORD</span>
                            </span>
                          ) : app.interviewDate ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>APPROVED &amp; ACTIVE</span>
                              </span>
                              <div className="text-[10px] text-amber-950 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200 flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-amber-700 shrink-0" />
                                <span>{app.interviewDate} ({app.interviewTime || "10:00 AM"})</span>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>APPROVED &amp; ACTIVE</span>
                              </span>
                              <span className="text-[10px] text-amber-700 block font-semibold">
                                Ready for Interview
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setSelectedApplicantForView(app)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all shadow-xs"
                              title="View official application form"
                            >
                              <FileText className="w-3.5 h-3.5 text-blue-800" />
                              <span>View Form</span>
                            </button>

                            {isPending ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedApplicantForPassword(app);
                                  setApplicantPasswordInput("PalSU@" + new Date().getFullYear());
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm transition-all hover:scale-105"
                              >
                                <Key className="w-3.5 h-3.5 text-amber-300" />
                                <span>Approve &amp; Set Password</span>
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSchedulingStudent(app);
                                    setInterviewDateInput(app.interviewDate || new Date().toISOString().split("T")[0]);
                                    setInterviewTimeInput(app.interviewTime || "10:00 AM - 11:00 AM");
                                    setInterviewVenueInput(
                                      app.interviewVenue || "PalSU ETEEAP Center / Admissions Secretariat Room 204"
                                    );
                                    setInterviewNotesInput(app.interviewNotes || "");
                                  }}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-sm transition-all"
                                >
                                  <Calendar className="w-3.5 h-3.5" />
                                  <span>{app.interviewDate ? "Edit Interview" : "Schedule Interview"}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedStudentId(app.id);
                                    setShowEndorsementModal(true);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-bold"
                                  title="Print official admission endorsement letter"
                                >
                                  <Printer className="w-3.5 h-3.5 text-blue-700" />
                                  <span>Endorsement</span>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      )}

      {/* =========================================================================
          SECTION 2: 10-POINT CHED REGULATORY APPLICATION CHECKLIST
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
                <button
                  onClick={() => setShowAddApplicantModal(true)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-colors"
                  title="Register New Student Applicant"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>New</span>
                </button>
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
                            Staff Remarks: "{req.remarks}"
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
          SECTION 3: CERTIFICATE OF REGISTRATION (COR) PAYMENT ENCODER
         ========================================================================= */}
      {activeTab === "cor" && (
        <section id="cor" className="space-y-4 scroll-mt-20">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-900" />
                <span>Certificate of Registration (COR) Payment &amp; Official Enrollment</span>
              </h3>
              <p className="text-xs text-slate-500">
                Encodes official receipt details, assigns permanent Student ID with official PalSU track code, and promotes candidate to <strong>ENROLLED</strong>.
              </p>
            </div>

            <div>
              {isAllApproved ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <BadgeCheck className="w-4 h-4 text-emerald-600" />
                  10/10 Documents Cleared
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                  <Clock className="w-4 h-4 text-amber-600" />
                  Requires 10/10 Approved Documents ({approvedCount}/10)
                </span>
              )}
            </div>
          </div>

          {/* Paid COR Card */}
          {selectedStudent?.enrollmentStatus === "ENROLLED" && selectedStudent?.corReceiptNo && (
            <div className="rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Receipt className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider">
                    Official Registered Candidate • COR on File
                  </span>
                  <div className="font-black text-base text-emerald-950 flex flex-wrap items-center gap-2 mt-0.5">
                    {selectedStudent.studentIdNumber && (
                      <span className="font-mono bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-lg border border-emerald-300 font-extrabold text-xs">
                        ID: {selectedStudent.studentIdNumber}
                      </span>
                    )}
                    <span>OR Number: {selectedStudent.corReceiptNo}</span>
                    <span>•</span>
                    <span>Amount: ₱{selectedStudent.corPaidAmount?.toLocaleString("en-PH", { minimumFractionDigits: 2 })}</span>
                  </div>
                  <p className="text-xs text-emerald-700 mt-1">
                    Cashier clearing confirmed on {new Date(selectedStudent.corPaidDate || "").toLocaleDateString()}
                    {selectedStudent.email && (
                      <span className="ml-2 font-mono text-emerald-900 font-bold">
                        • Institutional Email: {selectedStudent.email}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCORModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 hover:scale-105"
                >
                  <Printer className="w-4 h-4 text-emerald-200" />
                  <span>Print Official COR</span>
                </button>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleEncodeCOR} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Student ID Number <span className="text-rose-600">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleSuggestStudentId}
                  className="text-[10px] font-bold text-blue-700 hover:underline"
                >
                  Auto-Generate Track ID
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="e.g. 2026-01-1005"
                value={corStudentIdNumber}
                onChange={(e) => setCorStudentIdNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-blue-500 bg-white"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Official codes: 01=BE, 02=FM, 03=HRM, 04=MM, 05=PetE
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Official Receipt (OR) Number <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="OR-2025-XXXXX"
                value={corReceiptNo}
                onChange={(e) => setCorReceiptNo(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Assessment fee OR reference
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assessment Fee Amount (PHP) <span className="text-rose-600">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={corAmount}
                onChange={(e) => setCorAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Standard rate: ₱18,500.00
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Transaction Date <span className="text-rose-600">*</span>
              </label>
              <input
                type="date"
                required
                value={corDate}
                onChange={(e) => setCorDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Cashier clearing date
              </span>
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-500">
                {selectedStudent?.enrollmentStatus === "ENROLLED" ? (
                  <span>Updating will synchronize the official student ID and receipt numbers across official records.</span>
                ) : (
                  <span>
                    Promotes candidate to <strong>ENROLLED</strong> and transitions portal email to{" "}
                    <code>{corStudentIdNumber ? `${corStudentIdNumber.replace(/[^0-9]/g, "")}@psu.palawan.edu.ph` : "studentid@psu.palawan.edu.ph"}</code>.
                  </span>
                )}
              </p>
              <button
                type="submit"
                disabled={corSubmitting || (!isAllApproved && selectedStudent?.enrollmentStatus !== "ENROLLED")}
                className={`px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all shrink-0 ${
                  isAllApproved || selectedStudent?.enrollmentStatus === "ENROLLED"
                    ? "bg-blue-900 hover:bg-blue-800 text-white hover:scale-105"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }`}
              >
                {corSubmitting
                  ? "Saving..."
                  : selectedStudent?.enrollmentStatus === "ENROLLED"
                  ? "Update Paid COR & Student ID"
                  : "Confirm Payment & Enroll Student"}
              </button>
            </div>
          </form>
        </div>
      </section>
      )}

      {/* =========================================================================
          SECTION 4: CLASS SECTIONS & OFFICIAL ROSTERS
         ========================================================================= */}
      {activeTab === "sections" && (
        <section id="sections" className="space-y-4 scroll-mt-20">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Building className="w-5 h-5 text-blue-900" />
                <span>ETEEAP Class Sections &amp; Printable Rosters</span>
              </h3>
              <p className="text-xs text-slate-500">
                Monitor active class sections, student enrollment loads, and generate official signed class forms.
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-300">
              {schedules.length} Class Sections Configured
            </span>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {schedules.map((s) => {
              const sectionEnrolled = studentSchedules.filter((ss) => ss.scheduleId === s.id);
              return (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3 hover:border-blue-400 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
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
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                        {sectionEnrolled.length}/{s.maxCapacity} Enrolled
                      </span>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-2.5 text-xs space-y-1.5 mt-3">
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
                      <div className="text-slate-600 pt-1 border-t border-slate-200/60 flex items-center justify-between">
                        <span className="text-slate-400">Faculty:</span>
                        <span className="font-semibold text-slate-800">
                          {s.teacher?.name || "Open for Bidding"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => {
                        setPrintableSchedule(s);
                        setPrintableFormType("ROSTER");
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-sm"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-200" />
                      <span>Print Roster</span>
                    </button>
                    <button
                      onClick={() => {
                        setPrintableSchedule(s);
                        setPrintableFormType("GRADES");
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-purple-900 hover:bg-purple-800 text-white text-xs font-bold transition-all shadow-sm"
                    >
                      <Award className="w-3.5 h-3.5 text-purple-200" />
                      <span>Grade Sheet</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* =========================================================================
          SECTION 5: STUDENT DIRECTORY
         ========================================================================= */}
      {activeTab === "students" && (
        <section id="students" className="space-y-4 scroll-mt-20">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                Admissions Student Directory
              </h3>
              <p className="text-xs text-slate-500">
                Browse candidates, inspect permanent ID numbers, and load active document checklists.
              </p>
            </div>
            <button
              onClick={() => setShowAddApplicantModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register Candidate</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Degree Track</th>
                  <th className="px-4 py-3">Enrollment Stage</th>
                  <th className="px-4 py-3">COR Receipt</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-bold text-slate-900 block">{st.name}</span>
                      {st.studentIdNumber && (
                        <span className="text-[11px] font-mono font-bold text-emerald-700 block">
                          ID: {st.studentIdNumber}
                        </span>
                      )}
                      <span className="text-xs text-slate-500 block">{st.email}</span>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-blue-900">
                      {programs.find((p) => p.id === st.programId)?.code || (st.programId ? "BSBA-HRM" : "General Track")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          st.enrollmentStatus === "ENROLLED"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                            : "bg-amber-100 text-amber-800 border border-amber-300"
                        }`}
                      >
                        {st.enrollmentStatus || "APPLICANT"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono">
                      {st.corReceiptNo || "Not Encoded"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStudentId(st.id);
                          handleTabSwitch("documents");
                        }}
                        className="px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
                      >
                        Inspect Dossier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      )}

      {/* =========================================================================
          MODALS
         ========================================================================= */}

      {/* Document Preview Modal */}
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

      {/* Printable Candidate Admission Endorsement Slip Modal */}
      <PrintableEndorsementModal
        isOpen={showEndorsementModal}
        onClose={() => setShowEndorsementModal(false)}
        student={selectedStudent || null}
        program={selectedStudentProgram}
        approvedCount={approvedCount}
      />

      {/* Printable Official COR Modal */}
      <PrintableCORModal
        isOpen={showCORModal}
        onClose={() => setShowCORModal(false)}
        student={selectedStudent || null}
        program={selectedStudentProgram}
        enrolledSchedules={
          selectedStudent
            ? studentSchedules.filter((ss) => ss.studentId === selectedStudent.id)
            : []
        }
      />

      {/* Printable Admissions Master Queue Summary Modal */}
      <PrintableQueueSummaryModal
        isOpen={showQueueSummaryModal}
        onClose={() => setShowQueueSummaryModal(false)}
        applicants={applicants}
        students={students}
        programs={programs}
      />

      {/* Register New Student Applicant Modal */}
      {showAddApplicantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-600" />
                <span>Register New Student Applicant</span>
              </h3>
              <button
                onClick={() => setShowAddApplicantModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddApplicant} className="mt-4 space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Candidate Legal Name &amp; Professional Titles
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Prefix / Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Atty., Engr., Dr."
                      value={newApplicantPrefix}
                      onChange={(e) => setNewApplicantPrefix(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      First Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Carlos"
                      value={newApplicantFirstName}
                      onChange={(e) => setNewApplicantFirstName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Middle Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ramos"
                      value={newApplicantMiddleName}
                      onChange={(e) => setNewApplicantMiddleName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Last Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mendoza"
                      value={newApplicantLastName}
                      onChange={(e) => setNewApplicantLastName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Name Ext.
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Jr., III"
                      value={newApplicantNameExt}
                      onChange={(e) => setNewApplicantNameExt(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Suffix / Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. CPA, MBA, PECE"
                      value={newApplicantSuffixTitle}
                      onChange={(e) => setNewApplicantSuffixTitle(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. carlos.mendoza@psu.palawan.edu.ph"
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
                  value={newApplicantProgramId || programs[0]?.id}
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

      {/* Set Password & Approve Applicant Modal */}
      {selectedApplicantForPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 leading-tight">
                    Set Portal Password
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Approve candidate and issue initial login credentials
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedApplicantForPassword(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleApproveAndSetPassword} className="mt-4 space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Applicant:</span>
                  <span className="font-bold text-slate-900">{selectedApplicantForPassword.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Portal Login Email:</span>
                  <span className="font-mono font-bold text-blue-900">{selectedApplicantForPassword.email}</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    Assign Portal Password <span className="text-rose-600">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setApplicantPasswordInput("PalSU@" + new Date().getFullYear())}
                    className="text-[11px] font-bold text-blue-700 hover:underline"
                  >
                    Use Default (PalSU@{new Date().getFullYear()})
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. PalSU@2026"
                  value={applicantPasswordInput}
                  onChange={(e) => setApplicantPasswordInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Once set, the applicant can sign in at the official portal using their generated email.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedApplicantForPassword(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={settingPasswordLoading || !applicantPasswordInput}
                  className="px-5 py-2 text-xs font-bold bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl shadow-md transition-all flex items-center gap-1.5"
                >
                  <Key className="w-3.5 h-3.5 text-amber-300" />
                  <span>{settingPasswordLoading ? "Saving..." : "Approve & Activate Account"}</span>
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
              <h3 className="font-extrabold text-lg text-slate-900 mt-1">
                Applicant Credential Slip
              </h3>
              <p className="text-xs text-slate-500">
                Provide these portal login credentials to the applicant.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-300 text-left space-y-2 font-mono text-xs">
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-sans font-bold block">Candidate Full Name:</span>
                <span className="font-bold text-slate-900 text-sm font-sans">{credentialSlipModal.applicant.name}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-sans font-bold block">Institutional Portal Email:</span>
                <span className="font-bold text-blue-900">{credentialSlipModal.applicant.email}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-sans font-bold block">Temporary Password:</span>
                <span className="font-black text-emerald-800 text-sm bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
                  {credentialSlipModal.password}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-sans font-bold block">Login URL:</span>
                <span className="text-slate-700">https://palsu-eteeapms.edu.ph/login</span>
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
                    app.interviewVenue || "PalSU ETEEAP Center / Admissions Secretariat Room 204"
                  );
                  setInterviewNotesInput(app.interviewNotes || "");
                  setCredentialSlipModal(null);
                }}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Calendar className="w-3.5 h-3.5 text-slate-950" />
                <span>Schedule Initial Interview</span>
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
                <span>{copiedCredential ? "Copied to Clipboard!" : "Copy Credentials"}</span>
              </button>

              <button
                type="button"
                onClick={() => setCredentialSlipModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all"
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
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-900">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 leading-tight">
                    Schedule Initial Interview
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Set official candidate interview date, time, and venue/mode
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSchedulingStudent(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveInterviewSchedule} className="mt-4 space-y-4">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Candidate:</span>
                  <span className="font-bold text-slate-900">{schedulingStudent.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Program Track:</span>
                  <span className="font-semibold text-blue-900">
                    {programs.find((p) => p.id === schedulingStudent.programId)?.code || "ETEEAP Track"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Contact / Email:</span>
                  <span className="font-mono text-slate-700">{schedulingStudent.email}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Interview Date <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={interviewDateInput}
                    onChange={(e) => setInterviewDateInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Time Slot <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 10:00 AM - 11:00 AM"
                    value={interviewTimeInput}
                    onChange={(e) => setInterviewTimeInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Interview Venue / Online Meeting Link <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PalSU ETEEAP Center / Admissions Secretariat Room 204 or Zoom/Meet URL"
                  value={interviewVenueInput}
                  onChange={(e) => setInterviewVenueInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pre-Interview Notes &amp; Required Documents to Bring
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Bring original physical copies of Transcript of Records, Certificate of Employment, and COE for notarization."
                  value={interviewNotesInput}
                  onChange={(e) => setInterviewNotesInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500 bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSchedulingStudent(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingInterview}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{savingInterview ? "Saving Schedule..." : "Confirm & Save Schedule"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Application Form Modal */}
      <PrintableApplicationModal
        isOpen={!!selectedApplicantForView}
        onClose={() => setSelectedApplicantForView(null)}
        data={selectedApplicantForView?.applicationData || null}
        applicantEmail={selectedApplicantForView?.email}
        submissionDate={selectedApplicantForView?.createdAt}
      />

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
