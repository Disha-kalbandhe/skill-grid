from __future__ import annotations

from typing import Any

from dotenv import load_dotenv
from langchain_core.output_parsers import JsonOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq

load_dotenv()

llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.1)


def _safe_invoke_json(
    system_prompt: str,
    human_prompt: str,
    variables: dict[str, Any],
    fallback: Any,
) -> Any:
    """Run an LLM JSON chain and return fallback on any parsing/runtime failure."""
    parser = JsonOutputParser()
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", system_prompt),
            (
                "human",
                "{human_prompt}\n\nReturn strict JSON only.\n{format_instructions}",
            ),
        ]
    )

    chain = prompt | llm | parser

    try:
        payload = {
            "human_prompt": human_prompt.format(**variables),
            "format_instructions": parser.get_format_instructions(),
        }
        return chain.invoke(payload)
    except Exception:
        return fallback


def extract_skills_from_resume(resume_text: str) -> dict[str, Any]:
    fallback = {
        "candidate_name": "",
        "skills": [],
        "total_experience_years": 0,
        "current_role": "",
    }

    if not resume_text or not resume_text.strip():
        return fallback

    system_prompt = (
        "You are an expert HR analyst extracting candidate skills from resume text. "
        "Normalize skill naming, infer likely categories, and keep output factual."
    )

    human_prompt = """
Analyze the resume and extract structured profile data.

Resume text:
{resume_text}

Expected JSON shape:
{
  "candidate_name": "string",
  "skills": [
    {
      "name": "string",
      "category": "string",
      "proficiency_level": "beginner|intermediate|advanced|expert",
      "years_of_experience": number
    }
  ],
  "total_experience_years": number,
  "current_role": "string"
}
"""

    result = _safe_invoke_json(
        system_prompt=system_prompt,
        human_prompt=human_prompt,
        variables={"resume_text": resume_text},
        fallback=fallback,
    )
    return result if isinstance(result, dict) else fallback


def extract_requirements_from_jd(jd_text: str) -> dict[str, Any]:
    fallback = {
        "job_title": "",
        "required_skills": [],
        "nice_to_have_skills": [],
    }

    if not jd_text or not jd_text.strip():
        return fallback

    system_prompt = (
        "You are an expert technical recruiter extracting requirements from job descriptions. "
        "Identify hard requirements vs optional preferences accurately."
    )

    human_prompt = """
Extract role requirements from this job description:

{jd_text}

Expected JSON shape:
{
  "job_title": "string",
  "required_skills": [
    {
      "name": "string",
      "proficiency_level": "beginner|intermediate|advanced|expert",
      "is_mandatory": true
    }
  ],
  "nice_to_have_skills": ["string"]
}
"""

    result = _safe_invoke_json(
        system_prompt=system_prompt,
        human_prompt=human_prompt,
        variables={"jd_text": jd_text},
        fallback=fallback,
    )
    return result if isinstance(result, dict) else fallback


def generate_learning_modules(skill_gaps: list[dict[str, Any]], target_role: str) -> list[dict[str, Any]]:
    fallback: list[dict[str, Any]] = []

    if not skill_gaps:
        return fallback

    system_prompt = (
        "You are a senior L&D architect designing practical learning pathways for corporate onboarding. "
        "Prefer trusted learning sources and realistic sequencing."
    )

    human_prompt = """
Generate learning modules for target role: {target_role}
Based on these skill gaps:
{skill_gaps}

Return a JSON array where each item follows:
{
  "title": "string",
  "description": "string",
  "duration_hours": number,
  "skills_covered": ["string"],
  "prerequisites": ["string"],
  "resource_url": "string",
  "module_type": "video|article|project|quiz|workshop"
}

Requirements:
- Suggest real-looking resources from Coursera, Udemy, or YouTube where possible.
- Keep modules actionable and role-relevant.
"""

    result = _safe_invoke_json(
        system_prompt=system_prompt,
        human_prompt=human_prompt,
        variables={"target_role": target_role, "skill_gaps": skill_gaps},
        fallback=fallback,
    )

    return result if isinstance(result, list) else fallback


def generate_reasoning_trace(
    skill_gaps: list[dict[str, Any]],
    modules: list[dict[str, Any]],
    target_role: str,
) -> list[str]:
    fallback: list[str] = []

    if not skill_gaps or not modules:
        return fallback

    system_prompt = (
        "You are an AI learning strategist explaining recommendations to HR leaders. "
        "Think through the evidence internally, then output concise, specific final statements only."
    )

    human_prompt = """
Given target role {target_role}, skill gaps {skill_gaps}, and recommended modules {modules},
produce 5-7 reasoning statements that explain why each module cluster was chosen.

Constraints:
- Each statement must explicitly reference the relevant skill gaps.
- Focus on practical onboarding impact and sequencing.
- Return a JSON array of strings only.
"""

    result = _safe_invoke_json(
        system_prompt=system_prompt,
        human_prompt=human_prompt,
        variables={
            "target_role": target_role,
            "skill_gaps": skill_gaps,
            "modules": modules,
        },
        fallback=fallback,
    )

    if not isinstance(result, list):
        return fallback

    return [item for item in result if isinstance(item, str)]
