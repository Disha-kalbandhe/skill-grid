from __future__ import annotations

from fastapi import APIRouter, File, Form, UploadFile

from app.models.schemas import AnalysisResponse
from app.api.routes.pathway import save_pathway
from app.services import llm_service, pathway_generator, resume_parser

router = APIRouter(prefix="/api", tags=["parse"])


def _is_pdf_or_docx(filename: str) -> bool:
	lowered = (filename or "").lower()
	return lowered.endswith(".pdf") or lowered.endswith(".docx")


@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_documents(
	resume_file: UploadFile = File(...),
	jd_file: UploadFile | None = File(default=None),
	jd_text: str | None = Form(default=None),
) -> AnalysisResponse:
	try:
		if not _is_pdf_or_docx(resume_file.filename or ""):
			return AnalysisResponse(
				success=False,
				error="resume_file must be a PDF or DOCX file.",
			)

		resume_bytes = await resume_file.read()
		resume_text = resume_parser.parse_resume(
			file_bytes=resume_bytes,
			filename=resume_file.filename or "resume.pdf",
		)

		if jd_file is not None:
			jd_bytes = await jd_file.read()
			jd_input_text = resume_parser.parse_resume(
				file_bytes=jd_bytes,
				filename=jd_file.filename or "jd.pdf",
			)
		else:
			jd_input_text = (jd_text or "").strip()

		if not jd_input_text:
			return AnalysisResponse(
				success=False,
				error="Provide either jd_file or jd_text.",
			)

		resume_profile = llm_service.extract_skills_from_resume(resume_text)
		jd_requirements = llm_service.extract_requirements_from_jd(jd_input_text)

		pathway = pathway_generator.generate_adaptive_pathway(
			candidate_skills=resume_profile.get("skills", []),
			required_skills=jd_requirements.get("required_skills", []),
			target_role=jd_requirements.get("job_title") or "Target Role",
			candidate_name=resume_profile.get("candidate_name") or "Candidate",
		)

		save_pathway(pathway)

		return AnalysisResponse(success=True, pathway=pathway)
	except Exception as exc:
		return AnalysisResponse(success=False, error=str(exc))
