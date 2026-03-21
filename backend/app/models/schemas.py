from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Any, List, Literal, Optional
from uuid import UUID, uuid4

from pydantic import BaseModel, ConfigDict, Field


class ProficiencyLevel(str, Enum):
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"
    EXPERT = "expert"


class Priority(str, Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class ModuleType(str, Enum):
    VIDEO = "video"
    ARTICLE = "article"
    PROJECT = "project"
    QUIZ = "quiz"
    WORKSHOP = "workshop"


class Skill(BaseModel):
    model_config = ConfigDict(use_enum_values=True)

    id: str
    name: str
    category: str
    proficiency_level: ProficiencyLevel
    years_of_experience: Optional[float] = None


class SkillGap(BaseModel):
    model_config = ConfigDict(use_enum_values=True)

    skill: Skill
    current_level: ProficiencyLevel
    required_level: ProficiencyLevel
    gap_score: float = Field(ge=0.0, le=1.0)
    priority: Priority


class LearningModule(BaseModel):
    model_config = ConfigDict(use_enum_values=True)

    id: UUID = Field(default_factory=uuid4)
    title: str
    description: str
    duration_hours: float
    skills_covered: list[Skill]
    prerequisites: list[str]
    resource_url: Optional[str] = None
    module_type: ModuleType


class CompatibilityBreakdown(BaseModel):
    overall_score: float = Field(ge=0.0, le=100.0)
    strong_matches: List[str] = Field(default_factory=list)
    partial_matches: List[str] = Field(default_factory=list)
    missing_skills: List[str] = Field(default_factory=list)
    readiness_label: Literal[
        "Strong Match",
        "Good Fit",
        "Needs Work",
        "Major Gap",
    ]
    readiness_color: Literal["emerald", "indigo", "amber", "red"]


class LearningPathway(BaseModel):
    model_config = ConfigDict(use_enum_values=True)

    session_id: UUID
    candidate_name: str
    target_role: str
    skill_gaps: list[SkillGap]
    modules: list[LearningModule]
    estimated_total_hours: float
    reasoning_trace: list[str]
    compatibility_score: float = Field(default=0.0, ge=0.0, le=100.0)
    matched_skills: List[str] = Field(default_factory=list)
    missing_skills: List[str] = Field(default_factory=list)
    total_required_skills: int = Field(default=0, ge=0)
    compatibility_breakdown: dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class AnalysisResponse(BaseModel):
    model_config = ConfigDict(use_enum_values=True)

    success: bool
    pathway: Optional[LearningPathway] = None
    error: Optional[str] = None
