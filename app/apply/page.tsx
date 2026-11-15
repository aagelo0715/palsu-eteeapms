"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ETEEAPApplicationFormData,
  Program,
  FormalEducationItem,
  NonFormalEducationItem,
  CertificationExamItem,
  WorkExperienceItem,
  AwardItem,
  CreativeWorkItem,
} from "@/lib/types";
import PrintableApplicationModal from "@/components/PrintableApplicationModal";
import {
  FileText,
  User,
  GraduationCap,
  Briefcase,
  Award,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Printer,
  Sparkles,
  Loader2,
  Plus,
  Trash2,
  ShieldCheck,
  Building,
  Info,
  RotateCcw,
  Upload,
  FileCheck,
  Paperclip,
  Check,
} from "lucide-react";
import { ETEEAP_10_REQUIREMENTS } from "@/lib/business-logic";

// Clean, completely unpopulated form template for fresh applicant entry
const INITIAL_FORM: ETEEAPApplicationFormData = {
  prefixTitle: "",
  firstName: "",
  middleName: "",
  lastName: "",
  nameExtension: "",
  suffixTitle: "",
  address: "",
  zipCode: "",
  telephoneNo: "",
  birthDate: "",
  birthPlace: "",
  civilStatus: "",
  sex: "",
  nationality: "",
  languages: "",
  firstPriorityProgramId: "",
  firstPriorityProgramTitle: "",
  secondPriority: "",
  thirdPriority: "",
  goalsStatement: "",
  learningTimeCommitment: "",
  overseasPlan: "",
  completionTimeline: "",
  formalEducation: [
    {
      courseDegree: "",
      schoolNameAddress: "",
      inclusiveDates: "",
    },
  ],
  nonFormalEducation: [],
  certificationExams: [],
  workExperiences: [
    {
      designation: "",
      fromDate: "",
      toDate: "",
      companyNameAddress: "",
      employmentStatus: "",
      immediateSupervisor: "",
      reasonForLeaving: "",
      actualFunctions: "",
    },
  ],
  selfEmploymentReferences: ["", "", ""],
  awards: [],
  creativeWorks: [],
  hobbies: "",
  specialSkills: "",
  workRelatedActivities: "",
  volunteerActivities: "",
  travels: "",
  synthesisEssay: "",
  declarationLocation: "",
  declarationDate: new Date().toISOString().split("T")[0],
  ctcNumber: "",
  ctcIssuedDate: "",
  ctcIssuedPlace: "",
};

// Rich sample dataset for optional testing via "Auto-Fill Sample Data" button
const SAMPLE_FORM_DATA: ETEEAPApplicationFormData = {
  prefixTitle: "Engr.",
  firstName: "Gabriel",
  middleName: "Santos",
  lastName: "Mercado",
  nameExtension: "",
  suffixTitle: "PECE",
  address: "Purok Rosal, Barangay Tiniguiban, Puerto Princesa City, Palawan",
  zipCode: "5300",
  telephoneNo: "+63 917 888 4321",
  birthDate: "1994-08-22",
  birthPlace: "Puerto Princesa City, Palawan",
  civilStatus: "Married",
  sex: "Male",
  nationality: "Filipino",
  languages: "Filipino, English, Cuyonon",
  firstPriorityProgramId: "prog_hrm",
  firstPriorityProgramTitle: "Bachelor of Science in Business Administration major in Human Resource Management",
  secondPriority: "BSBA - Marketing Management",
  thirdPriority: "Not Applicable",
  goalsStatement:
    "To obtain an accredited baccalaureate degree recognizing my 7+ years of human resource coordination and organizational management experience for professional promotion.",
  learningTimeCommitment:
    "18 hours weekly during weekday evenings and full Saturday modular sessions.",
  overseasPlan: "Not Applicable (Based locally in Puerto Princesa, Palawan)",
  completionTimeline: "1_YEAR",
  formalEducation: [
    {
      courseDegree: "Associate in Computer Science / High School Diploma",
      schoolNameAddress: "Palawan National High School",
      inclusiveDates: "2010 - 2014",
    },
  ],
  nonFormalEducation: [
    {
      trainingTitle: "Advanced Supervisory & Management Leadership",
      certificateTitle: "Certificate of Completion",
      inclusiveDates: "April 2023",
    },
  ],
  certificationExams: [
    {
      examTitle: "Civil Service Professional Examination",
      certifyingAgency: "Civil Service Commission",
      dateCertified: "2019-10-14",
      rating: "84.50%",
    },
  ],
  workExperiences: [
    {
      designation: "Operations & Administrative Supervisor",
      fromDate: "2020-01",
      toDate: "Present",
      companyNameAddress: "Palawan Sustainable Ventures Corp., Puerto Princesa City",
      employmentStatus: "Permanent Full-Time",
      immediateSupervisor: "Engr. Roberto San Juan (Vice President for Operations)",
      reasonForLeaving: "N/A - Current Employer (Seeking promotion upon degree conferment)",
      actualFunctions:
        "Directs day-to-day administrative operations, coordinates with government regulatory agencies, supervises junior field staff, and monitors project budgeting.",
    },
  ],
  selfEmploymentReferences: [
    "Atty. Fernando Cruz - Legal Counsel (Puerto Princesa City, 0917-555-1234)",
    "Ms. Elena Valenzuela - Palawan Chamber of Commerce Director (0918-777-9876)",
    "Engr. Danilo Ramos - General Contractor & Project Lead (0920-333-4567)",
  ],
  awards: [
    {
      category: "ACADEMIC",
      awardConferred: "High Academic Distinction Award",
      conferringOrg: "Palawan National High School",
      dateAwarded: "March 2014",
    },
    {
      category: "COMMUNITY",
      awardConferred: "Youth Leadership Excellence Citation",
      conferringOrg: "City Government of Puerto Princesa",
      dateAwarded: "August 2019",
    },
    {
      category: "WORK",
      awardConferred: "Service Excellence Employee Award",
      conferringOrg: "Palawan Sustainable Ventures Corp.",
      dateAwarded: "December 2023",
    },
  ],
  creativeWorks: [
    {
      description: "Standard Operating Procedures Manual for Provincial Logistics Operations",
      dateAccomplished: "May 2022",
      publishingAgency: "Palawan Sustainable Ventures Corp. / Chamber of Commerce",
    },
  ],
  hobbies: "Community sports, environmental volunteerism, business literature.",
  specialSkills: "Project management, technical report writing, staff supervision.",
  workRelatedActivities: "Appointed Safety Officer for provincial branch facilities.",
  volunteerActivities: "Barangay Youth Development Council adviser.",
  travels: "Attended Visayas-Mindanao Business Leaders Summit (Cebu City, 2022).",
  synthesisEssay:
    "Earning my baccalaureate degree through PalSU ETEEAP validates over 6 years of industry experience. It will provide the credentials necessary to qualify for senior executive leadership while enabling me to mentor upcoming professionals in Palawan.",
  declarationLocation: "Puerto Princesa City, Palawan",
  declarationDate: new Date().toISOString().split("T")[0],
  ctcNumber: "CTC-2026-0048192",
  ctcIssuedDate: "2026-01-10",
  ctcIssuedPlace: "Puerto Princesa City",
};

export default function ApplyPage() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState<ETEEAPApplicationFormData>(INITIAL_FORM);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedUser, setSubmittedUser] = useState<any | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Uploaded documents state during application filing
  const [uploadedDocs, setUploadedDocs] = useState<
    Record<string, { fileName: string; fileUrl: string; size?: number }>
  >({});

  useEffect(() => {
    fetch("/api/programs")
      .then((r) => r.json())
      .then((data) => {
        if (data.programs && data.programs.length > 0) {
          setPrograms(data.programs);
        }
      })
      .catch(() => {});
  }, []);

  // Listen for reset events when users click "Apply for ETEEAP" anywhere in the application
  useEffect(() => {
    const handleReset = () => {
      setFormData(INITIAL_FORM);
      setStep(1);
      setErrorMsg(null);
    };
    window.addEventListener("reset-eteeap-application", handleReset);
    return () => window.removeEventListener("reset-eteeap-application", handleReset);
  }, []);

  const handleProgramSelect = (progId: string) => {
    const selected = programs.find((p) => p.id === progId);
    setFormData((prev) => ({
      ...prev,
      firstPriorityProgramId: progId,
      firstPriorityProgramTitle: selected ? selected.title : "",
    }));
  };

  // Clear all pre-filled fields back to blank state
  const handleClearForm = () => {
    setFormData(INITIAL_FORM);
    setUploadedDocs({});
    setStep(1);
    setErrorMsg(null);
  };

  const handleDocumentFileSelect = (docType: string, file: File) => {
    if (file.size > 25 * 1024 * 1024) {
      setErrorMsg("File size exceeds 25MB limit. Please upload a smaller document.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedDocs((prev) => ({
        ...prev,
        [docType]: {
          fileName: file.name,
          fileUrl: (reader.result as string) || `/uploads/${docType.toLowerCase()}.pdf`,
          size: file.size,
        },
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveUploadedDoc = (docType: string) => {
    setUploadedDocs((prev) => {
      const copy = { ...prev };
      delete copy[docType];
      return copy;
    });
  };

  const handleFillSample = () => {
    setFormData({
      ...SAMPLE_FORM_DATA,
      firstPriorityProgramId: programs[0]?.id || SAMPLE_FORM_DATA.firstPriorityProgramId,
      firstPriorityProgramTitle: programs[0]?.title || SAMPLE_FORM_DATA.firstPriorityProgramTitle,
    });
  };

  const handleAddFormalEdu = () => {
    setFormData((prev) => ({
      ...prev,
      formalEducation: [
        ...prev.formalEducation,
        { courseDegree: "", schoolNameAddress: "", inclusiveDates: "" },
      ],
    }));
  };

  const handleRemoveFormalEdu = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      formalEducation: prev.formalEducation.filter((_, i) => i !== idx),
    }));
  };

  const handleAddNonFormalEdu = () => {
    setFormData((prev) => ({
      ...prev,
      nonFormalEducation: [
        ...prev.nonFormalEducation,
        { trainingTitle: "", certificateTitle: "", inclusiveDates: "" },
      ],
    }));
  };

  const handleRemoveNonFormalEdu = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      nonFormalEducation: prev.nonFormalEducation.filter((_, i) => i !== idx),
    }));
  };

  const handleAddCertificationExam = () => {
    setFormData((prev) => ({
      ...prev,
      certificationExams: [
        ...prev.certificationExams,
        { examTitle: "", certifyingAgency: "", dateCertified: "", rating: "" },
      ],
    }));
  };

  const handleRemoveCertificationExam = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      certificationExams: prev.certificationExams.filter((_, i) => i !== idx),
    }));
  };

  const handleAddWorkExp = () => {
    setFormData((prev) => ({
      ...prev,
      workExperiences: [
        ...prev.workExperiences,
        {
          designation: "",
          fromDate: "",
          toDate: "",
          companyNameAddress: "",
          employmentStatus: "Full-Time",
          immediateSupervisor: "",
          reasonForLeaving: "",
          actualFunctions: "",
        },
      ],
    }));
  };

  const handleRemoveWorkExp = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      workExperiences: prev.workExperiences.filter((_, i) => i !== idx),
    }));
  };

  const handleAddAward = (category: "ACADEMIC" | "COMMUNITY" | "WORK") => {
    setFormData((prev) => ({
      ...prev,
      awards: [
        ...prev.awards,
        { category, awardConferred: "", conferringOrg: "", dateAwarded: "" },
      ],
    }));
  };

  const handleRemoveAward = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      awards: prev.awards.filter((_, i) => i !== idx),
    }));
  };

  const handleAddCreativeWork = () => {
    setFormData((prev) => ({
      ...prev,
      creativeWorks: [
        ...prev.creativeWorks,
        { description: "", dateAccomplished: "", publishingAgency: "" },
      ],
    }));
  };

  const handleRemoveCreativeWork = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      creativeWorks: prev.creativeWorks.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.lastName || !formData.firstName) {
      setErrorMsg("Please provide your legal last and first name.");
      setStep(1);
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formData, uploadedDocuments: uploadedDocs }),
      });

      const data = await res.json();
      if (res.ok && data.user) {
        setSubmittedUser(data.user);
      } else {
        setErrorMsg(data.error || "Failed to submit application form.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between relative">
      {/* Background Watermark */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-[0.04] mix-blend-multiply print:hidden"
        style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
        aria-hidden="true"
      />

      <div className="relative z-10 min-h-screen flex flex-col justify-between print:hidden">
        {/* Top Header */}
        <header className="border-b border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-6 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 border border-slate-200 shadow-sm">
              <img
                src="/palsu-logo.png"
                alt="Palawan State University Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 border border-slate-200 shadow-sm">
              <img
                src="/eteeap-logo.png?v=3"
                alt="ETEEAP Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 text-base leading-none">
                  PalSU-ETEEAPMS
                </span>
                <span className="bg-blue-100 text-blue-900 border border-blue-200 text-[10px] font-black px-1.5 py-0.5 rounded">
                  Application Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Expanded Tertiary Education Equivalency and Accreditation Program
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setShowPrintModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all shadow-xs"
            >
              <Printer className="w-3.5 h-3.5 text-blue-900" />
              <span className="hidden sm:inline">Preview Official Form</span>
            </button>
            <Link
              href="/login"
              className="text-xs font-bold text-blue-900 hover:underline px-2 py-1"
            >
              Sign In
            </Link>
          </div>
        </header>

        {/* Main Application Content */}
        <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 md:p-8">
          
          {/* If Application has been submitted */}
          {submittedUser ? (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10 text-center max-w-2xl mx-auto space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold uppercase tracking-wider">
                  Application Successfully Registered
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Congratulations, {submittedUser.name}!
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
                  Your official ETEEAP application form has been submitted and recorded in the PalSU University Directorate system.
                </p>
              </div>

              {/* Generated Institutional Email Notice Card */}
              <div className="p-5 rounded-2xl bg-blue-50/80 border border-blue-200 text-left space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-700" />
                  <span className="text-xs font-bold text-blue-950 uppercase tracking-wide">
                    Generated Institutional Applicant Email
                  </span>
                </div>

                <div className="p-3 bg-white rounded-xl border border-blue-300 font-mono font-bold text-base text-blue-900 text-center tracking-wide selection:bg-blue-200 select-all">
                  {submittedUser.email}
                </div>

                <div className="text-xs text-blue-900/80 space-y-2">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <p>
                      <strong>Initial Password Assignment:</strong> As mandated by university guidelines, your initial portal password will be established by the <strong>University ETEEAP Director</strong> or <strong>Admissions Office Staff</strong> upon initial evaluation of your credentials.
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <p>
                      Once approved and your password is provided, you will be able to log in to the candidate dashboard using this email address.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPrintModal(true)}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4 text-amber-400" />
                  <span>Print Completed Form</span>
                </button>

                <Link
                  href="/login"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-sm transition-all text-center"
                >
                  Return to Portal Login
                </Link>
              </div>
            </div>
          ) : (
            /* Active Form Container */
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
              
              {/* Form Banner */}
              <div className="psu-gradient p-6 sm:p-8 text-white relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 border border-white/20 text-xs font-bold">
                      <GraduationCap className="w-4 h-4 text-amber-400" />
                      <span>CHED Executive Order No. 330</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                      PalSU ETEEAP Application Form
                    </h1>
                    <p className="text-xs sm:text-sm text-blue-100/80 max-w-2xl">
                      Expanded Tertiary Education Equivalency and Accreditation Program for Working Professionals and Prior Learning Candidates.
                    </p>
                  </div>

                  <div className="self-start sm:self-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleClearForm}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white border border-white/20 text-xs font-bold transition-all shadow-sm"
                      title="Clear all fields and reset form back to blank"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-300" />
                      <span>Clear Form</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleFillSample}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-amber-300 border border-white/20 text-xs font-bold transition-all shadow-sm"
                      title="Fill form with sample professional candidate data for testing"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Auto-Fill Sample Data</span>
                    </button>
                  </div>
                </div>

                {/* Stepper Tabs */}
                <div className="mt-8 grid grid-cols-6 gap-2 border-t border-white/15 pt-4 text-xs">
                  {[
                    { num: 1, label: "Personal & Program" },
                    { num: 2, label: "Education History" },
                    { num: 3, label: "Work Experience" },
                    { num: 4, label: "Accomplishments" },
                    { num: 5, label: "Essay & Oath" },
                    { num: 6, label: "Upload Documents" },
                  ].map((s) => (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => setStep(s.num)}
                      className={`text-left pb-1 border-b-2 transition-all flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 ${
                        step === s.num
                          ? "border-amber-400 text-white font-bold"
                          : "border-transparent text-blue-200/60 hover:text-blue-100"
                      }`}
                    >
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        step === s.num ? "bg-amber-400 text-blue-950" : "bg-white/20 text-white"
                      }`}>
                        {s.num}
                      </span>
                      <span className="truncate hidden sm:inline">{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Error Message */}
              {errorMsg && (
                <div className="m-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Form Body */}
              <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                
                {/* STEP 1: PERSONAL INFORMATION & PROGRAM */}
                {step === 1 && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="border-b border-slate-200 pb-3">
                      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <User className="w-4 h-4 text-blue-900" />
                        <span>Section I. Personal Information &amp; Degree Program</span>
                      </h2>
                      <p className="text-xs text-slate-500">
                        Please provide your exact full legal name and degree preferences.
                      </p>
                    </div>

                    <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                          Full Legal Name &amp; Academic / Professional Titles
                        </span>
                        <span className="text-[11px] text-slate-500 italic">
                          As appearing on your PSA Birth Certificate / PRC License
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
                        <div className="sm:col-span-1">
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Prefix / Title
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Atty., Engr., Dr."
                            value={formData.prefixTitle || ""}
                            onChange={(e) => setFormData({ ...formData, prefixTitle: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            First Name <span className="text-rose-600">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Juan"
                            value={formData.firstName}
                            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                          />
                        </div>
                        <div className="sm:col-span-1">
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Middle Name
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Protacio"
                            value={formData.middleName || ""}
                            onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Last Name <span className="text-rose-600">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Dela Cruz"
                            value={formData.lastName}
                            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Name Extension (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Jr., Sr., III, IV"
                            value={formData.nameExtension || ""}
                            onChange={(e) => setFormData({ ...formData, nameExtension: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Professional Suffix / Titles (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. CPA, MBA, PhD, RN, PECE, LPT"
                            value={formData.suffixTitle || ""}
                            onChange={(e) => setFormData({ ...formData, suffixTitle: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Permanent Residential Address <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="House/Unit No., Street, Barangay, City/Municipality, Province"
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Zip Code
                        </label>
                        <input
                          type="text"
                          placeholder="5300"
                          value={formData.zipCode}
                          onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Telephone / Mobile No. <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="+63 9XX XXX XXXX"
                          value={formData.telephoneNo}
                          onChange={(e) => setFormData({ ...formData, telephoneNo: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Birth Date <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="date"
                          required
                          value={formData.birthDate}
                          onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Civil Status
                        </label>
                        <select
                          value={formData.civilStatus}
                          onChange={(e) => setFormData({ ...formData, civilStatus: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                        >
                          <option value="">-- Select Civil Status --</option>
                          <option value="Single">Single</option>
                          <option value="Married">Married</option>
                          <option value="Widowed">Widowed</option>
                          <option value="Separated">Separated</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Sex
                        </label>
                        <select
                          value={formData.sex}
                          onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                        >
                          <option value="">-- Select Sex --</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Birthplace
                        </label>
                        <input
                          type="text"
                          placeholder="City / Municipality, Province"
                          value={formData.birthPlace}
                          onChange={(e) => setFormData({ ...formData, birthPlace: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Languages and Dialects Spoken
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Filipino, English, Cuyonon, Ilocano"
                          value={formData.languages}
                          onChange={(e) => setFormData({ ...formData, languages: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                        />
                      </div>
                    </div>

                    {/* Degree Program Priorities */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                      <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                        <GraduationCap className="w-4 h-4 text-blue-900" />
                        <span>Degree Program Applied For</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            First Priority (Target Degree) <span className="text-rose-600">*</span>
                          </label>
                          <select
                            required
                            value={formData.firstPriorityProgramId}
                            onChange={(e) => handleProgramSelect(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-bold text-blue-900 bg-white"
                          >
                            <option value="">-- Select Target Degree Program --</option>
                            {programs.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.code} - {p.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Second Priority
                          </label>
                          <input
                            type="text"
                            placeholder="Alternative Degree or Major"
                            value={formData.secondPriority}
                            onChange={(e) => setFormData({ ...formData, secondPriority: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Third Priority
                          </label>
                          <input
                            type="text"
                            placeholder="Not Applicable / Third Option"
                            value={formData.thirdPriority}
                            onChange={(e) => setFormData({ ...formData, thirdPriority: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Goals & Timeline */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Statement of Goals, Objectives, and Purposes in Applying for Degree
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Describe how obtaining this degree will support your professional development and career..."
                          value={formData.goalsStatement}
                          onChange={(e) => setFormData({ ...formData, goalsStatement: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Weekly Time Devotion for Learning Activities
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 15 hours weekly during evenings and weekends"
                            value={formData.learningTimeCommitment}
                            onChange={(e) => setFormData({ ...formData, learningTimeCommitment: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Estimated Completion Target
                          </label>
                          <select
                            value={formData.completionTimeline}
                            onChange={(e: any) => setFormData({ ...formData, completionTimeline: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium bg-white"
                          >
                            <option value="">-- Select Target Completion Time --</option>
                            <option value="LESS_THAN_1_YEAR">Less than one (1) year</option>
                            <option value="1_YEAR">1 year</option>
                            <option value="2_YEARS">2 years</option>
                            <option value="3_YEARS">3 years</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          For overseas applicants, describe how you plan to obtain accreditation/equivalency:
                        </label>
                        <textarea
                          rows={2}
                          placeholder="e.g. State when you plan to travel to the Philippines, take modular assessments, etc. (Leave blank or 'Not Applicable' if residing locally in the Philippines)"
                          value={formData.overseasPlan || ""}
                          onChange={(e) => setFormData({ ...formData, overseasPlan: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 font-medium bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: EDUCATION HISTORY */}
                {step === 2 && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="border-b border-slate-200 pb-3">
                      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-blue-900" />
                        <span>Section II. Educational Background</span>
                      </h2>
                      <p className="text-xs text-slate-500">
                        Formal schooling, short-term training programs, and certification examinations.
                      </p>
                    </div>

                    {/* 1. Formal Education */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">1. Formal Education</span>
                        <button
                          type="button"
                          onClick={handleAddFormalEdu}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-900 hover:text-blue-800"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add School / Degree</span>
                        </button>
                      </div>

                      {formData.formalEducation.map((item, idx) => (
                        <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                          <div className="sm:col-span-5">
                            <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Course / Degree Program</label>
                            <input
                              type="text"
                              placeholder="e.g. Associate in Business Administration"
                              value={item.courseDegree}
                              onChange={(e) => {
                                const list = [...formData.formalEducation];
                                list[idx].courseDegree = e.target.value;
                                setFormData({ ...formData, formalEducation: list });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                            />
                          </div>
                          <div className="sm:col-span-4">
                            <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Name of School &amp; Address</label>
                            <input
                              type="text"
                              placeholder="e.g. Palawan State University"
                              value={item.schoolNameAddress}
                              onChange={(e) => {
                                const list = [...formData.formalEducation];
                                list[idx].schoolNameAddress = e.target.value;
                                setFormData({ ...formData, formalEducation: list });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Inclusive Dates</label>
                            <input
                              type="text"
                              placeholder="e.g. 2012 - 2014"
                              value={item.inclusiveDates}
                              onChange={(e) => {
                                const list = [...formData.formalEducation];
                                list[idx].inclusiveDates = e.target.value;
                                setFormData({ ...formData, formalEducation: list });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                            />
                          </div>
                          <div className="sm:col-span-1 text-center pt-3">
                            <button
                              type="button"
                              onClick={() => handleRemoveFormalEdu(idx)}
                              className="p-1 text-slate-400 hover:text-rose-600"
                              title="Delete entry"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 2. Non-Formal Education */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="text-xs font-bold text-slate-800">2. Non-Formal Education (Trainings &amp; Seminars)</span>
                        <button
                          type="button"
                          onClick={handleAddNonFormalEdu}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-900 hover:text-blue-800"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Training / Seminar</span>
                        </button>
                      </div>
                      {formData.nonFormalEducation.length === 0 ? (
                        <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400 bg-slate-50/50">
                          No non-formal training or seminar added yet. Click &quot;Add Training / Seminar&quot; to include one.
                        </div>
                      ) : (
                        formData.nonFormalEducation.map((item, idx) => (
                          <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                            <div className="sm:col-span-5">
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Training Program</label>
                              <input
                                type="text"
                                placeholder="e.g. Advanced HR Leadership Seminar"
                                value={item.trainingTitle}
                                onChange={(e) => {
                                  const list = [...formData.nonFormalEducation];
                                  list[idx].trainingTitle = e.target.value;
                                  setFormData({ ...formData, nonFormalEducation: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div className="sm:col-span-4">
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Certificate Obtained</label>
                              <input
                                type="text"
                                placeholder="e.g. Certificate of Completion (PMAP)"
                                value={item.certificateTitle}
                                onChange={(e) => {
                                  const list = [...formData.nonFormalEducation];
                                  list[idx].certificateTitle = e.target.value;
                                  setFormData({ ...formData, nonFormalEducation: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Inclusive Dates</label>
                              <input
                                type="text"
                                placeholder="e.g. Oct 2021 (40 hrs)"
                                value={item.inclusiveDates}
                                onChange={(e) => {
                                  const list = [...formData.nonFormalEducation];
                                  list[idx].inclusiveDates = e.target.value;
                                  setFormData({ ...formData, nonFormalEducation: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div className="sm:col-span-1 text-center pt-3">
                              <button
                                type="button"
                                onClick={() => handleRemoveNonFormalEdu(idx)}
                                className="p-1 text-slate-400 hover:text-rose-600"
                                title="Delete entry"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* 3. Certification Exams */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="text-xs font-bold text-slate-800">3. Other Certification Examinations (CSC / TESDA / PRC)</span>
                        <button
                          type="button"
                          onClick={handleAddCertificationExam}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-900 hover:text-blue-800"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Certification Exam</span>
                        </button>
                      </div>
                      {formData.certificationExams.length === 0 ? (
                        <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400 bg-slate-50/50">
                          No certification examination added yet. Click &quot;Add Certification Exam&quot; to include one.
                        </div>
                      ) : (
                        formData.certificationExams.map((item, idx) => (
                          <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                            <div className="sm:col-span-4">
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Exam Title</label>
                              <input
                                type="text"
                                placeholder="e.g. Civil Service Professional"
                                value={item.examTitle}
                                onChange={(e) => {
                                  const list = [...formData.certificationExams];
                                  list[idx].examTitle = e.target.value;
                                  setFormData({ ...formData, certificationExams: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div className="sm:col-span-3">
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Certifying Agency</label>
                              <input
                                type="text"
                                placeholder="e.g. Civil Service Commission"
                                value={item.certifyingAgency}
                                onChange={(e) => {
                                  const list = [...formData.certificationExams];
                                  list[idx].certifyingAgency = e.target.value;
                                  setFormData({ ...formData, certificationExams: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Date Certified</label>
                              <input
                                type="text"
                                placeholder="e.g. March 2018"
                                value={item.dateCertified}
                                onChange={(e) => {
                                  const list = [...formData.certificationExams];
                                  list[idx].dateCertified = e.target.value;
                                  setFormData({ ...formData, certificationExams: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Rating</label>
                              <input
                                type="text"
                                placeholder="e.g. 84.50%"
                                value={item.rating}
                                onChange={(e) => {
                                  const list = [...formData.certificationExams];
                                  list[idx].rating = e.target.value;
                                  setFormData({ ...formData, certificationExams: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div className="sm:col-span-1 text-center pt-3">
                              <button
                                type="button"
                                onClick={() => handleRemoveCertificationExam(idx)}
                                className="p-1 text-slate-400 hover:text-rose-600"
                                title="Delete entry"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 3: WORK EXPERIENCE */}
                {step === 3 && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                      <div>
                        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-blue-900" />
                          <span>Section III. Paid Work and Other Experiences</span>
                        </h2>
                        <p className="text-xs text-slate-500">
                          Candidates must have an aggregate of five (5) years of industry experience.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddWorkExp}
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Employment Record</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {formData.workExperiences.map((w, idx) => (
                        <div key={idx} className="p-4 rounded-2xl border border-slate-300 bg-slate-50/60 space-y-3">
                          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                            <span className="text-xs font-bold text-slate-800">
                              Position #{idx + 1}: {w.designation || "Untitled Position"}
                            </span>
                            {formData.workExperiences.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveWorkExp(idx)}
                                className="text-rose-600 hover:text-rose-800 text-xs font-bold flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Position / Designation</label>
                              <input
                                type="text"
                                placeholder="e.g. Senior HR Specialist"
                                value={w.designation}
                                onChange={(e) => {
                                  const list = [...formData.workExperiences];
                                  list[idx].designation = e.target.value;
                                  setFormData({ ...formData, workExperiences: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">From (Month/Year)</label>
                              <input
                                type="text"
                                placeholder="e.g. 2019-06"
                                value={w.fromDate}
                                onChange={(e) => {
                                  const list = [...formData.workExperiences];
                                  list[idx].fromDate = e.target.value;
                                  setFormData({ ...formData, workExperiences: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">To (Month/Year or Present)</label>
                              <input
                                type="text"
                                placeholder="e.g. Present"
                                value={w.toDate}
                                onChange={(e) => {
                                  const list = [...formData.workExperiences];
                                  list[idx].toDate = e.target.value;
                                  setFormData({ ...formData, workExperiences: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Company Name and Address</label>
                              <input
                                type="text"
                                placeholder="e.g. Palawan Sustainable Ventures Corp., Puerto Princesa City"
                                value={w.companyNameAddress}
                                onChange={(e) => {
                                  const list = [...formData.workExperiences];
                                  list[idx].companyNameAddress = e.target.value;
                                  setFormData({ ...formData, workExperiences: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Terms/Status of Employment</label>
                              <input
                                type="text"
                                placeholder="e.g. Permanent Full-Time / Contractual / Casual"
                                value={w.employmentStatus}
                                onChange={(e) => {
                                  const list = [...formData.workExperiences];
                                  list[idx].employmentStatus = e.target.value;
                                  setFormData({ ...formData, workExperiences: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Name &amp; Designation of Immediate Supervisor</label>
                              <input
                                type="text"
                                placeholder="e.g. Engr. Roberto San Juan - Operations VP"
                                value={w.immediateSupervisor}
                                onChange={(e) => {
                                  const list = [...formData.workExperiences];
                                  list[idx].immediateSupervisor = e.target.value;
                                  setFormData({ ...formData, workExperiences: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Reason(s) for moving on to the next job</label>
                            <input
                              type="text"
                              placeholder="e.g. Career advancement, vertical promotion, relocation, or N/A (Current Employer)"
                              value={w.reasonForLeaving || ""}
                              onChange={(e) => {
                                const list = [...formData.workExperiences];
                                list[idx].reasonForLeaving = e.target.value;
                                setFormData({ ...formData, workExperiences: list });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Describe Actual Functions and Responsibilities in Position Occupied</label>
                            <textarea
                              rows={2}
                              placeholder="Detail your supervisory, planning, management, and operational responsibilities..."
                              value={w.actualFunctions}
                              onChange={(e) => {
                                const list = [...formData.workExperiences];
                                list[idx].actualFunctions = e.target.value;
                                setFormData({ ...formData, workExperiences: list });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white font-medium"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* In case of self-employment: 3 Reference Persons */}
                    <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
                      <div>
                        <h3 className="text-xs font-bold text-slate-800">
                          In case of self-employment, name three (3) reference persons:
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Please provide full names, designations/affiliations, and active contact numbers or addresses (leave blank if not self-employed).
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[0, 1, 2].map((refIdx) => (
                          <div key={refIdx}>
                            <label className="block text-[10px] font-bold text-slate-600 mb-0.5">
                              Reference Person #{refIdx + 1}
                            </label>
                            <input
                              type="text"
                              placeholder="Full Name, Title, Contact / Address"
                              value={formData.selfEmploymentReferences?.[refIdx] || ""}
                              onChange={(e) => {
                                const list = [...(formData.selfEmploymentReferences || ["", "", ""])];
                                list[refIdx] = e.target.value;
                                setFormData({ ...formData, selfEmploymentReferences: list });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4: HONORS, AWARDS & CREATIVE WORKS */}
                {step === 4 && (
                  <div className="space-y-8 animate-in fade-in duration-200">
                    <div className="border-b border-slate-200 pb-3">
                      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <Award className="w-4 h-4 text-blue-900" />
                        <span>Section IV, V &amp; VI. Honors, Creative Works &amp; Lifelong Learning</span>
                      </h2>
                      <p className="text-xs text-slate-500">
                        Academic, community, and work-related recognitions, creative accomplishments, and informal learning.
                      </p>
                    </div>

                    {/* SECTION IV: HONORS, AWARDS, AND CITATIONS RECEIVED */}
                    <div className="space-y-6">
                      <div className="bg-slate-100 p-3 rounded-xl border border-slate-200">
                        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                          Section IV. Honors, Awards, and Citations Received
                        </h3>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          Describe all awards received from schools, community and civic organizations, and citations for work excellence or outstanding accomplishments.
                        </p>
                      </div>

                      {/* 1. Academic Awards */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                          <span className="text-xs font-bold text-slate-800">1. Academic Awards</span>
                          <button
                            type="button"
                            onClick={() => handleAddAward("ACADEMIC")}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-900 hover:text-blue-800"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Academic Award</span>
                          </button>
                        </div>
                        {formData.awards.filter((a) => a.category === "ACADEMIC").length === 0 ? (
                          <p className="text-xs text-slate-400 italic p-3 border border-dashed border-slate-200 rounded-xl text-center">
                            No academic awards added. Click &quot;Add Academic Award&quot; if applicable.
                          </p>
                        ) : (
                          formData.awards.map((a, idx) => {
                            if (a.category !== "ACADEMIC") return null;
                            return (
                              <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                                <div className="sm:col-span-5">
                                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Award Conferred</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Academic Excellence Award"
                                    value={a.awardConferred}
                                    onChange={(e) => {
                                      const list = [...formData.awards];
                                      list[idx].awardConferred = e.target.value;
                                      setFormData({ ...formData, awards: list });
                                    }}
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                  />
                                </div>
                                <div className="sm:col-span-4">
                                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Name &amp; Address of Conferring Organization</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Palawan National High School"
                                    value={a.conferringOrg}
                                    onChange={(e) => {
                                      const list = [...formData.awards];
                                      list[idx].conferringOrg = e.target.value;
                                      setFormData({ ...formData, awards: list });
                                    }}
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                  />
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Date Awarded</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. March 2014"
                                    value={a.dateAwarded}
                                    onChange={(e) => {
                                      const list = [...formData.awards];
                                      list[idx].dateAwarded = e.target.value;
                                      setFormData({ ...formData, awards: list });
                                    }}
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                  />
                                </div>
                                <div className="sm:col-span-1 text-center pt-3">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveAward(idx)}
                                    className="p-1 text-slate-400 hover:text-rose-600"
                                    title="Delete award"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* 2. Community and Civic Awards */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                          <span className="text-xs font-bold text-slate-800">2. Community and Civic Organization Award / Citation</span>
                          <button
                            type="button"
                            onClick={() => handleAddAward("COMMUNITY")}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-900 hover:text-blue-800"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Community Award</span>
                          </button>
                        </div>
                        {formData.awards.filter((a) => a.category === "COMMUNITY").length === 0 ? (
                          <p className="text-xs text-slate-400 italic p-3 border border-dashed border-slate-200 rounded-xl text-center">
                            No community awards added. Click &quot;Add Community Award&quot; if applicable.
                          </p>
                        ) : (
                          formData.awards.map((a, idx) => {
                            if (a.category !== "COMMUNITY") return null;
                            return (
                              <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                                <div className="sm:col-span-5">
                                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Award / Citation Conferred</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Outstanding Volunteer Citation"
                                    value={a.awardConferred}
                                    onChange={(e) => {
                                      const list = [...formData.awards];
                                      list[idx].awardConferred = e.target.value;
                                      setFormData({ ...formData, awards: list });
                                    }}
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                  />
                                </div>
                                <div className="sm:col-span-4">
                                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Name &amp; Address of Conferring Organization</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. City Government of Puerto Princesa"
                                    value={a.conferringOrg}
                                    onChange={(e) => {
                                      const list = [...formData.awards];
                                      list[idx].conferringOrg = e.target.value;
                                      setFormData({ ...formData, awards: list });
                                    }}
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                  />
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Date Awarded</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. August 2019"
                                    value={a.dateAwarded}
                                    onChange={(e) => {
                                      const list = [...formData.awards];
                                      list[idx].dateAwarded = e.target.value;
                                      setFormData({ ...formData, awards: list });
                                    }}
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                  />
                                </div>
                                <div className="sm:col-span-1 text-center pt-3">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveAward(idx)}
                                    className="p-1 text-slate-400 hover:text-rose-600"
                                    title="Delete award"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* 3. Work-Related Awards */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                          <span className="text-xs font-bold text-slate-800">3. Work Related Award / Citation</span>
                          <button
                            type="button"
                            onClick={() => handleAddAward("WORK")}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-900 hover:text-blue-800"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Work Award</span>
                          </button>
                        </div>
                        {formData.awards.filter((a) => a.category === "WORK").length === 0 ? (
                          <p className="text-xs text-slate-400 italic p-3 border border-dashed border-slate-200 rounded-xl text-center">
                            No work awards added. Click &quot;Add Work Award&quot; if applicable.
                          </p>
                        ) : (
                          formData.awards.map((a, idx) => {
                            if (a.category !== "WORK") return null;
                            return (
                              <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                                <div className="sm:col-span-5">
                                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Award / Citation Conferred</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Employee Service Excellence Award"
                                    value={a.awardConferred}
                                    onChange={(e) => {
                                      const list = [...formData.awards];
                                      list[idx].awardConferred = e.target.value;
                                      setFormData({ ...formData, awards: list });
                                    }}
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                  />
                                </div>
                                <div className="sm:col-span-4">
                                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Name &amp; Address of Conferring Organization</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Palawan Sustainable Ventures Corp."
                                    value={a.conferringOrg}
                                    onChange={(e) => {
                                      const list = [...formData.awards];
                                      list[idx].conferringOrg = e.target.value;
                                      setFormData({ ...formData, awards: list });
                                    }}
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                  />
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Date Awarded</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. December 2023"
                                    value={a.dateAwarded}
                                    onChange={(e) => {
                                      const list = [...formData.awards];
                                      list[idx].dateAwarded = e.target.value;
                                      setFormData({ ...formData, awards: list });
                                    }}
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                                  />
                                </div>
                                <div className="sm:col-span-1 text-center pt-3">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveAward(idx)}
                                    className="p-1 text-slate-400 hover:text-rose-600"
                                    title="Delete award"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* SECTION V: CREATIVE WORKS AND SPECIAL ACCOMPLISHMENTS */}
                    <div className="space-y-4 pt-4 border-t border-slate-200">
                      <div className="bg-slate-100 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div>
                          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                            Section V. Creative Works and Special Accomplishments
                          </h3>
                          <p className="text-[11px] text-slate-600 mt-0.5">
                            Inventions, publications, writings, musical or visual arts, athletic/sports achievements, competitions and prizes.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleAddCreativeWork}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-900 hover:text-blue-800"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Creative Work</span>
                        </button>
                      </div>

                      {formData.creativeWorks.length === 0 ? (
                        <p className="text-xs text-slate-400 italic p-3 border border-dashed border-slate-200 rounded-xl text-center">
                          No creative works or special accomplishments added. Click &quot;Add Creative Work&quot; if applicable.
                        </p>
                      ) : (
                        formData.creativeWorks.map((cw, idx) => (
                          <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                            <div className="sm:col-span-5">
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Description of Creative Work</label>
                              <input
                                type="text"
                                placeholder="e.g. Standard Operating Procedures Manual for Municipal Logistics"
                                value={cw.description}
                                onChange={(e) => {
                                  const list = [...formData.creativeWorks];
                                  list[idx].description = e.target.value;
                                  setFormData({ ...formData, creativeWorks: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div className="sm:col-span-4">
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Publishing Agency / Attesting Association</label>
                              <input
                                type="text"
                                placeholder="e.g. Palawan Sustainable Ventures Corp. / Chamber of Commerce"
                                value={cw.publishingAgency}
                                onChange={(e) => {
                                  const list = [...formData.creativeWorks];
                                  list[idx].publishingAgency = e.target.value;
                                  setFormData({ ...formData, creativeWorks: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Date Accomplished</label>
                              <input
                                type="text"
                                placeholder="e.g. May 2022"
                                value={cw.dateAccomplished}
                                onChange={(e) => {
                                  const list = [...formData.creativeWorks];
                                  list[idx].dateAccomplished = e.target.value;
                                  setFormData({ ...formData, creativeWorks: list });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                              />
                            </div>
                            <div className="sm:col-span-1 text-center pt-3">
                              <button
                                type="button"
                                onClick={() => handleRemoveCreativeWork(idx)}
                                className="p-1 text-slate-400 hover:text-rose-600"
                                title="Delete entry"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* SECTION VI: LIFELONG LEARNING EXPERIENCE */}
                    <div className="space-y-4 pt-4 border-t border-slate-200">
                      <div className="bg-slate-100 p-3 rounded-xl border border-slate-200">
                        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                          Section VI. Lifelong Learning Experience
                        </h3>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          Indicate life experiences from which you derived meaningful learning, including unpaid volunteer work, special skills, and travel.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Hobbies / Leisure Activities (Leisure activities involving skill ratings or learning opportunities)
                          </label>
                          <textarea
                            rows={2}
                            placeholder="e.g. Community athletics, technical literature, photography..."
                            value={formData.hobbies}
                            onChange={(e) => setFormData({ ...formData, hobbies: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Special Skills (Skills related to the degree program applied for)
                          </label>
                          <textarea
                            rows={2}
                            placeholder="e.g. Budgeting, labor relations, public administration, project management..."
                            value={formData.specialSkills}
                            onChange={(e) => setFormData({ ...formData, specialSkills: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Work-Related Activities (OJT, apprenticeships, or projects beyond usual job description)
                          </label>
                          <textarea
                            rows={2}
                            placeholder="e.g. Assigned to spearhead regional supply chain logistics reorganization..."
                            value={formData.workRelatedActivities}
                            onChange={(e) => setFormData({ ...formData, workRelatedActivities: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Volunteer Activities (Activities demonstrating learning opportunities related to course)
                          </label>
                          <textarea
                            rows={2}
                            placeholder="e.g. Barangay youth council coordinator, disaster response team leader..."
                            value={formData.volunteerActivities}
                            onChange={(e) => setFormData({ ...formData, volunteerActivities: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Travels: Cite places visited, purpose of travel, and learning experience obtained
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Include write-up of nature of travel (employment, business, leisure) and what new learning was obtained that helped you grow..."
                          value={formData.travels}
                          onChange={(e) => setFormData({ ...formData, travels: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 5: ESSAY & OATH DECLARATION */}
                {step === 5 && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="border-b border-slate-200 pb-3">
                      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-blue-900" />
                        <span>Concluding Synthesis Essay, Declaration Under Oath &amp; Document Checklist</span>
                      </h2>
                      <p className="text-xs text-slate-500">
                        Final narrative synthesis and legal oath declaration under CHED Executive Order No. 330 regulations.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Concluding Synthesis Essay: To sum up, please write an essay on how attaining a degree contributes to your personal development, your community, your workplace, society, and country: <span className="text-rose-600">*</span>
                      </label>
                      <textarea
                        rows={5}
                        required
                        placeholder="Write your comprehensive synthesis essay..."
                        value={formData.synthesisEssay}
                        onChange={(e) => setFormData({ ...formData, synthesisEssay: e.target.value })}
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-300 bg-white font-medium leading-relaxed"
                      />
                    </div>

                    <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-4">
                      <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                        <ShieldCheck className="w-4 h-4 text-amber-600" />
                        <span>Section VII. Declaration Under Oath</span>
                      </div>

                      <p className="text-xs text-slate-700 italic leading-relaxed">
                        &ldquo;I declare under oath that, the foregoing claims and information I have disclosed are true and correct. Done in {formData.declarationLocation || "_________________"}, on this {new Date().getDate()} day of {new Date().toLocaleString("default", { month: "long" })}, {new Date().getFullYear()}. Discovery of any false claim in this application form will disqualify me from participating in the program.&rdquo;
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Execution Location (City/Municipality)</label>
                          <input
                            type="text"
                            placeholder="e.g. Puerto Princesa City"
                            value={formData.declarationLocation}
                            onChange={(e) => setFormData({ ...formData, declarationLocation: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Community Tax Certificate (CTC) No.</label>
                          <input
                            type="text"
                            placeholder="e.g. CTC-2026-0048192"
                            value={formData.ctcNumber}
                            onChange={(e) => setFormData({ ...formData, ctcNumber: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 mb-0.5">CTC Date Issued</label>
                          <input
                            type="date"
                            value={formData.ctcIssuedDate}
                            onChange={(e) => setFormData({ ...formData, ctcIssuedDate: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 mb-0.5">CTC Place Issued</label>
                          <input
                            type="text"
                            placeholder="e.g. Puerto Princesa City"
                            value={formData.ctcIssuedPlace}
                            onChange={(e) => setFormData({ ...formData, ctcIssuedPlace: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Official Document Checklist Callout */}
                    <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/50 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-blue-900 font-bold text-xs">
                          <FileText className="w-4 h-4 text-blue-800" />
                          <span>Checklist of Documents Required for Individual Applicants</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setStep(6)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-xs"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Documents Now (Section VI)</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        Please prepare digital scanned copies or two (2) sets of physical documents to be submitted to the PalSU ETEEAP Technical Secretariat:
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 mt-0.5 flex-shrink-0" />
                          <span>1x1 ID Picture (original copy, scanned pictures not accepted)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 mt-0.5 flex-shrink-0" />
                          <span>NSO / PSA Authenticated Birth Certificate</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 mt-0.5 flex-shrink-0" />
                          <span>Barangay Clearance, NBI Clearance, or Valid Philippine Passport</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 mt-0.5 flex-shrink-0" />
                          <span>Service Record or Certificate of Employment (COE) verifying &ge;5 years experience</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 mt-0.5 flex-shrink-0" />
                          <span>Most Recent Academic Record / High School or College Transcript &amp; Diploma</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 mt-0.5 flex-shrink-0" />
                          <span>Comprehensive Curriculum Vitae / Resume</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 mt-0.5 flex-shrink-0" />
                          <span>Certificates of Structured Trainings and Workshops completed</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 mt-0.5 flex-shrink-0" />
                          <span>Certificates of Proficiency in the discipline (TESDA, PRC, or Regulatory Body)</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* STEP 6: UPLOAD REQUIRED DOCUMENTS (10-POINT CHED CHECKLIST) */}
                {step === 6 && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="border-b border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                          <Upload className="w-4 h-4 text-blue-900" />
                          <span>Section VI. Upload Required Documents (10-Point CHED Checklist)</span>
                        </h2>
                        <p className="text-xs text-slate-500">
                          Upload your digital documentary evidence directly to expedite technical evaluation by the Admissions Secretariat.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-950 border border-blue-200">
                          {Object.keys(uploadedDocs).length} of {ETEEAP_10_REQUIREMENTS.length} Uploaded
                        </span>
                      </div>
                    </div>

                    {/* Instructions Banner */}
                    <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs space-y-1.5 text-amber-950">
                      <div className="flex items-center gap-1.5 font-bold">
                        <ShieldCheck className="w-4 h-4 text-amber-700" />
                        <span>CHED CMO No. 08, s. 2008 &amp; PalSU Accreditation Guidelines</span>
                      </div>
                      <p className="leading-relaxed text-slate-700">
                        Accepted formats: <strong>PDF, JPG, PNG, DOCX</strong> (maximum 25MB per file). You may upload files now before submitting your application or submit physical copies later. Files uploaded here are automatically routed to the Admissions Office Staff verification queue upon form submission.
                      </p>
                    </div>

                    {/* Requirements Upload Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {ETEEAP_10_REQUIREMENTS.map((req, idx) => {
                        const uploaded = uploadedDocs[req.type];
                        return (
                          <div
                            key={req.type}
                            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                              uploaded
                                ? "bg-emerald-50/40 border-emerald-300 shadow-2xs"
                                : "bg-white border-slate-200 hover:border-slate-300 shadow-2xs"
                            }`}
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-extrabold text-slate-900 leading-snug">
                                      {req.title}
                                    </span>
                                    {req.required && (
                                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 border border-rose-200">
                                        Required
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-500 leading-relaxed">
                                    {req.description}
                                  </p>
                                </div>
                                {uploaded ? (
                                  <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                    <Check className="w-3.5 h-3.5" />
                                  </span>
                                ) : (
                                  <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-[10px] font-bold shrink-0">
                                    {idx + 1}
                                  </span>
                                )}
                              </div>

                              {/* Uploaded File Info Card if Present */}
                              {uploaded && (
                                <div className="p-2.5 rounded-xl bg-white border border-emerald-200 flex items-center justify-between gap-2 text-xs">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <Paperclip className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    <span className="font-bold text-emerald-950 truncate text-[11px]">
                                      {uploaded.fileName}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveUploadedDoc(req.type)}
                                    className="text-slate-400 hover:text-rose-600 p-1 transition-colors"
                                    title="Remove this uploaded document"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Upload Action Button */}
                            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer transition-all shadow-xs hover:scale-102">
                                <Upload className="w-3.5 h-3.5" />
                                <span>{uploaded ? "Replace File" : "Upload Document"}</span>
                                <input
                                  type="file"
                                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      handleDocumentFileSelect(req.type, file);
                                    }
                                  }}
                                />
                              </label>

                              {uploaded ? (
                                <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                                  <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Ready to submit</span>
                                </span>
                              ) : (
                                <span className="text-[11px] text-slate-400 italic">
                                  PDF, PNG, JPG &le; 25MB
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Form Navigation Controls */}
                <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep(step - 1)}
                      className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous Section</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowPrintModal(true)}
                      className="px-4 py-2 rounded-xl border border-blue-300 text-blue-900 bg-blue-50 hover:bg-blue-100 text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5 text-blue-900" />
                      <span>Preview Printable Copy</span>
                    </button>

                    {step < 6 ? (
                      <button
                        type="button"
                        onClick={() => setStep(step + 1)}
                        className="px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
                      >
                        <span>{step === 5 ? "Proceed to Upload Documents" : "Continue"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black shadow-md transition-all hover:scale-105 flex items-center gap-2"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Registering Application & Documents...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                            <span>Submit Official Application Form</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

              </form>
            </div>
          )}

        </main>

        {/* Footer */}
        <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-200 bg-white">
          © 2026 Palawan State University • Expanded Tertiary Education Equivalency and Accreditation Program
        </footer>
      </div>

      {/* Printable Form Modal */}
      <PrintableApplicationModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        data={formData}
        applicantEmail={submittedUser?.email}
        submissionDate={submittedUser?.createdAt}
      />
    </div>
  );
}
