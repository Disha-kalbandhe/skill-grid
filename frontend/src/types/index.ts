export type ProficiencyLevel =
  | "beginner"
  | "intermediate"
  | "advanced"
  | "expert";

export type PriorityLevel = "high" | "medium" | "low";

export type ModuleType = "video" | "article" | "project" | "quiz";

export interface Skill {
  id: string;
  name: string;
  category: string;
  proficiencyLevel: ProficiencyLevel;
  yearsOfExperience: number;
}

export interface SkillGap {
  skill: Skill;
  currentLevel: ProficiencyLevel;
  requiredLevel: ProficiencyLevel;
  gapScore: number;
  priority: PriorityLevel;
}

export interface LearningModule {
  id: string;
  title: string;
  description: string;
  duration: number;
  skillsCovered: Skill[];
  prerequisites: string[];
  resourceUrl: string;
  moduleType: ModuleType;
}

export interface LearningPathway {
  sessionId: string;
  candidateName: string;
  targetRole: string;
  skillGaps: SkillGap[];
  modules: LearningModule[];
  estimatedDuration: number;
  reasoningTrace: string[];
  compatibility_score?: number;
  matched_skills?: string[];
  missing_skills?: string[];
  total_required_skills?: number;
  createdAt: string;
}

export interface AnalysisRequest {
  resumeFile: File;
  jdFile?: File;
  jdText?: string;
}

export interface AnalysisResponse {
  success: boolean;
  pathway: LearningPathway;
  error?: string;
}
