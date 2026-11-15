"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  FileCheck,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  ShieldCheck,
  FileText,
  AlertTriangle,
  User,
  Calendar,
  Building,
} from "lucide-react";
import { ApplicationRequirement, User as UserType } from "@/lib/types";

interface DocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  requirement: ApplicationRequirement | null;
  requirementDef?: {
    type: string;
    title: string;
    description: string;
    required: boolean;
  } | null;
  student: UserType | null;
  onUpdateStatus: (reqId: string, status: "APPROVED" | "REJECTED", remarks?: string) => Promise<void>;
}

export default function DocumentPreviewModal({
  isOpen,
  onClose,
  requirement,
  requirementDef,
  student,
  onUpdateStatus,
}: DocumentPreviewModalProps) {
  const [mounted, setMounted] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (requirement) {
      setRemarks(requirement.remarks || "");
    }
  }, [requirement]);

  if (!isOpen || !mounted || (!requirement && !requirementDef)) return null;

  const currentStatus = requirement?.status || "PENDING";
  const docTitle = requirementDef?.title || requirement?.documentType || "Official CHED Document";
  const docDesc = requirementDef?.description || "CHED ETEEAP Regulatory Requirement";

  const handleStatusChange = async (status: "APPROVED" | "REJECTED") => {
    if (!requirement) return;
    setUpdating(true);
    try {
      const defaultRemark =
        status === "APPROVED"
          ? remarks || "Verified and authenticated by Admissions Secretariat."
          : remarks || "Document does not fulfill CHED equivalency criteria.";
      await onUpdateStatus(requirement.id, status, defaultRemark);
      onClose();
    } finally {
      setUpdating(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-300">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Document Verification Preview
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    currentStatus === "APPROVED"
                      ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                      : currentStatus === "REJECTED"
                      ? "bg-rose-500/20 text-rose-200 border border-rose-400/30"
                      : "bg-amber-500/20 text-amber-200 border border-amber-400/30"
                  }`}
                >
                  {currentStatus}
                </span>
              </div>
              <h3 className="font-extrabold text-base sm:text-lg text-white leading-tight">
                {docTitle}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {/* Candidate Info Strip */}
          {student && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-900 font-bold flex items-center justify-center text-xs">
                  {student.name.charAt(0)}
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">{student.name}</span>
                  <span className="text-slate-500 text-[11px] font-mono">{student.email}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-slate-500 text-[11px] block">Curriculum Track:</span>
                <span className="font-bold text-blue-900">
                  {student.programId ? student.programId.toUpperCase().replace("PROG_", "BSBA-") : "ETEEAP Candidate"}
                </span>
              </div>
            </div>
          )}

          {/* Document Description */}
          <div className="text-xs text-slate-600 bg-blue-50/60 p-3 rounded-xl border border-blue-100 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-blue-950 block">CHED Regulatory Scope:</span>
              <p className="mt-0.5">{docDesc}</p>
            </div>
          </div>

          {/* Document Preview Card */}
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50/70 text-center relative overflow-hidden">
            {/* Watermark stamp */}
            <div className="absolute right-4 bottom-4 pointer-events-none opacity-10">
              <img src="/palsu-logo.png" alt="PalSU" className="w-32 h-32 object-contain" />
            </div>

            <div className="relative z-10 space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-white shadow-sm border border-slate-200 flex items-center justify-center text-blue-900">
                <FileText className="w-7 h-7" />
              </div>

              <div>
                <h4 className="font-bold text-sm text-slate-900">
                  {requirement?.documentName || `${docTitle}.pdf`}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Uploaded:{" "}
                  {requirement?.uploadedAt
                    ? new Date(requirement.uploadedAt).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : "On initial candidate application submission"}
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Digitally Archived &amp; Ready for Review</span>
              </div>

              <div className="pt-2">
                {requirement?.fileUrl ? (
                  <a
                    href={requirement.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all shadow-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-blue-700" />
                    <span>Open Raw File in New Window</span>
                  </a>
                ) : (
                  <span className="text-xs text-slate-400 italic">
                    Sample physical document file on physical archive room
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Verification Remarks Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Admissions Staff Assessment Remarks
            </label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Authenticated against original PSA paper security features. 5-year minimum cumulative work experience requirement verified."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[10px] text-slate-400 font-bold self-center mr-1">Quick presets:</span>
              <button
                type="button"
                onClick={() => setRemarks("Verified authentic with official seal and signature.")}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
              >
                Seal Verified
              </button>
              <button
                type="button"
                onClick={() => setRemarks("Meets 5-year cumulative relevant industry experience threshold.")}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
              >
                5-Yr Experience Met
              </button>
              <button
                type="button"
                onClick={() => setRemarks("Document illegible or incomplete. Please resubmit clear copy.")}
                className="text-[10px] bg-rose-50 hover:bg-rose-100 text-rose-700 px-2 py-0.5 rounded border border-rose-200"
              >
                Needs Resubmission
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
          >
            Close Preview
          </button>

          {requirement && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange("REJECTED")}
                className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4 text-rose-600" />
                <span>Reject Document</span>
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange("APPROVED")}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5 hover:scale-105"
              >
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>{updating ? "Saving..." : "Approve & Authenticate"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
