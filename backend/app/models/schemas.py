from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Optional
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


class LearningPathway(BaseModel):
    model_config = ConfigDict(use_enum_values=True)

    session_id: UUID
    candidate_name: str
    target_role: str
    skill_gaps: list[SkillGap]
    modules: list[LearningModule]
    estimated_total_hours: float
    reasoning_trace: list[str]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class AnalysisResponse(BaseModel):
    model_config = ConfigDict(use_enum_values=True)

    success: bool
    pathway: Optional[LearningPathway] = None
    error: Optional[str] = None
