"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  FileCheck,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Download,
  Upload,
  ShieldCheck,
  FileText,
  Eye,
  AlertCircle,
  Maximize2,
  Minimize2,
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
  onUploadFile?: (documentType: string, file: File) => Promise<void>;
}

function dataURLtoBlob(dataUrl: string): Blob | null {
  try {
    const parts = dataUrl.split(",");
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : "application/octet-stream";
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  } catch (err) {
    console.error("Failed to parse data URL:", err);
    return null;
  }
}

export default function DocumentPreviewModal({
  isOpen,
  onClose,
  requirement,
  requirementDef,
  student,
  onUpdateStatus,
  onUploadFile,
}: DocumentPreviewModalProps) {
  const [mounted, setMounted] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [updating, setUpdating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [localFileUrl, setLocalFileUrl] = useState<string | null>(null);
  const [localFileName, setLocalFileName] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (requirement) {
      setRemarks(requirement.remarks || "");
      setLocalFileUrl(requirement.fileUrl || null);
      setLocalFileName(requirement.documentName || null);
    } else {
      setLocalFileUrl(null);
      setLocalFileName(null);
    }
  }, [requirement]);

  if (!isOpen || !mounted || (!requirement && !requirementDef)) return null;

  const currentStatus = requirement?.status || "PENDING";
  const docTitle = requirementDef?.title || requirement?.documentType || "Official CHED Document";
  const docDesc = requirementDef?.description || "CHED ETEEAP Regulatory Requirement";
  const docType = requirementDef?.type || requirement?.documentType || "";

  const effectiveFileUrl = localFileUrl || requirement?.fileUrl || "";
  const effectiveFileName = localFileName || requirement?.documentName || `${docTitle}.pdf`;

  // Detect file type
  const isDataPdf = effectiveFileUrl.startsWith("data:application/pdf");
  const isDataImage = effectiveFileUrl.startsWith("data:image/");
  const isPdfFile = isDataPdf || (effectiveFileUrl.toLowerCase().endsWith(".pdf") && !effectiveFileUrl.startsWith("/uploads/"));
  const isImageFile = isDataImage || (/\.(png|jpe?g|webp|gif)$/i.test(effectiveFileUrl) && !effectiveFileUrl.startsWith("/uploads/"));
  const isPlaceholderOrSeed = !effectiveFileUrl || effectiveFileUrl.startsWith("/uploads/");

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

  const handleOpenInNewWindow = () => {
    if (!effectiveFileUrl) return;
    if (effectiveFileUrl.startsWith("data:")) {
      const blob = dataURLtoBlob(effectiveFileUrl);
      if (blob) {
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, "_blank");
        return;
      }
    }
    window.open(effectiveFileUrl, "_blank");
  };

  const handleDownload = () => {
    if (!effectiveFileUrl) return;
    const a = document.createElement("a");
    if (effectiveFileUrl.startsWith("data:")) {
      const blob = dataURLtoBlob(effectiveFileUrl);
      if (blob) {
        a.href = URL.createObjectURL(blob);
      } else {
        a.href = effectiveFileUrl;
      }
    } else {
      a.href = effectiveFileUrl;
    }
    a.download = effectiveFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      alert("File size exceeds 25MB limit. Please upload a smaller document.");
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setLocalFileUrl(dataUrl);
      setLocalFileName(file.name);

      if (onUploadFile && docType) {
        try {
          await onUploadFile(docType, file);
        } catch (err) {
          console.error("Failed to upload file via handler:", err);
        }
      }
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-2 sm:p-4 md:p-6 overflow-y-auto">
      <div
        className={`w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col transition-all duration-200 ${
          isFullscreen ? "h-[98vh] max-w-[98vw]" : "max-w-5xl max-h-[92vh]"
        }`}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-300 shrink-0">
              <FileCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Document Verification Dossier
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
              <h3 className="font-extrabold text-base sm:text-lg text-white leading-tight truncate">
                {docTitle}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors hidden sm:inline-flex"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Viewer"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Top Meta Strip */}
        <div className="px-5 py-3 bg-slate-100/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-4 flex-wrap">
            {student && (
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-900 text-white font-bold flex items-center justify-center text-[10px]">
                  {student.name.charAt(0)}
                </div>
                <span className="font-bold text-slate-900">{student.name}</span>
                {student.studentIdNumber && (
                  <span className="font-mono text-[11px] text-blue-900 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 font-bold">
                    {student.studentIdNumber}
                  </span>
                )}
              </div>
            )}
            <div className="text-slate-500 text-[11px] flex items-center gap-1">
              <span className="font-semibold text-slate-700">File:</span>
              <span className="font-mono text-slate-800 font-bold truncate max-w-[220px]">
                {effectiveFileName}
              </span>
            </div>
          </div>

          {/* Quick Viewer Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {!isPlaceholderOrSeed && (
              <>
                <button
                  type="button"
                  onClick={handleOpenInNewWindow}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-[11px] font-bold inline-flex items-center gap-1 shadow-2xs"
                  title="Open file in separate browser tab"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-blue-700" />
                  <span>Open in Tab</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-[11px] font-bold inline-flex items-center gap-1 shadow-2xs"
                  title="Download raw file"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Download</span>
                </button>
              </>
            )}

            <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-[11px] font-bold inline-flex items-center gap-1 shadow-2xs transition-all">
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              <span>{uploading ? "Uploading..." : isPlaceholderOrSeed ? "Upload Scan" : "Replace Scan"}</span>
              <input
                type="file"
                accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                className="hidden"
                disabled={uploading}
                onChange={handleFileChange}
              />
            </label>
          </div>
        </div>

        {/* Body Content - Scrollable Main Area */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {/* Regulatory Scope Reminder */}
          <div className="text-xs text-slate-600 bg-blue-50/70 p-3 rounded-xl border border-blue-200 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div className="text-left">
              <span className="font-bold text-blue-950 block">CHED Regulatory Item: {docTitle}</span>
              <p className="mt-0.5 text-slate-700 leading-relaxed">{docDesc}</p>
            </div>
          </div>

          {/* MAIN DOCUMENT VIEWER */}
          <div className="w-full">
            {isPdfFile ? (
              <div className="w-full rounded-xl border border-slate-300 bg-slate-900 overflow-hidden shadow-inner flex flex-col">
                <div className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold flex items-center justify-between border-b border-slate-700">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-400" />
                    <span>Embedded PDF Document Viewer</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">Adobe/Standard PDF</span>
                </div>
                <iframe
                  src={effectiveFileUrl}
                  className={`w-full ${isFullscreen ? "h-[68vh]" : "h-[54vh]"} bg-white`}
                  title={effectiveFileName}
                />
              </div>
            ) : isImageFile ? (
              <div className="w-full rounded-xl border border-slate-300 bg-slate-900/5 p-4 flex flex-col items-center justify-center overflow-auto shadow-inner">
                <div className="mb-2 text-xs font-semibold text-slate-500 self-start flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-blue-700" />
                  <span>High-Resolution Document Scan Preview</span>
                </div>
                <img
                  src={effectiveFileUrl}
                  alt={effectiveFileName}
                  className={`max-w-full ${isFullscreen ? "max-h-[68vh]" : "max-h-[52vh]"} object-contain rounded-lg shadow-md border border-slate-200 bg-white`}
                />
              </div>
            ) : (
              /* Official Institutional Digital Dossier Fallback Certificate */
              <div className="rounded-2xl border-2 border-dashed border-slate-300 p-6 sm:p-8 bg-gradient-to-b from-slate-50 to-white text-center relative overflow-hidden shadow-xs">
                {/* Background PalSU Seal watermark */}
                <div className="absolute right-6 bottom-4 pointer-events-none opacity-5">
                  <img src="/palsu-logo.png" alt="PalSU" className="w-64 h-64 object-contain" />
                </div>

                <div className="relative z-10 max-w-xl mx-auto space-y-4 text-center">
                  <div className="flex items-center justify-center gap-3">
                    <img src="/palsu-logo.png" alt="PalSU" className="w-12 h-12 object-contain" />
                    <img src="/eteeap-logo.png?v=3" alt="ETEEAP" className="w-12 h-12 object-contain" />
                  </div>

                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                      Republic of the Philippines • Palawan State University
                    </span>
                    <h4 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                      ETEEAP Certified Document Dossier Record
                    </h4>
                    <p className="text-xs text-slate-500">
                      Office of the Admissions Secretariat
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200 text-left space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500 text-xs font-semibold">Document Title:</span>
                      <span className="font-bold text-slate-900 text-xs">{docTitle}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500 text-xs font-semibold">Candidate Name:</span>
                      <span className="font-bold text-blue-900 text-xs">{student?.name || "Candidate"}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500 text-xs font-semibold">Verification Code:</span>
                      <span className="font-mono text-emerald-800 font-bold text-xs">
                        PALSU-ETEEAP-{requirement?.id ? requirement.id.toUpperCase() : "REG-01"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 text-xs font-semibold">Submission Date:</span>
                      <span className="text-slate-700 text-xs">
                        {requirement?.uploadedAt
                          ? new Date(requirement.uploadedAt).toLocaleString("en-US", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "Archived on Initial Application"}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-left text-xs text-amber-950 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-amber-900">
                        {effectiveFileName.endsWith(".pdf") || effectiveFileName.endsWith(".png")
                          ? `Document Scan Registered: ${effectiveFileName}`
                          : "Physical/Electronic Document Registered"}
                      </p>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        If you have the applicant's official physical or digital file, click <strong>Upload Scan</strong> below to embed and preview the live scan directly.
                      </p>
                    </div>
                  </div>

                  <div className="pt-1">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-md hover:scale-105 transition-all">
                      <Upload className="w-4 h-4 text-amber-400" />
                      <span>{uploading ? "Uploading..." : "Upload & Preview Candidate Document Scan (PDF / Image)"}</span>
                      <input
                        type="file"
                        accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                        className="hidden"
                        disabled={uploading}
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Verification Assessment Remarks */}
          <div className="space-y-1.5 pt-2">
            <label className="block text-xs font-bold text-slate-700">
              Admissions Staff Assessment Remarks
            </label>
            <textarea
              rows={2}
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
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
          >
            Close Viewer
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
