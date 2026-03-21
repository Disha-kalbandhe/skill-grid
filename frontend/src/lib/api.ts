import axios, { type AxiosError } from "axios";

import type { AnalysisResponse, LearningPathway } from "@/types";

type BackendSkill = {
  id: string;
  name: string;
  category: string;
  proficiency_level: "beginner" | "intermediate" | "advanced" | "expert";
  years_of_experience: number | null;
};

type BackendSkillGap = {
  skill: BackendSkill;
  current_level: "beginner" | "intermediate" | "advanced" | "expert";
  required_level: "beginner" | "intermediate" | "advanced" | "expert";
  gap_score: number;
  priority: "high" | "medium" | "low";
};

type BackendLearningModule = {
  id: string;
  title: string;
  description: string;
  duration_hours: number;
  skills_covered: BackendSkill[];
  prerequisites: string[];
  resource_url: string | null;
  module_type: "video" | "article" | "project" | "quiz";
};

type BackendLearningPathway = {
  session_id: string;
  candidate_name: string;
  target_role: string;
  skill_gaps: BackendSkillGap[];
  modules: BackendLearningModule[];
  estimated_total_hours: number;
  reasoning_trace: string[];
  compatibility_score?: number;
  matched_skills?: string[];
  missing_skills?: string[];
  total_required_skills?: number;
  created_at: string;
};

type BackendAnalysisResponse = {
  success: boolean;
  pathway?: BackendLearningPathway;
  error?: string;
};

function mapPathway(pathway: BackendLearningPathway): LearningPathway {
  return {
    sessionId: pathway.session_id,
    candidateName: pathway.candidate_name,
    targetRole: pathway.target_role,
    skillGaps: pathway.skill_gaps.map((gap) => ({
      skill: {
        id: gap.skill.id,
        name: gap.skill.name,
        category: gap.skill.category,
        proficiencyLevel: gap.skill.proficiency_level,
        yearsOfExperience: gap.skill.years_of_experience ?? 0,
      },
      currentLevel: gap.current_level,
      requiredLevel: gap.required_level,
      gapScore: gap.gap_score,
      priority: gap.priority,
    })),
    modules: pathway.modules.map((module) => ({
      id: module.id,
      title: module.title,
      description: module.description,
      duration: module.duration_hours,
      skillsCovered: module.skills_covered.map((skill) => ({
        id: skill.id,
        name: skill.name,
        category: skill.category,
        proficiencyLevel: skill.proficiency_level,
        yearsOfExperience: skill.years_of_experience ?? 0,
      })),
      prerequisites: module.prerequisites,
      resourceUrl: module.resource_url ?? "",
      moduleType: module.module_type,
    })),
    estimatedDuration: pathway.estimated_total_hours,
    reasoningTrace: pathway.reasoning_trace,
    compatibility_score: pathway.compatibility_score ?? 0,
    matched_skills: pathway.matched_skills ?? [],
    missing_skills: pathway.missing_skills ?? [],
    total_required_skills: pathway.total_required_skills ?? 0,
    createdAt: pathway.created_at,
  };
}

const DEFAULT_PROD_API_URL = "https://skillgrid-backend-g7t6.onrender.com";

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
const isLoopbackApiUrl =
  !!configuredApiUrl && /localhost|127\.0\.0\.1/i.test(configuredApiUrl);
const isHttpApiUrl = !!configuredApiUrl && /^http:\/\//i.test(configuredApiUrl);

const resolvedApiBaseUrl =
  process.env.NODE_ENV === "development"
    ? configuredApiUrl || "http://localhost:8000"
    : configuredApiUrl && !isLoopbackApiUrl && !isHttpApiUrl
      ? configuredApiUrl
      : DEFAULT_PROD_API_URL;

const api = axios.create({
  baseURL: resolvedApiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; error?: string }>) => {
    const message =
      error.response?.data?.message ??
      error.response?.data?.error ??
      error.message ??
      "Something went wrong while calling the API.";

    return Promise.reject(new Error(message));
  },
);

export async function analyzeDocuments(
  resumeFile: File,
  jdFile?: File,
  jdText?: string,
): Promise<AnalysisResponse> {
  const formData = new FormData();
  formData.append("resume_file", resumeFile);

  if (jdFile) {
    formData.append("jd_file", jdFile);
  }

  if (jdText) {
    formData.append("jd_text", jdText);
  }

  const { data } = await api.post<BackendAnalysisResponse>(
    "/api/analyze",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  if (!data.success) {
    throw new Error(data.error ?? "Analysis failed.");
  }

  if (!data.pathway) {
    throw new Error("Analysis completed but no pathway was returned.");
  }

  return {
    success: true,
    pathway: mapPathway(data.pathway),
  };
}

export async function getPathway(sessionId: string): Promise<LearningPathway> {
  const { data } = await api.get<BackendLearningPathway>(
    `/api/pathway/${sessionId}`,
  );
  return mapPathway(data);
}

export async function healthCheck(): Promise<{ status: string }> {
  const { data } = await api.get<{ status: string }>("/health");
  return data;
}

export default api;
