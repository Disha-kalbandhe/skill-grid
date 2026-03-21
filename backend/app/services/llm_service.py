from __future__ import annotations

import json
import os
import re
from typing import Any

from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq

load_dotenv()

PRIMARY_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
FALLBACK_MODEL = os.getenv("GROQ_FALLBACK_MODEL", "llama-3.1-8b-instant")

llm = ChatGroq(model=PRIMARY_MODEL, temperature=0.1)
fallback_llm = (
    ChatGroq(model=FALLBACK_MODEL, temperature=0.1)
    if FALLBACK_MODEL and FALLBACK_MODEL != PRIMARY_MODEL
    else None
)


def _is_rate_limited_error(message: str) -> bool:
    lowered = (message or "").lower()
    return (
        "rate limit" in lowered
        or "rate_limit_exceeded" in lowered
        or "tokens per day" in lowered
        or "429" in lowered
    )


def _friendly_rate_limit_message(raw_message: str) -> str:
    wait_match = re.search(r"try again in\s+([^\.,]+)", raw_message, flags=re.IGNORECASE)
    wait_hint = f" Try again in {wait_match.group(1).strip()}." if wait_match else ""
    return (
        "Groq API daily token limit reached for the selected model."
        f"{wait_hint}"
        " You can wait for reset, switch to a smaller model, or upgrade your Groq plan."
    )


def clean_llm_json(raw: str) -> str:
    """Normalize raw LLM text into a likely valid JSON payload."""
    cleaned = raw.strip()
    cleaned = cleaned.replace("```json", "").replace("```JSON", "").replace("```", "")

    first_obj = cleaned.find("{")
    first_arr = cleaned.find("[")
    starts = [idx for idx in (first_obj, first_arr) if idx != -1]
    start_idx = min(starts) if starts else -1

    last_obj = cleaned.rfind("}")
    last_arr = cleaned.rfind("]")
    end_idx = max(last_obj, last_arr)

    if start_idx != -1 and end_idx != -1 and end_idx >= start_idx:
        cleaned = cleaned[start_idx : end_idx + 1]

    return cleaned.strip()


def _render_human_prompt(template: str, variables: dict[str, Any]) -> str:
    """Safely replace known placeholders without interpreting JSON braces."""
    rendered = template
    for key, value in variables.items():
        placeholder = "{" + key + "}"
        if isinstance(value, (dict, list)):
            value_text = json.dumps(value, ensure_ascii=False, indent=2)
        else:
            value_text = str(value)
        rendered = rendered.replace(placeholder, value_text)
    return rendered


def _invoke_raw_content(system_prompt: str, human_prompt: str, variables: dict[str, Any]) -> str:
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", "{system_prompt}"),
            ("human", "{human_prompt}"),
        ]
    )
    payload = {
        "system_prompt": system_prompt,
        "human_prompt": _render_human_prompt(human_prompt, variables),
    }

    def _invoke_with(model: ChatGroq) -> str:
        chain = prompt | model
        response = chain.invoke(payload)
        content = response.content
        if isinstance(content, str):
            return content
        if isinstance(content, list):
            return "".join(str(item) for item in content)
        return str(content)

    try:
        return _invoke_with(llm)
    except Exception as primary_exc:
        primary_message = str(primary_exc)
        if fallback_llm is not None and _is_rate_limited_error(primary_message):
            try:
                print(
                    f"Primary Groq model '{PRIMARY_MODEL}' rate-limited. Retrying with fallback '{FALLBACK_MODEL}'."
                )
                return _invoke_with(fallback_llm)
            except Exception as fallback_exc:
                fallback_message = str(fallback_exc)
                if _is_rate_limited_error(fallback_message):
                    raise ValueError(_friendly_rate_limit_message(fallback_message)) from fallback_exc
                raise

        if _is_rate_limited_error(primary_message):
            raise ValueError(_friendly_rate_limit_message(primary_message)) from primary_exc
        raise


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
        "Normalize skill naming, infer likely categories, and keep output factual. "
        "You MUST respond with ONLY valid JSON, no markdown, no code blocks, no explanation. "
        "Start your response with { and end with }"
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

    print("extract_skills_from_resume: invoking LLM")
    raw = _invoke_raw_content(
        system_prompt=system_prompt,
        human_prompt=human_prompt,
        variables={"resume_text": resume_text},
    )

    try:
        cleaned = clean_llm_json(raw)
        result = json.loads(cleaned)
        if not isinstance(result, dict):
            raise ValueError("Expected JSON object for resume extraction output.")
        print("extract_skills_from_resume: JSON parse succeeded")
        return result
    except Exception as exc:
        print("extract_skills_from_resume: JSON parse failed")
        print("LLM RAW OUTPUT:", raw)
        raise ValueError("extract_skills_from_resume failed to parse valid JSON.") from exc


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
        "Identify hard requirements vs optional preferences accurately. "
        "You MUST respond with ONLY valid JSON, no markdown, no code blocks, no explanation. "
        "Start your response with { and end with }"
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

    print("extract_requirements_from_jd: invoking LLM")
    raw = _invoke_raw_content(
        system_prompt=system_prompt,
        human_prompt=human_prompt,
        variables={"jd_text": jd_text},
    )

    try:
        cleaned = clean_llm_json(raw)
        result = json.loads(cleaned)
        if not isinstance(result, dict):
            raise ValueError("Expected JSON object for JD extraction output.")
        print("extract_requirements_from_jd: JSON parse succeeded")
        return result
    except Exception as exc:
        print("extract_requirements_from_jd: JSON parse failed")
        print("LLM RAW OUTPUT:", raw)
        raise ValueError("extract_requirements_from_jd failed to parse valid JSON.") from exc


def generate_learning_modules(skill_gaps: list[dict[str, Any]], target_role: str) -> list[dict[str, Any]]:
    fallback: list[dict[str, Any]] = []

    if not skill_gaps:
        return fallback

    system_prompt = (
        "You are a senior L&D architect designing practical learning pathways for corporate onboarding. "
        "Prefer trusted learning sources and realistic sequencing. "
        "You MUST respond with ONLY valid JSON, no markdown, no code blocks, no explanation. "
        "Return a JSON array of exactly 5-8 learning module objects. Array starts with [ and ends with ]"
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
- Return 5-8 module objects only.
"""

    print("generate_learning_modules: invoking LLM")
    raw = _invoke_raw_content(
        system_prompt=system_prompt,
        human_prompt=human_prompt,
        variables={"target_role": target_role, "skill_gaps": skill_gaps},
    )

    try:
        cleaned = clean_llm_json(raw)
        result = json.loads(cleaned)
        if not isinstance(result, list):
            raise ValueError("Expected JSON array for learning modules output.")
        print("generate_learning_modules: JSON parse succeeded")
        return result
    except Exception as exc:
        print("generate_learning_modules: JSON parse failed")
        print("LLM RAW OUTPUT:", raw)
        raise ValueError("generate_learning_modules failed to parse valid JSON.") from exc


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
        "Think through the evidence internally, then output concise, specific final statements only. "
        "You MUST respond with ONLY valid JSON, no markdown, no code blocks, no explanation."
    )

    human_prompt = """
Given target role {target_role}, skill gaps {skill_gaps}, and recommended modules {modules},
produce 5-7 reasoning statements that explain why each module cluster was chosen.

Constraints:
- Each statement must explicitly reference the relevant skill gaps.
- Focus on practical onboarding impact and sequencing.
- Return a JSON array of strings only.
- Start your response with [ and end with ]
"""

    print("generate_reasoning_trace: invoking LLM")
    raw = _invoke_raw_content(
        system_prompt=system_prompt,
        human_prompt=human_prompt,
        variables={
            "target_role": target_role,
            "skill_gaps": skill_gaps,
            "modules": modules,
        },
    )

    try:
        cleaned = clean_llm_json(raw)
        result = json.loads(cleaned)
        if not isinstance(result, list):
            raise ValueError("Expected JSON array for reasoning trace output.")
        if not all(isinstance(item, str) for item in result):
            raise ValueError("Reasoning trace output must be an array of strings.")
        print("generate_reasoning_trace: JSON parse succeeded")
        return result
    except Exception as exc:
        print("generate_reasoning_trace: JSON parse failed")
        print("LLM RAW OUTPUT:", raw)
        raise ValueError("generate_reasoning_trace failed to parse valid JSON.") from exc
