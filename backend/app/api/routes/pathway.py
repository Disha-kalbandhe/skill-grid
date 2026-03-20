from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, HTTPException

from app.models.schemas import LearningPathway

router = APIRouter(prefix="/api", tags=["pathway"])

# Hackathon-only in-memory storage.
pathways_store: dict[str, LearningPathway] = {}


def save_pathway(pathway: LearningPathway) -> None:
	pathways_store[str(pathway.session_id)] = pathway


def get_pathway(session_id: str) -> Optional[LearningPathway]:
	return pathways_store.get(session_id)


@router.get("/pathway/{session_id}", response_model=LearningPathway)
def get_pathway_route(session_id: str) -> LearningPathway:
	pathway = get_pathway(session_id)
	if pathway is None:
		raise HTTPException(status_code=404, detail="Pathway not found")
	return pathway


@router.post("/pathway/save")
def save_pathway_route(pathway: LearningPathway) -> dict[str, str]:
	save_pathway(pathway)
	return {"status": "saved", "session_id": str(pathway.session_id)}
