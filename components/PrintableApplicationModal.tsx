"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { ETEEAPApplicationFormData } from "@/lib/types";
import { Printer, X, Download, ShieldCheck, CheckCircle2, User, FileText } from "lucide-react";

interface PrintableApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ETEEAPApplicationFormData | null;
  applicantEmail?: string | null;
  submissionDate?: string | null;
}

export default function PrintableApplicationModal({
  isOpen,
  onClose,
  data,
  applicantEmail,
  submissionDate,
}: PrintableApplicationModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!isOpen || !mounted || !data) return null;

  const handlePrint = () => {
    window.print();
  };

  const fullName = [
    data.prefixTitle,
    data.firstName,
    data.middleName,
    data.lastName,
    data.nameExtension,
  ]
    .filter(Boolean)
    .join(" ") + (data.suffixTitle ? `, ${data.suffixTitle}` : "");
  const displayDate = submissionDate
    ? new Date(submissionDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

  return createPortal(
    <div
      id="printable-application-modal-portal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto print:static print:inset-auto print:p-0 print:m-0 print:bg-white print:overflow-visible print:block print:w-full print:h-auto"
    >
      {/* Strict Print Isolation Stylesheet for Application Form */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            size: portrait !important;
            margin: 8mm 10mm !important;
          }

          html, body {
            background: #ffffff !important;
            color: #0f172a !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Hide everything outside this modal portal */
          body > *:not(#printable-application-modal-portal) {
            display: none !important;
          }

          #printable-application-modal-portal {
            display: block !important;
            position: static !important;
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            overflow: visible !important;
            visibility: visible !important;
          }

          #printable-application-modal-portal * {
            visibility: visible !important;
          }

          #printable-application-modal-portal > div {
            display: block !important;
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            max-height: none !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            border: none !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            overflow: visible !important;
          }

          #eteeap-printable-form {
            display: block !important;
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
            background: #ffffff !important;
            overflow: visible !important;
          }

          .print-hidden,
          .print\\:hidden,
          [data-print-hide="true"] {
            display: none !important;
          }
        }
      ` }} />

      <div className="relative w-full max-w-5xl rounded-2xl bg-white shadow-2xl border border-slate-300 max-h-[94vh] flex flex-col overflow-hidden print:static print:max-w-none print:w-full print:max-h-none print:h-auto print:border-none print:shadow-none print:rounded-none print:overflow-visible print:block">
        
        {/* Top Header Controls (Hidden during Print) */}
        <div className="print:hidden flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-900 text-white shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-tight">
                Official ETEEAP Application Form (CHED / PalSU)
              </h3>
              <p className="text-[11px] text-slate-500">
                Generated from official document template • Applicant: <strong className="text-slate-800">{fullName}</strong>
                {applicantEmail && ` • ${applicantEmail}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Print Application Form</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Document Body */}
        <div className="overflow-y-auto p-4 sm:p-10 flex-1 bg-white print:p-0 print:m-0 print:overflow-visible print:max-h-none print:h-auto print:block text-slate-900 text-xs font-serif leading-normal">
          <div id="eteeap-printable-form" className="max-w-4xl mx-auto border border-slate-300 p-8 rounded-xl print:border-none print:p-0 print:m-0 print:w-full print:max-w-none print:shadow-none print:block">
            
            {/* Header section with Seals & 1x1 Box */}
            <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4 mb-4">
              <div className="flex items-start gap-4">
                <img
                  src="/palsu-logo.png"
                  alt="PalSU Logo"
                  className="w-16 h-16 object-contain"
                />
                <div>
                  <p className="text-xs uppercase tracking-wider font-sans font-bold text-slate-800">
                    Republic of the Philippines
                  </p>
                  <p className="text-xs uppercase tracking-wide font-sans text-slate-700">
                    Office of the President
                  </p>
                  <p className="text-sm uppercase tracking-wider font-sans font-black text-blue-950">
                    COMMISSION ON HIGHER EDUCATION
                  </p>
                  <p className="text-xs uppercase font-sans font-bold text-slate-900">
                    EXPANDED TERTIARY EDUCATION EQUIVALENCY AND ACCREDITATION PROGRAM (ETEEAP)
                  </p>
                  <p className="text-xs font-sans text-slate-600">
                    Palawan State University — Tiniguiban Main Campus, Puerto Princesa City
                  </p>
                </div>
              </div>

              {/* 1x1 Photo Box */}
              <div className="w-24 h-24 border border-slate-400 flex flex-col items-center justify-center text-[10px] text-slate-400 font-sans p-1 text-center bg-slate-50 print:border-slate-800">
                <span>1 x 1 ID Photo</span>
                <span className="text-[8px] text-slate-400 mt-1">(Recent Passport or ID Photo)</span>
              </div>
            </div>

            {/* Document Title Banner */}
            <div className="text-center mb-6">
              <h1 className="text-base font-sans font-black uppercase tracking-wider text-slate-950 border-b border-slate-300 pb-1 mb-1">
                APPLICATION FOR ACCREDITATION AND EQUIVALENCY
              </h1>
              <p className="text-[11px] font-sans text-slate-600">
                Pursuant to Executive Order No. 330 &amp; CHED Memorandum Order (CMO) Guidelines
              </p>
            </div>

            {/* Instruction Callout */}
            <div className="mb-6 text-[11px] border border-slate-400 p-3 bg-slate-50/50 print:bg-transparent">
              <p className="font-sans font-bold uppercase mb-1 text-slate-800">
                INSTRUCTION:
              </p>
              <p className="italic text-justify text-slate-700 leading-relaxed">
                Please type or print clearly, provide complete and detailed information required. Do not leave blank unanswered; write &ldquo;Not Applicable&rdquo; as the case may be. All declarations that you make herewith are under oath. Discovery of any false claim in this application form will disqualify you from participating in the program. Use additional sheets if necessary.
              </p>
            </div>

            {/* =======================================================================
                SECTION I: PERSONAL INFORMATION
               ======================================================================= */}
            <div className="mb-6">
              <div className="bg-slate-800 text-white px-3 py-1 font-sans font-bold text-xs uppercase tracking-wider mb-2 print:bg-slate-200 print:text-slate-900 print:border print:border-slate-800">
                I. PERSONAL INFORMATION
              </div>

              <table className="w-full border-collapse border border-slate-400 text-xs">
                <tbody>
                  <tr>
                    <td className="border border-slate-400 p-2 font-bold w-1/4 bg-slate-50">FULL LEGAL NAME:</td>
                    <td colSpan={3} className="border border-slate-400 p-2 font-sans font-bold text-slate-900 text-sm">
                      {fullName || `${data.lastName}, ${data.firstName} ${data.middleName || ""}`.trim()}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 p-2 font-bold bg-slate-50">Name Breakdown:</td>
                    <td colSpan={3} className="border border-slate-400 p-2 text-[11px]">
                      <div className="grid grid-cols-6 gap-2">
                        <div><span className="text-slate-500 font-semibold block text-[10px] uppercase">Prefix:</span> {data.prefixTitle || "—"}</div>
                        <div><span className="text-slate-500 font-semibold block text-[10px] uppercase">First Name:</span> {data.firstName || "—"}</div>
                        <div><span className="text-slate-500 font-semibold block text-[10px] uppercase">Middle Name:</span> {data.middleName || "—"}</div>
                        <div><span className="text-slate-500 font-semibold block text-[10px] uppercase">Last Name:</span> {data.lastName || "—"}</div>
                        <div><span className="text-slate-500 font-semibold block text-[10px] uppercase">Ext:</span> {data.nameExtension || "—"}</div>
                        <div><span className="text-slate-500 font-semibold block text-[10px] uppercase">Suffix/Title:</span> {data.suffixTitle || "—"}</div>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 p-2 font-bold bg-slate-50">Permanent Address:</td>
                    <td className="border border-slate-400 p-2">{data.address}</td>
                    <td className="border border-slate-400 p-2 font-bold bg-slate-50 w-24">Zip Code:</td>
                    <td className="border border-slate-400 p-2 w-28">{data.zipCode || "5300"}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 p-2 font-bold bg-slate-50">Telephone No(s).:</td>
                    <td className="border border-slate-400 p-2">{data.telephoneNo}</td>
                    <td className="border border-slate-400 p-2 font-bold bg-slate-50">Civil Status:</td>
                    <td className="border border-slate-400 p-2">{data.civilStatus}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 p-2 font-bold bg-slate-50">Birth Date:</td>
                    <td className="border border-slate-400 p-2">{data.birthDate}</td>
                    <td className="border border-slate-400 p-2 font-bold bg-slate-50">Birthplace:</td>
                    <td className="border border-slate-400 p-2">{data.birthPlace}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 p-2 font-bold bg-slate-50">Sex:</td>
                    <td className="border border-slate-400 p-2">{data.sex}</td>
                    <td className="border border-slate-400 p-2 font-bold bg-slate-50">Nationality:</td>
                    <td className="border border-slate-400 p-2">{data.nationality || "Filipino"}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 p-2 font-bold bg-slate-50">Languages / Dialects:</td>
                    <td colSpan={3} className="border border-slate-400 p-2">{data.languages}</td>
                  </tr>
                  {applicantEmail && (
                    <tr>
                      <td className="border border-slate-400 p-2 font-bold bg-slate-50">Institutional Portal Email:</td>
                      <td colSpan={3} className="border border-slate-400 p-2 font-mono font-bold text-blue-900">
                        {applicantEmail}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Priority Programs */}
              <div className="mt-3 p-3 border border-slate-400 space-y-1.5">
                <p className="font-bold text-slate-800">Degree Program or field being applied for:</p>
                <div className="grid grid-cols-1 gap-1 pl-3 text-xs">
                  <p><strong>First Priority:</strong> {data.firstPriorityProgramTitle || data.firstPriorityProgramId}</p>
                  <p><strong>Second Priority:</strong> {data.secondPriority || "Not Applicable"}</p>
                  <p><strong>Third Priority:</strong> {data.thirdPriority || "Not Applicable"}</p>
                </div>
              </div>

              {/* Goals and Commitments */}
              <div className="mt-3 space-y-2">
                <div className="border border-slate-400 p-3">
                  <p className="font-bold mb-1 text-slate-800">
                    Statement of your goals/objectives/purposes in applying for the degree:
                  </p>
                  <p className="text-justify leading-relaxed">{data.goalsStatement || "—"}</p>
                </div>

                <div className="border border-slate-400 p-3">
                  <p className="font-bold mb-1 text-slate-800">
                    Indicate how much time you plan to devote for personal learning activities so that you can finish the requirements in the prescribed program. Be specific:
                  </p>
                  <p className="leading-relaxed">{data.learningTimeCommitment || "—"}</p>
                </div>

                {data.overseasPlan && (
                  <div className="border border-slate-400 p-3">
                    <p className="font-bold mb-1 text-slate-800">
                      For overseas applicants, describe how you plan to obtain accreditation/equivalency:
                    </p>
                    <p className="leading-relaxed">{data.overseasPlan}</p>
                  </div>
                )}

                <div className="border border-slate-400 p-3">
                  <p className="font-bold mb-1 text-slate-800">
                    How soon do you need to complete equivalency/accreditation?
                  </p>
                  <div className="flex flex-wrap gap-6 pt-1">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        readOnly
                        checked={data.completionTimeline === "LESS_THAN_1_YEAR"}
                      />
                      <span>Less than one (1) year</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        readOnly
                        checked={data.completionTimeline === "1_YEAR"}
                      />
                      <span>1 year</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        readOnly
                        checked={data.completionTimeline === "2_YEARS"}
                      />
                      <span>2 years</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        readOnly
                        checked={data.completionTimeline === "3_YEARS"}
                      />
                      <span>3 years</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* =======================================================================
                SECTION II: EDUCATION
               ======================================================================= */}
            <div className="mb-6">
              <div className="bg-slate-800 text-white px-3 py-1 font-sans font-bold text-xs uppercase tracking-wider mb-2 print:bg-slate-200 print:text-slate-900 print:border print:border-slate-800">
                II. EDUCATION (Formal, Non-Formal and Other Certifications)
              </div>

              {/* 1. Formal Education */}
              <div className="mb-3">
                <p className="font-bold text-slate-800 mb-1">1. Formal Education</p>
                <table className="w-full border-collapse border border-slate-400 text-xs">
                  <thead className="bg-slate-100 font-sans font-bold text-[11px]">
                    <tr>
                      <th className="border border-slate-400 p-2 text-left">Course / Degree Program</th>
                      <th className="border border-slate-400 p-2 text-left">Name of School / Address</th>
                      <th className="border border-slate-400 p-2 text-left w-48">Inclusive Dates</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.formalEducation && data.formalEducation.length > 0 ? (
                      data.formalEducation.map((f, i) => (
                        <tr key={i}>
                          <td className="border border-slate-400 p-2 font-medium">{f.courseDegree}</td>
                          <td className="border border-slate-400 p-2">{f.schoolNameAddress}</td>
                          <td className="border border-slate-400 p-2">{f.inclusiveDates}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="border border-slate-400 p-2 text-center text-slate-400 italic">
                          None specified
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <p className="text-[10px] text-slate-500 italic mt-0.5">
                  Note: All entries should be supported by authenticated photocopy of appropriate certificates/documents.
                </p>
              </div>

              {/* 2. Non-Formal Education */}
              <div className="mb-3">
                <p className="font-bold text-slate-800 mb-1">2. Non-Formal Education (Short-term structured training)</p>
                <table className="w-full border-collapse border border-slate-400 text-xs">
                  <thead className="bg-slate-100 font-sans font-bold text-[11px]">
                    <tr>
                      <th className="border border-slate-400 p-2 text-left">Title of Training Program</th>
                      <th className="border border-slate-400 p-2 text-left">Title of Certificate Obtained</th>
                      <th className="border border-slate-400 p-2 text-left w-48">Inclusive Dates</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.nonFormalEducation && data.nonFormalEducation.length > 0 ? (
                      data.nonFormalEducation.map((nf, i) => (
                        <tr key={i}>
                          <td className="border border-slate-400 p-2 font-medium">{nf.trainingTitle}</td>
                          <td className="border border-slate-400 p-2">{nf.certificateTitle}</td>
                          <td className="border border-slate-400 p-2">{nf.inclusiveDates}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="border border-slate-400 p-2 text-center text-slate-400 italic">
                          None specified
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* 3. Other Certification Examinations */}
              <div>
                <p className="font-bold text-slate-800 mb-1">3. Other Certification Examinations (Vocational & Professional Skills)</p>
                <table className="w-full border-collapse border border-slate-400 text-xs">
                  <thead className="bg-slate-100 font-sans font-bold text-[11px]">
                    <tr>
                      <th className="border border-slate-400 p-2 text-left">Title of Certification Examination</th>
                      <th className="border border-slate-400 p-2 text-left">Certifying Agency</th>
                      <th className="border border-slate-400 p-2 text-left w-28">Date Certified</th>
                      <th className="border border-slate-400 p-2 text-left w-20">Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.certificationExams && data.certificationExams.length > 0 ? (
                      data.certificationExams.map((c, i) => (
                        <tr key={i}>
                          <td className="border border-slate-400 p-2 font-medium">{c.examTitle}</td>
                          <td className="border border-slate-400 p-2">{c.certifyingAgency}</td>
                          <td className="border border-slate-400 p-2">{c.dateCertified}</td>
                          <td className="border border-slate-400 p-2 font-bold text-center">{c.rating}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="border border-slate-400 p-2 text-center text-slate-400 italic">
                          None specified
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* =======================================================================
                SECTION III: PAID WORK AND OTHER EXPERIENCES
               ======================================================================= */}
            <div className="mb-6">
              <div className="bg-slate-800 text-white px-3 py-1 font-sans font-bold text-xs uppercase tracking-wider mb-2 print:bg-slate-200 print:text-slate-900 print:border print:border-slate-800">
                III. PAID WORK AND OTHER EXPERIENCES
              </div>

              <div className="space-y-3">
                {data.workExperiences && data.workExperiences.length > 0 ? (
                  data.workExperiences.map((w, i) => (
                    <div key={i} className="border border-slate-400 p-3 space-y-1.5 text-xs">
                      <div className="grid grid-cols-2 gap-2 font-sans font-bold border-b border-slate-200 pb-1">
                        <div>Position / Designation: <span className="text-blue-900 font-serif font-bold">{w.designation}</span></div>
                        <div>Inclusive Dates: <span className="font-serif font-normal">{w.fromDate} to {w.toDate}</span></div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div><strong>Company &amp; Address:</strong> {w.companyNameAddress}</div>
                        <div><strong>Terms/Status of Employment:</strong> {w.employmentStatus}</div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div><strong>Immediate Supervisor (Name &amp; Designation):</strong> {w.immediateSupervisor}</div>
                        <div><strong>Reason(s) for Moving on:</strong> {w.reasonForLeaving || "N/A (Current Employer)"}</div>
                      </div>
                      <div>
                        <strong>Actual Functions &amp; Responsibilities:</strong>
                        <p className="mt-1 text-justify pl-2 border-l-2 border-slate-300">{w.actualFunctions}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="italic text-slate-400">No work experiences provided.</p>
                )}

                {/* Self Employment References */}
                {data.selfEmploymentReferences && data.selfEmploymentReferences.some((r) => r && r.trim().length > 0) && (
                  <div className="border border-slate-400 p-2.5 bg-slate-50/60 print:bg-transparent text-xs space-y-1">
                    <p className="font-bold text-slate-800">
                      In case of self-employment, name three (3) reference persons:
                    </p>
                    <ol className="list-decimal pl-5 space-y-0.5 text-slate-700 text-[11px]">
                      {data.selfEmploymentReferences.filter(r => r && r.trim().length > 0).map((ref, idx) => (
                        <li key={idx} className="font-medium">{ref}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </div>

            {/* =======================================================================
                SECTION IV: HONORS, AWARDS, AND CITATIONS RECEIVED
               ======================================================================= */}
            <div className="mb-6">
              <div className="bg-slate-800 text-white px-3 py-1 font-sans font-bold text-xs uppercase tracking-wider mb-2 print:bg-slate-200 print:text-slate-900 print:border print:border-slate-800">
                IV. HONORS, AWARDS, AND CITATIONS RECEIVED
              </div>
              <p className="text-[11px] text-slate-600 italic mb-2">
                Awards received from schools, community and civic organizations, citations for work excellence and outstanding accomplishments.
              </p>

              {/* 1. Academic Awards */}
              <div className="mb-3">
                <p className="font-bold text-slate-800 mb-1 text-xs">Academic Award</p>
                <table className="w-full border-collapse border border-slate-400 text-xs">
                  <thead className="bg-slate-100 font-sans font-bold text-[11px]">
                    <tr>
                      <th className="border border-slate-400 p-1.5 text-left">Award Conferred</th>
                      <th className="border border-slate-400 p-1.5 text-left">Name &amp; Address of Conferring Organization</th>
                      <th className="border border-slate-400 p-1.5 text-left w-36">Date Awarded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.awards && data.awards.filter(a => a.category === "ACADEMIC").length > 0 ? (
                      data.awards.filter(a => a.category === "ACADEMIC").map((a, i) => (
                        <tr key={i}>
                          <td className="border border-slate-400 p-1.5 font-medium">{a.awardConferred}</td>
                          <td className="border border-slate-400 p-1.5">{a.conferringOrg}</td>
                          <td className="border border-slate-400 p-1.5">{a.dateAwarded}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="border border-slate-400 p-1.5 text-center text-slate-400 italic">None specified</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* 2. Community Awards */}
              <div className="mb-3">
                <p className="font-bold text-slate-800 mb-1 text-xs">Community and Civic Organization Award/Citation</p>
                <table className="w-full border-collapse border border-slate-400 text-xs">
                  <thead className="bg-slate-100 font-sans font-bold text-[11px]">
                    <tr>
                      <th className="border border-slate-400 p-1.5 text-left">Award Conferred</th>
                      <th className="border border-slate-400 p-1.5 text-left">Name &amp; Address of Conferring Organization</th>
                      <th className="border border-slate-400 p-1.5 text-left w-36">Date Awarded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.awards && data.awards.filter(a => a.category === "COMMUNITY").length > 0 ? (
                      data.awards.filter(a => a.category === "COMMUNITY").map((a, i) => (
                        <tr key={i}>
                          <td className="border border-slate-400 p-1.5 font-medium">{a.awardConferred}</td>
                          <td className="border border-slate-400 p-1.5">{a.conferringOrg}</td>
                          <td className="border border-slate-400 p-1.5">{a.dateAwarded}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="border border-slate-400 p-1.5 text-center text-slate-400 italic">None specified</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* 3. Work Related Awards */}
              <div>
                <p className="font-bold text-slate-800 mb-1 text-xs">Work Related Award/Citation</p>
                <table className="w-full border-collapse border border-slate-400 text-xs">
                  <thead className="bg-slate-100 font-sans font-bold text-[11px]">
                    <tr>
                      <th className="border border-slate-400 p-1.5 text-left">Award Conferred</th>
                      <th className="border border-slate-400 p-1.5 text-left">Name &amp; Address of Conferring Organization</th>
                      <th className="border border-slate-400 p-1.5 text-left w-36">Date Awarded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.awards && data.awards.filter(a => a.category === "WORK").length > 0 ? (
                      data.awards.filter(a => a.category === "WORK").map((a, i) => (
                        <tr key={i}>
                          <td className="border border-slate-400 p-1.5 font-medium">{a.awardConferred}</td>
                          <td className="border border-slate-400 p-1.5">{a.conferringOrg}</td>
                          <td className="border border-slate-400 p-1.5">{a.dateAwarded}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="border border-slate-400 p-1.5 text-center text-slate-400 italic">None specified</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* =======================================================================
                SECTION V: CREATIVE WORKS AND SPECIAL ACCOMPLISHMENTS
               ======================================================================= */}
            <div className="mb-6">
              <div className="bg-slate-800 text-white px-3 py-1 font-sans font-bold text-xs uppercase tracking-wider mb-2 print:bg-slate-200 print:text-slate-900 print:border print:border-slate-800">
                V. CREATIVE WORKS AND SPECIAL ACCOMPLISHMENTS
              </div>
              <p className="text-[11px] text-slate-600 italic mb-2">
                Inventions, published writings, musical or visual arts, sports and athletic achievements, competition prizes, and special works.
              </p>

              <table className="w-full border-collapse border border-slate-400 text-xs">
                <thead className="bg-slate-100 font-sans font-bold text-[11px]">
                  <tr>
                    <th className="border border-slate-400 p-1.5 text-left">Description of Creative Work / Special Accomplishment</th>
                    <th className="border border-slate-400 p-1.5 text-left">Name &amp; Address of Publishing Agency / Attesting Association</th>
                    <th className="border border-slate-400 p-1.5 text-left w-36">Date Accomplished</th>
                  </tr>
                </thead>
                <tbody>
                  {data.creativeWorks && data.creativeWorks.length > 0 ? (
                    data.creativeWorks.map((cw, i) => (
                      <tr key={i}>
                        <td className="border border-slate-400 p-1.5 font-medium">{cw.description}</td>
                        <td className="border border-slate-400 p-1.5">{cw.publishingAgency}</td>
                        <td className="border border-slate-400 p-1.5">{cw.dateAccomplished}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="border border-slate-400 p-1.5 text-center text-slate-400 italic">None specified</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* =======================================================================
                SECTION VI: LIFELONG LEARNING & SYNTHESIS ESSAY
               ======================================================================= */}
            <div className="mb-6">
              <div className="bg-slate-800 text-white px-3 py-1 font-sans font-bold text-xs uppercase tracking-wider mb-2 print:bg-slate-200 print:text-slate-900 print:border print:border-slate-800">
                VI. LIFELONG LEARNING EXPERIENCE
              </div>

              <div className="grid grid-cols-2 gap-2 border border-slate-400 p-3 mb-3 text-xs">
                <div>
                  <strong>Hobbies &amp; Leisure Activities:</strong>
                  <p className="text-slate-800 mt-0.5">{data.hobbies || "—"}</p>
                </div>
                <div>
                  <strong>Special Skills:</strong>
                  <p className="text-slate-800 mt-0.5">{data.specialSkills || "—"}</p>
                </div>
                <div>
                  <strong>Work-Related Activities (OJT / Beyond Job):</strong>
                  <p className="text-slate-800 mt-0.5">{data.workRelatedActivities || "—"}</p>
                </div>
                <div>
                  <strong>Volunteer Activities:</strong>
                  <p className="text-slate-800 mt-0.5">{data.volunteerActivities || "—"}</p>
                </div>
                <div className="col-span-2">
                  <strong>Travels &amp; Purpose:</strong>
                  <p className="text-slate-800 mt-0.5">{data.travels || "—"}</p>
                </div>
              </div>

              {/* Synthesis Essay */}
              <div className="border border-slate-400 p-3 bg-slate-50/50 print:bg-transparent">
                <p className="font-bold text-slate-900 mb-1 leading-snug">
                  Concluding Synthesis Essay: How attaining a degree contributes to your personal development, your community, your workplace, society, and country:
                </p>
                <p className="text-justify leading-relaxed whitespace-pre-line text-slate-800">
                  {data.synthesisEssay || "—"}
                </p>
              </div>
            </div>

            {/* =======================================================================
                DECLARATION UNDER OATH
               ======================================================================= */}
            <div className="mb-6 pt-4 border-t-2 border-slate-800">
              <p className="text-justify leading-relaxed mb-6 font-medium">
                I declare under oath that, the foregoing claims and information I have disclosed are true and correct. Done in <u>&nbsp;{data.declarationLocation || "Puerto Princesa City, Palawan"}&nbsp;</u>, on this <u>&nbsp;{new Date().getDate()}&nbsp;</u> day of <u>&nbsp;{new Date().toLocaleString("default", { month: "long" })}, {new Date().getFullYear()}&nbsp;</u>.
              </p>

              <div className="flex justify-between items-end pt-8">
                <div className="text-xs space-y-1">
                  <p><strong>Community Tax Certificate:</strong> {data.ctcNumber || "______________________"}</p>
                  <p><strong>Issued on:</strong> {data.ctcIssuedDate || "______________________"}</p>
                  <p><strong>Issued at:</strong> {data.ctcIssuedPlace || "______________________"}</p>
                </div>

                <div className="text-center w-72">
                  <div className="border-b-2 border-slate-900 pb-1 font-sans font-bold text-slate-900 uppercase">
                    {data.firstName} {data.middleName || ""} {data.lastName}
                  </div>
                  <p className="text-[11px] font-sans text-slate-600 mt-0.5">
                    Printed Name and Signature of Applicant
                  </p>
                </div>
              </div>
            </div>

            {/* ETEEAP Qualifications and Checklist of Required Documents (Matching Reference Form Pages 4-5) */}
            <div className="mt-8 pt-6 border-t-2 border-slate-400 font-sans print:break-before-page">
              <div className="bg-slate-800 text-white px-3 py-1 font-bold text-xs uppercase tracking-wider mb-3 print:bg-slate-200 print:text-slate-900 print:border print:border-slate-800">
                WHAT IS THE ETEEAP? &amp; QUALIFICATIONS OF A CANDIDATE
              </div>

              <div className="space-y-3 text-xs text-justify text-slate-700 leading-relaxed">
                <p>
                  The <strong>Expanded Tertiary Education Equivalency and Accreditation Program (ETEEAP)</strong> is an educational assessment scheme that recognizes knowledge, skills, and prior learning obtained by individuals from non-formal and informal education experiences. By establishing equivalency competence standards and a comprehensive assessment system employing written tests, interviews, skills demonstrations and creative assessment methodologies, higher education institutions may administer competency-based evaluation. The mandate is embodied in <strong>Executive Order 330</strong> issued on May 10, 1996.
                </p>

                <div className="p-3 border border-slate-300 bg-slate-50/50 print:bg-transparent space-y-1.5">
                  <p className="font-bold text-slate-900 uppercase text-[11px]">Basic Qualifications of an ETEEAP Candidate:</p>
                  <ul className="list-disc pl-5 space-y-1 text-[11px]">
                    <li><strong>Filipino Citizen:</strong> Must be a legitimate citizen of the Republic of the Philippines.</li>
                    <li><strong>Academic Foundation:</strong> High school diploma or PEPT placement equivalent to first year college.</li>
                    <li><strong>Industry Experience:</strong> Aggregate of at least five (5) years of employment in industry related to the academic degree program applied for, with demonstrable decision-making, planning, and supervisory functions.</li>
                    <li><strong>Minimum Age:</strong> Must be at least twenty-five (25) years of age (supported by PSA/NSO birth certificate).</li>
                    <li><strong>Proficiency Evidence:</strong> Submission of certificates of proficiency issued by regulatory bodies (TESDA, PRC, CSC), employers, or licensed practitioners.</li>
                  </ul>
                </div>

                <div className="border border-slate-400 p-3 bg-slate-50/50 print:bg-transparent">
                  <p className="font-bold text-slate-900 uppercase text-[11px] mb-1">
                    CHECKLIST OF DOCUMENTS REQUIRED FOR INDIVIDUAL APPLICANTS
                  </p>
                  <p className="text-[10px] text-slate-600 italic mb-2">
                    Submit photocopy of all required documents in a designated folder along with two (2) copies of this accomplished form:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                    <p className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 border border-slate-500 inline-block flex-shrink-0" />
                      <span>1x1 ID Picture (original, scanned pix not accepted)</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 border border-slate-500 inline-block flex-shrink-0" />
                      <span>NSO / PSA authenticated birth certificate</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 border border-slate-500 inline-block flex-shrink-0" />
                      <span>Barangay clearance / NBI clearance / Passport</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 border border-slate-500 inline-block flex-shrink-0" />
                      <span>Service Record / Certificate of Employment (COE)</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 border border-slate-500 inline-block flex-shrink-0" />
                      <span>Most recent academic record / diploma</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 border border-slate-500 inline-block flex-shrink-0" />
                      <span>Comprehensive curriculum vitae / resume</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 border border-slate-500 inline-block flex-shrink-0" />
                      <span>Certificates of training and workshops completed</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 border border-slate-500 inline-block flex-shrink-0" />
                      <span>Certificates of individual proficiency in discipline</span>
                    </p>
                  </div>
                </div>

                <div className="pt-2 text-[10px] text-slate-500 flex justify-between items-center border-t border-slate-300">
                  <span>Palawan State University • ETEEAP Center of Excellence</span>
                  <span>Office of Programs and Standards • CHED Executive Order 330</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
