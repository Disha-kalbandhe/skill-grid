from __future__ import annotations

import logging
from typing import Any
from uuid import uuid4

from app.models.schemas import LearningModule, LearningPathway, ModuleType, SkillGap
from app.models.skill_graph import build_skill_graph, get_topological_learning_order
from app.services import gap_analyzer, llm_service

logger = logging.getLogger(__name__)


def _module_type_from_text(raw_value: str) -> ModuleType:
    normalized = (raw_value or "").strip().lower()
    if normalized == ModuleType.ARTICLE.value:
        return ModuleType.ARTICLE
    if normalized == ModuleType.PROJECT.value:
        return ModuleType.PROJECT
    if normalized == ModuleType.QUIZ.value:
        return ModuleType.QUIZ
    if normalized == ModuleType.WORKSHOP.value:
        return ModuleType.WORKSHOP
    return ModuleType.VIDEO


def _order_gaps_by_graph(skill_gaps: list[SkillGap]) -> list[SkillGap]:
    graph = build_skill_graph(skill_gaps)
    learning_order = get_topological_learning_order(graph, skill_gaps)

    gap_lookup = {gap.skill.name: gap for gap in skill_gaps}
    ordered = [gap_lookup[name] for name in learning_order if name in gap_lookup]

    # Preserve any gaps not represented by graph ordering.
    remaining = [gap for gap in skill_gaps if gap.skill.name not in set(learning_order)]
    ordered.extend(sorted(remaining, key=lambda item: item.gap_score, reverse=True))
    return ordered


def _build_basic_modules_from_gaps(skill_gaps: list[SkillGap], target_role: str) -> list[LearningModule]:
    fallback_modules: list[LearningModule] = []

    for gap in skill_gaps:
        fallback_modules.append(
            LearningModule(
                title=f"{gap.skill.name} Foundations for {target_role}",
                description=(
                    f"Bridge the {gap.skill.name} gap from {gap.current_level} "
                    f"to {gap.required_level} with guided practice."
                ),
                duration_hours=max(2.0, round(gap.gap_score * 12, 1)),
                skills_covered=[gap.skill],
                prerequisites=[],
                resource_url=None,
                module_type=ModuleType.ARTICLE,
            )
        )

    return fallback_modules


def _build_llm_failure_modules(skill_gaps: list[SkillGap]) -> list[LearningModule]:
    fallback_modules: list[LearningModule] = []

    for gap in skill_gaps[:5]:
        required_level = (
            gap.required_level.value
            if hasattr(gap.required_level, "value")
            else str(gap.required_level)
        )
        is_high_priority = str(gap.priority).lower() == "high"
        search_query = gap.skill.name.replace(" ", "+")

        fallback_modules.append(
            LearningModule(
                title=f"Learn {gap.skill.name}",
                description=(
                    f"Build {required_level} proficiency in {gap.skill.name} "
                    "to meet role requirements"
                ),
                duration_hours=10.0 if is_high_priority else 5.0,
                skills_covered=[gap.skill],
                prerequisites=[],
                resource_url=f"https://www.coursera.org/search?query={search_query}",
                module_type=ModuleType.ARTICLE,
            )
        )

    return fallback_modules


def _parse_llm_modules(
    llm_modules: list[dict],
    ordered_skill_gaps: list[SkillGap],
    target_role: str,
) -> list[LearningModule]:
    if not llm_modules:
        return _build_basic_modules_from_gaps(ordered_skill_gaps, target_role)

    skill_index = {gap.skill.name.lower(): gap.skill for gap in ordered_skill_gaps}
    parsed_modules: list[LearningModule] = []

    for item in llm_modules:
        if not isinstance(item, dict):
            continue

        covered_names = item.get("skills_covered", [])
        covered_skills = []
        if isinstance(covered_names, list):
            for name in covered_names:
                skill = skill_index.get(str(name).strip().lower())
                if skill:
                    covered_skills.append(skill)

        if not covered_skills and ordered_skill_gaps:
            covered_skills = [ordered_skill_gaps[0].skill]

        parsed_modules.append(
            LearningModule(
                title=str(item.get("title", "Targeted Upskilling Module")),
                description=str(item.get("description", "Structured learning module")),
                duration_hours=float(item.get("duration_hours", 4.0) or 4.0),
                skills_covered=covered_skills,
                prerequisites=[str(value) for value in item.get("prerequisites", []) if str(value).strip()],
                resource_url=(
                    str(item.get("resource_url")) if item.get("resource_url") else None
                ),
                module_type=_module_type_from_text(str(item.get("module_type", "video"))),
            )
        )

    if not parsed_modules:
        return _build_basic_modules_from_gaps(ordered_skill_gaps, target_role)

    return parsed_modules


def generate_adaptive_pathway(
    candidate_data: dict[str, Any],
    jd_data: dict[str, Any],
    target_role: str,
) -> LearningPathway:
    print(f"Extracted candidate skills: {candidate_data}")
    print(f"Extracted JD requirements: {jd_data}")

    candidate_skills = candidate_data.get("skills", [])
    required_skills = jd_data.get("required_skills", [])

    if not candidate_skills:
        raise ValueError("Resume skill extraction returned empty - check LLM response")
    if not required_skills:
        raise ValueError("JD skill extraction returned empty - check LLM response")

    actual_candidate_name = candidate_data.get("candidate_name", "Candidate")
    actual_target_role = jd_data.get("job_title", target_role) or target_role

    raw_gaps = gap_analyzer.analyze_gaps(candidate_skills, required_skills)
    filtered_gaps = [gap for gap in raw_gaps if gap.gap_score > 0.05]
    ordered_gaps = _order_gaps_by_graph(filtered_gaps)

    ordered_gap_payload = [
        {
            "skill": gap.skill.name,
            "category": gap.skill.category,
            "current_level": str(gap.current_level),
            "required_level": str(gap.required_level),
            "gap_score": gap.gap_score,
            "priority": str(gap.priority),
        }
        for gap in ordered_gaps
    ]

    try:
        llm_module_payload = llm_service.generate_learning_modules(
            skill_gaps=ordered_gap_payload,
            target_role=actual_target_role,
        )
        modules = _parse_llm_modules(llm_module_payload, ordered_gaps, actual_target_role)

        module_payload_for_trace = [
            {
                "title": module.title,
                "skills_covered": [skill.name for skill in module.skills_covered],
                "duration_hours": module.duration_hours,
                "module_type": str(module.module_type),
            }
            for module in modules
        ]

        reasoning_trace = llm_service.generate_reasoning_trace(
            skill_gaps=ordered_gap_payload,
            modules=module_payload_for_trace,
            target_role=actual_target_role,
        )
    except Exception:
        logger.exception("LLM module generation failed; using deterministic fallback modules")
        modules = _build_llm_failure_modules(ordered_gaps)
        reasoning_trace = [
            "Fallback modules were generated from skill gaps due to temporary AI module generation issues."
        ]

    if not reasoning_trace:
        reasoning_trace = [
            f"Prioritized {gap.skill.name} because the gap score is {gap.gap_score:.2f} and impacts {actual_target_role}."
            for gap in ordered_gaps[:7]
        ]

    estimated_total_hours = sum(module.duration_hours for module in modules)

    return LearningPathway(
        session_id=uuid4(),
        candidate_name=actual_candidate_name,
        target_role=actual_target_role,
        skill_gaps=ordered_gaps,
        modules=modules,
        estimated_total_hours=estimated_total_hours,
        reasoning_trace=reasoning_trace,
    )
