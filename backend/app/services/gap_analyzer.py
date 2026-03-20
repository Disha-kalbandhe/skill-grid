from __future__ import annotations

import logging
from typing import Any

from sentence_transformers import SentenceTransformer, util

from app.models.schemas import Priority, ProficiencyLevel, Skill, SkillGap

logger = logging.getLogger(__name__)

EMBEDDING_MODEL = SentenceTransformer("all-MiniLM-L6-v2")


def compute_skill_similarity(skill_a: str, skill_b: str) -> float:
    """Compute cosine similarity between two skill labels in the range [0, 1]."""
    if not skill_a or not skill_b:
        return 0.0

    try:
        embeddings = EMBEDDING_MODEL.encode([skill_a, skill_b], convert_to_tensor=True)
        score = float(util.cos_sim(embeddings[0], embeddings[1]).item())
        return max(0.0, min(1.0, score))
    except Exception:
        logger.exception("Failed to compute skill similarity")
        return 0.0


def map_proficiency_to_score(level: str) -> float:
    mapping = {
        "beginner": 0.25,
        "intermediate": 0.5,
        "advanced": 0.75,
        "expert": 1.0,
    }
    return mapping.get((level or "").strip().lower(), 0.25)


def _to_proficiency_level(raw_level: str) -> ProficiencyLevel:
    normalized = (raw_level or "").strip().lower()
    if normalized == ProficiencyLevel.EXPERT.value:
        return ProficiencyLevel.EXPERT
    if normalized == ProficiencyLevel.ADVANCED.value:
        return ProficiencyLevel.ADVANCED
    if normalized == ProficiencyLevel.INTERMEDIATE.value:
        return ProficiencyLevel.INTERMEDIATE
    return ProficiencyLevel.BEGINNER


def _to_priority(gap_score: float) -> Priority:
    if gap_score > 0.5:
        return Priority.HIGH
    if 0.25 <= gap_score <= 0.5:
        return Priority.MEDIUM
    return Priority.LOW


def _skill_from_required(required: dict[str, Any]) -> Skill:
    name = str(required.get("name", "Unknown Skill"))
    return Skill(
        id=str(required.get("id", name.lower().replace(" ", "-"))),
        name=name,
        category=str(required.get("category", "general")),
        proficiency_level=_to_proficiency_level(str(required.get("proficiency_level", "beginner"))),
        years_of_experience=required.get("years_of_experience"),
    )


def analyze_gaps(candidate_skills: list[dict], required_skills: list[dict]) -> list[SkillGap]:
    gaps: list[SkillGap] = []

    for required in required_skills:
        required_name = str(required.get("name", "")).strip()
        if not required_name:
            continue

        required_level = _to_proficiency_level(str(required.get("proficiency_level", "beginner")))
        required_score = map_proficiency_to_score(required_level.value)

        best_candidate: dict[str, Any] | None = None
        best_similarity = 0.0

        for candidate in candidate_skills:
            candidate_name = str(candidate.get("name", "")).strip()
            if not candidate_name:
                continue

            similarity = compute_skill_similarity(required_name, candidate_name)
            if similarity > best_similarity:
                best_similarity = similarity
                best_candidate = candidate

        if best_candidate is not None and best_similarity > 0.6:
            current_level = _to_proficiency_level(
                str(best_candidate.get("proficiency_level", "beginner"))
            )
            candidate_score = map_proficiency_to_score(current_level.value)
            gap_score = max(0.0, required_score - candidate_score)
        else:
            current_level = ProficiencyLevel.BEGINNER
            gap_score = required_score

        if gap_score < 0.1:
            continue

        gap = SkillGap(
            skill=_skill_from_required(required),
            current_level=current_level,
            required_level=required_level,
            gap_score=gap_score,
            priority=_to_priority(gap_score),
        )
        gaps.append(gap)

    gaps.sort(key=lambda item: item.gap_score, reverse=True)
    return gaps
