"use client";

import React, { useState, useEffect } from "react";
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
} from "lucide-react";
import PrintableSectionModal from "@/components/PrintableSectionModal";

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

  // New Applicant Registration Modal state
  const [showAddApplicantModal, setShowAddApplicantModal] = useState(false);
  const [newApplicantName, setNewApplicantName] = useState("");
  const [newApplicantEmail, setNewApplicantEmail] = useState("");
  const [newApplicantProgramId, setNewApplicantProgramId] = useState("");
  const [newApplicantPhone, setNewApplicantPhone] = useState("");
  const [submittingApplicant, setSubmittingApplicant] = useState(false);

  // COR Payment Form state
  const [corReceiptNo, setCorReceiptNo] = useState("OR-2025-99411");
  const [corAmount, setCorAmount] = useState("18500.00");
  const [corDate, setCorDate] = useState(new Date().toISOString().split("T")[0]);
  const [corSubmitting, setCorSubmitting] = useState(false);

  // Requirement review state
  const [reviewingReqId, setReviewingReqId] = useState<string | null>(null);
  const [reviewRemarks, setReviewRemarks] = useState("");

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const fetchData = async () => {
    try {
      const [uRes, sRes, ssRes, pRes] = await Promise.all([
        fetch("/api/users?role=STUDENT"),
        fetch("/api/schedules"),
        fetch("/api/enrollments"),
        fetch("/api/programs"),
      ]);
      const [uData, sData, ssData, pData] = await Promise.all([
        uRes.json(),
        sRes.json(),
        ssRes.json(),
        pRes.json(),
      ]);
      if (uData.users) {
        setStudents(uData.users);
        if (uData.users[0] && !selectedStudentId) {
          setSelectedStudentId(uData.users[0].id);
        }
      }
      if (pData.programs) {
        setPrograms(pData.programs);
        if (pData.programs[0] && !newApplicantProgramId) {
          setNewApplicantProgramId(pData.programs[0].id);
        }
      }
      if (sData.schedules) setSchedules(sData.schedules);
      if (ssData.enrollments) setStudentSchedules(ssData.enrollments);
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
    }
  }, [selectedStudentId]);

  const handleUpdateReqStatus = async (
    reqId: string,
    status: "APPROVED" | "REJECTED"
  ) => {
    try {
      const res = await fetch("/api/requirements", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: reqId,
          status,
          remarks: reviewRemarks || (status === "APPROVED" ? "Verified and authenticated by Admissions Staff." : "Document requirement invalid."),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setRequirements((prev) =>
          prev.map((r) => (r.id === reqId ? data.requirement : r))
        );
        setReviewingReqId(null);
        setReviewRemarks("");
        setFeedback({ type: "success", msg: data.message });
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to update requirement" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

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
        setNewApplicantName("");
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

  const selectedStudent = students.find((s) => s.id === selectedStudentId);
  const studentRequirements = selectedStudentId
    ? requirements.filter((r) => r.studentId === selectedStudentId)
    : [];
  const approvedCount = Math.min(
    studentRequirements.filter((r) => r.status === "APPROVED").length,
    10
  );
  const isAllApproved = approvedCount >= 10;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl psu-gradient p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-2">
              <img src="/palsu-logo.png" alt="PalSU" className="w-4 h-4 object-contain" />
              <span>Admissions & Registrar Secretariat</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              ETEEAP Office Staff Portal
            </h1>
            <p className="text-blue-100/80 text-sm mt-1 max-w-2xl">
              Verify CHED-mandated 10-point application checklists, encode official Certificate of Registration (COR) payments, and confirm candidate ENROLLED status.
            </p>
          </div>

          <div>
            <button
              onClick={() => setShowAddApplicantModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              <UserPlus className="w-4 h-4 text-amber-300" />
              <span>Register New Applicant</span>
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Alert */}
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

      {/* Staff Portal Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto pb-1">
        {[
          { id: "#documents", label: "10-Point Checklist", icon: FileCheck },
          { id: "#cor", label: "COR Payment & Enrollment", icon: CreditCard },
          { id: "#sections", label: "Class Sections & Rosters", icon: Building },
          { id: "#students", label: "Master Student Directory", icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <a
              key={tab.id}
              href={tab.id}
              className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-white border border-slate-200 hover:bg-slate-50 hover:border-blue-300 text-slate-700 transition-all shadow-xs whitespace-nowrap"
            >
              <Icon className="w-4 h-4 text-blue-900" />
              <span>{tab.label}</span>
            </a>
          );
        })}
      </div>

      {/* Candidate Selector Card */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-900">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              Active Candidate Application
            </label>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 font-bold text-sm text-slate-900 bg-white"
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
                <span>New</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 border-t sm:border-t-0 sm:border-l border-slate-200 pt-3 sm:pt-0 sm:pl-6">
          <div>
            <div className="text-xs text-slate-500 font-medium">Document Progress</div>
            <div className="text-xl font-black text-slate-900">
              {approvedCount} <span className="text-slate-400 text-sm">/ 10 Approved</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Enrollment State</div>
            <span
              className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                selectedStudent?.enrollmentStatus === "ENROLLED"
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                  : "bg-amber-100 text-amber-800 border border-amber-300"
              }`}
            >
              {selectedStudent?.enrollmentStatus || "APPLICANT"}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 1: 10-Item Document Verification Queue */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden" id="documents">
        <div className="p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-emerald-700" />
              <span>CHED-Mandated 10 ETEEAP Application Checklist Items</span>
            </h3>
            <p className="text-xs text-slate-500">
              Inspect submitted documents and mark Approved or Rejected with institutional remarks.
            </p>
          </div>

          <div className="w-48">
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

        <div className="divide-y divide-slate-100">
          {ETEEAP_10_REQUIREMENTS.map((item, idx) => {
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
                      {req?.remarks && (
                        <p className="text-xs text-slate-600 mt-1 italic">
                          Staff Remarks: "{req.remarks}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end md:self-auto">
                    {req ? (
                      <>
                        <button
                          onClick={() => {
                            setReviewingReqId(req.id);
                            setReviewRemarks(req.remarks || "");
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
                        >
                          Verify / Edit
                        </button>
                        <button
                          onClick={() => handleUpdateReqStatus(req.id, "APPROVED")}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleUpdateReqStatus(req.id, "REJECTED")}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold"
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Not yet uploaded</span>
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
                        onClick={() => handleUpdateReqStatus(req.id, "REJECTED")}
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

      {/* SECTION 2: Certificate of Registration (COR) Payment Encoder */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4" id="cor">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-900" />
              <span>Certificate of Registration (COR) Payment & Official Enrollment</span>
            </h3>
            <p className="text-xs text-slate-500">
              Encodes official receipt details to confirm paid status and promote candidate to <strong>ENROLLED</strong>.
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

        {selectedStudent?.enrollmentStatus === "ENROLLED" && selectedStudent?.corReceiptNo && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Receipt className="w-8 h-8 text-emerald-600" />
              <div>
                <span className="text-xs font-bold uppercase text-emerald-800 tracking-wider">
                  Official Paid COR on File
                </span>
                <p className="font-bold text-sm text-emerald-950">
                  OR Number: {selectedStudent.corReceiptNo} • Amount: ₱
                  {selectedStudent.corPaidAmount?.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-emerald-700">
                  Payment Confirmed on {new Date(selectedStudent.corPaidDate || "").toLocaleDateString()}
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-600 text-white shadow-sm">
              ENROLLED CANDIDATE
            </span>
          </div>
        )}

        <form onSubmit={handleEncodeCOR} className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Official Receipt (OR) Number
            </label>
            <input
              type="text"
              required
              placeholder="OR-2025-XXXXX"
              value={corReceiptNo}
              onChange={(e) => setCorReceiptNo(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assessment Fee Amount (PHP)
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={corAmount}
              onChange={(e) => setCorAmount(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Payment Transaction Date
            </label>
            <input
              type="date"
              required
              value={corDate}
              onChange={(e) => setCorDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={corSubmitting || !isAllApproved}
              className={`px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all ${
                isAllApproved
                  ? "bg-blue-900 hover:bg-blue-800 text-white hover:scale-105"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              {corSubmitting
                ? "Encoding..."
                : selectedStudent?.enrollmentStatus === "ENROLLED"
                ? "Update Paid COR Details"
                : "Confirm Payment & Enroll Student"}
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 3: Class Sections & Official Rosters */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden" id="sections">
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

      {/* SECTION 4: Student Roster Directory */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden" id="students">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900">
            Admissions Master Student Roster
          </h3>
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
                    <span className="font-bold text-slate-900">{st.name}</span>
                    <span className="text-xs text-slate-500 block">{st.email}</span>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-blue-900">
                    {st.programId ? "BSBA-HRM" : "General Track"}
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
                      onClick={() => setSelectedStudentId(st.id)}
                      className="px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
                    >
                      Select
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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
