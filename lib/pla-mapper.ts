import type {
  ApplicationRequirement,
  AssessmentStatus,
  Course,
  SubjectAssessment,
  User,
} from "./types";

export interface PlaCourseSuggestion {
  courseId: string;
  courseCode: string;
  courseTitle: string;
  units: number;
  recommendedStatus: AssessmentStatus;
  confidenceScore: number;
  creditSource: "WORK_PORTFOLIO" | "PROFESSIONAL_CERT" | "PREVIOUS_TOR" | null;
  matchedKeywords: string[];
  matchedArtifacts: string[];
  suggestedBasis: string;
  suggestedGrade: string | null;
}

export interface PlaMappingSummary {
  studentId: string;
  studentName: string;
  programId: string | null;
  totalCoursesAnalyzed: number;
  alreadyEvaluatedCount: number;
  suggestedCreditedCount: number;
  suggestedToTakeCount: number;
  projectedCreditedUnits: number;
  verifiedArtifactsCount: number;
  yearsOfExperience: number;
  suggestions: PlaCourseSuggestion[];
}

const DOMAIN_CLUSTERS: Record<string, string[]> = {
  hrm: [
    "human resource", "hr", "recruitment", "hiring", "payroll", "compensation",
    "benefits", "labor", "employee", "training", "development", "organization",
    "organizational", "supervisor", "supervisory", "people", "staffing",
    "performance", "appraisal", "relations", "talent", "workforce", "admin",
  ],
  management: [
    "management", "manager", "operations", "leadership", "strategic", "business",
    "project", "planning", "governance", "ethics", "entrepreneurship", "office",
    "quality", "process", "policy", "administration", "logistics", "supply",
  ],
  finance: [
    "finance", "financial", "accounting", "audit", "budget", "tax", "taxation",
    "banking", "investment", "credit", "treasury", "cost", "bookkeeping", "capital",
  ],
  marketing: [
    "marketing", "sales", "brand", "advertising", "retail", "customer", "market",
    "digital", "promotion", "merchandising", "consumer", "distribution", "pricing",
  ],
  economics: [
    "economics", "economic", "macroeconomics", "microeconomics", "trade",
    "monetary", "fiscal", "development", "market", "statistics", "analytics",
  ],
  petroleum: [
    "petroleum", "drilling", "reservoir", "geology", "well", "production",
    "refining", "oil", "gas", "pipeline", "thermodynamics", "fluid", "safety",
    "engineering", "mechanics", "chemistry", "physics", "calculus", "cad",
  ],
  general: [
    "communication", "english", "writing", "computer", "information", "technology",
    "digital", "ethics", "mathematics", "statistics", "research", "law",
  ],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);
}

function extractApplicantProfileText(
  student: User,
  requirements: ApplicationRequirement[]
): { corpus: string; yearsOfExperience: number; verifiedTypes: Set<string>; hasTor: boolean; hasTrainings: boolean } {
  const parts: string[] = [student.department || ""];
  let yearsOfExperience = 5; // CHED EO 330 baseline for eligible applicants

  const appData = student.applicationData as Record<string, any> | null | undefined;
  if (appData && typeof appData === "object") {
    const pushVal = (v: unknown) => {
      if (typeof v === "string") parts.push(v);
      else if (Array.isArray(v)) v.forEach(pushVal);
      else if (v && typeof v === "object") Object.values(v).forEach(pushVal);
    };
    pushVal(appData);

    const rawYears =
      appData.yearsOfExperience ??
      appData.totalYearsExperience ??
      appData.workExperienceYears ??
      appData.experienceYears;
    if (typeof rawYears === "number" && Number.isFinite(rawYears)) {
      yearsOfExperience = rawYears;
    } else if (typeof rawYears === "string" && /^\d+/.test(rawYears.trim())) {
      yearsOfExperience = parseInt(rawYears.trim(), 10);
    }
  }

  const verifiedTypes = new Set<string>();
  for (const r of requirements) {
    if (r.documentName) parts.push(r.documentName);
    if (r.remarks) parts.push(r.remarks);
    if (r.status === "APPROVED") {
      verifiedTypes.add(r.documentType);
    }
  }

  return {
    corpus: parts.join(" ").toLowerCase(),
    yearsOfExperience,
    verifiedTypes,
    hasTor: verifiedTypes.has("TOR_DIPLOMA") || requirements.some((r) => r.documentType === "TOR_DIPLOMA"),
    hasTrainings:
      verifiedTypes.has("TRAININGS_SEMINARS") ||
      requirements.some((r) => r.documentType === "TRAININGS_SEMINARS"),
  };
}

/**
 * Deterministic Rule-Based Prior Learning Assessment (PLA) Competency Mapping Engine.
 * Matches an applicant's documented work experience, trainings, and verified CHED portfolio
 * artifacts against curriculum course descriptors to suggest CREDITED vs TO_TAKE equivalencies.
 */
export function generatePlaCompetencySuggestions(
  student: User,
  courses: Course[],
  requirements: ApplicationRequirement[],
  existingAssessments: SubjectAssessment[]
): PlaMappingSummary {
  const profile = extractApplicantProfileText(student, requirements);
  const corpusTokens = new Set(tokenize(profile.corpus));
  const existingMap = new Map(existingAssessments.map((a) => [a.courseId, a]));

  const suggestions: PlaCourseSuggestion[] = [];
  let alreadyEvaluatedCount = 0;

  for (const course of courses) {
    const existing = existingMap.get(course.id);
    if (existing && (existing.status === "CREDITED" || existing.status === "TO_TAKE")) {
      alreadyEvaluatedCount++;
      continue;
    }

    const titleTokens = tokenize(`${course.code} ${course.title}`);
    const directHits = titleTokens.filter((t) => corpusTokens.has(t));

    // Domain cluster inference
    const matchedClusters: string[] = [];
    const clusterKeywords: string[] = [];
    for (const [cluster, words] of Object.entries(DOMAIN_CLUSTERS)) {
      const courseInCluster = words.some((w) => course.title.toLowerCase().includes(w));
      if (!courseInCluster) continue;
      const applicantHits = words.filter((w) => profile.corpus.includes(w));
      if (applicantHits.length > 0) {
        matchedClusters.push(cluster.toUpperCase());
        clusterKeywords.push(...applicantHits.slice(0, 3));
      }
    }

    const matchedKeywords = Array.from(new Set([...directHits, ...clusterKeywords])).slice(0, 6);
    const matchedArtifacts: string[] = [];
    if (profile.verifiedTypes.has("COE_SERVICE_RECORD")) matchedArtifacts.push("Verified COE / Service Record");
    if (profile.verifiedTypes.has("PORTFOLIO_OF_EVIDENCE")) matchedArtifacts.push("Verified Portfolio of Evidence");
    if (profile.verifiedTypes.has("TRAININGS_SEMINARS")) matchedArtifacts.push("Verified Trainings & Seminars");
    if (profile.verifiedTypes.has("TOR_DIPLOMA")) matchedArtifacts.push("Verified Prior TOR / Diploma");
    if (profile.verifiedTypes.has("RESUME_CV")) matchedArtifacts.push("Verified Curriculum Vitae");

    // Compute deterministic confidence score (0-100)
    let score = 20;
    score += Math.min(36, directHits.length * 14);
    score += Math.min(24, matchedClusters.length * 15);
    if (profile.yearsOfExperience >= 5) score += 10;
    if (profile.yearsOfExperience >= 8) score += 5;
    if (profile.verifiedTypes.has("COE_SERVICE_RECORD")) score += 8;
    if (profile.verifiedTypes.has("PORTFOLIO_OF_EVIDENCE")) score += 7;
    if (profile.verifiedTypes.has("TRAININGS_SEMINARS")) score += 5;

    // General education / foundational courses often map via prior TOR
    const isGenEd = /^(GE|GEC|PE|NSTP|PATHFIT)/i.test(course.code.trim());
    if (isGenEd && profile.hasTor) {
      score += 22;
      if (!matchedArtifacts.includes("Verified Prior TOR / Diploma")) {
        matchedArtifacts.push("Prior Academic TOR / Diploma");
      }
    }

    const confidenceScore = Math.min(98, Math.max(15, score));
    const recommendCredit = confidenceScore >= 65 && (matchedKeywords.length > 0 || (isGenEd && profile.hasTor));

    let creditSource: PlaCourseSuggestion["creditSource"] = null;
    if (recommendCredit) {
      if (isGenEd && profile.hasTor) creditSource = "PREVIOUS_TOR";
      else if (profile.hasTrainings && matchedKeywords.some((k) => k.includes("train") || k.includes("cert"))) {
        creditSource = "PROFESSIONAL_CERT";
      } else {
        creditSource = "WORK_PORTFOLIO";
      }
    }

    const evidenceList =
      matchedArtifacts.length > 0 ? matchedArtifacts.slice(0, 2).join(" & ") : "applicant portfolio records";
    const keywordSnippet =
      matchedKeywords.length > 0 ? matchedKeywords.slice(0, 3).join(", ") : course.title;

    const suggestedBasis = recommendCredit
      ? `Rule-based PLA match (${confidenceScore}%): ${profile.yearsOfExperience}+ yrs documented experience (${keywordSnippet}) corroborated by ${evidenceList} aligns with ${course.code} outcomes.`
      : `Insufficient direct workplace or TOR evidence (${confidenceScore}% match) for ${course.code}; recommended to take via ETEEAP modular instruction.`;

    const suggestedGrade = recommendCredit
      ? confidenceScore >= 85
        ? "1.50"
        : confidenceScore >= 75
          ? "1.75"
          : "2.00"
      : null;

    suggestions.push({
      courseId: course.id,
      courseCode: course.code,
      courseTitle: course.title,
      units: course.units,
      recommendedStatus: recommendCredit ? "CREDITED" : "TO_TAKE",
      confidenceScore,
      creditSource,
      matchedKeywords,
      matchedArtifacts,
      suggestedBasis,
      suggestedGrade,
    });
  }

  suggestions.sort((a, b) => b.confidenceScore - a.confidenceScore);

  const suggestedCredited = suggestions.filter((s) => s.recommendedStatus === "CREDITED");
  const projectedCreditedUnits = suggestedCredited.reduce((sum, s) => sum + s.units, 0);

  return {
    studentId: student.id,
    studentName: student.name,
    programId: student.programId || null,
    totalCoursesAnalyzed: suggestions.length,
    alreadyEvaluatedCount,
    suggestedCreditedCount: suggestedCredited.length,
    suggestedToTakeCount: suggestions.length - suggestedCredited.length,
    projectedCreditedUnits,
    verifiedArtifactsCount: profile.verifiedTypes.size,
    yearsOfExperience: profile.yearsOfExperience,
    suggestions,
  };
}
