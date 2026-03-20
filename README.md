# SkillGrid: AI-Adaptive Onboarding Engine

[![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![LangChain](https://img.shields.io/badge/LangChain-Orchestration-2E8B57)](https://python.langchain.com/)
[![Groq](https://img.shields.io/badge/Groq-llama--3.3--70b-FF4F00)](https://groq.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> Turn resume + JD into a transparent, personalized, and visual onboarding roadmap in minutes.

## 1. Problem Statement

Traditional onboarding is static, generic, and role-agnostic.

- New hires receive the same learning plan regardless of actual experience.
- Managers cannot clearly explain why specific trainings were assigned.
- Critical skill gaps stay hidden until they affect delivery and performance.
- Teams waste budget and time on low-impact content.

Result: slow ramp-up, lower confidence, and inconsistent productivity across cohorts.

## 2. Solution Overview

SkillGrid builds an adaptive onboarding pathway by combining NLP, semantic similarity, skill dependency graphs, and LLM reasoning.

- Parses resume and JD inputs (PDF, DOCX, text).
- Extracts candidate skills and role requirements with structured LLM output.
- Computes skill gaps using embedding-based similarity and proficiency scoring.
- Creates dependency-safe learning order with graph topology.
- Generates tailored learning modules with a reasoning trace for explainability.
- Visualizes the pathway in an interactive graph for rapid decision-making.

## 3. Architecture Diagram

```text
						  +---------------------+
						  |   User (Frontend)   |
						  |  Resume + JD Input  |
						  +----------+----------+
										 |
										 v
						  +---------------------+
						  |  FastAPI /analyze   |
						  +----------+----------+
										 |
				 +-----------------+------------------+
				 |                                    |
				 v                                    v
	+---------------------+              +----------------------+
	| Resume Parser       |              | JD Ingestion         |
	| (pdfplumber/docx)   |              | (file or text)       |
	+----------+----------+              +----------+-----------+
				  |                                    |
				  +-----------------+------------------+
										  v
						  +-----------------------------+
						  | LLM Extraction (LangChain + |
						  | Groq: resume skills + JD req)|
						  +--------------+--------------+
											  |
											  v
						  +-----------------------------+
						  | Gap Analyzer (MiniLM cosine |
						  | similarity + proficiency map)|
						  +--------------+--------------+
											  |
											  v
						  +-----------------------------+
						  | Skill Graph (NetworkX DAG)  |
						  | topo order + critical path  |
						  +--------------+--------------+
											  |
											  v
						  +-----------------------------+
						  | Adaptive Pathway Generator  |
						  | modules + reasoning trace   |
						  +--------------+--------------+
											  |
											  v
						  +-----------------------------+
						  | Frontend Visualization       |
						  | Skill Gaps + React Flow UI  |
						  +-----------------------------+
```

## 4. Tech Stack

| Layer             | Tool                                     | Purpose                                                       |
| ----------------- | ---------------------------------------- | ------------------------------------------------------------- |
| API               | FastAPI                                  | High-performance backend and typed API contracts              |
| Validation        | Pydantic v2                              | Strong request/response schema enforcement                    |
| LLM Orchestration | LangChain                                | Prompting pipelines + JSON parsing                            |
| LLM Provider      | Groq (llama-3.3-70b-versatile)           | Fast structured generation for extraction and recommendations |
| Embeddings        | sentence-transformers (all-MiniLM-L6-v2) | Semantic skill similarity scoring                             |
| Graph Engine      | NetworkX                                 | Dependency graph, topological sort, critical learning path    |
| Resume Parsing    | pdfplumber, python-docx                  | Text extraction from PDF and DOCX resumes/JDs                 |
| Frontend          | Next.js + TypeScript                     | Modern UX for onboarding workflow                             |
| UI                | shadcn/ui + Tailwind CSS + Framer Motion | Responsive, animated, production-grade interface              |
| Visualization     | React Flow                               | Interactive module dependency/pathway graph                   |
| Packaging         | Docker + Docker Compose                  | Reproducible local and deployment environment                 |

## 5. Key Features

- 🧠 AI-powered resume and JD understanding with structured outputs
- 🎯 Skill gap scoring using semantic similarity, not string matching
- 🕸 Dependency-aware skill ordering through directed graph topology
- 🛠 Adaptive module recommendations with role-specific context
- 🔍 Reasoning trace for transparency and reviewer trust
- 📊 Interactive visual learning pathway (node graph + module sidebar)
- ⚡ FastAPI backend + modern Next.js frontend for demo-ready UX

## 6. Quick Start

### Prerequisites

- Python 3.11+
- Node.js 20+
- npm
- Docker (optional)

### Clone

```bash
git clone https://github.com/your-org/skill-grid.git
cd skill-grid
```

### Backend Setup

```bash
cd backend
python -m venv venv

# Windows (cmd)
venv\Scripts\activate

# macOS/Linux
# source venv/bin/activate

pip install -r ../requirements.txt
```

Create backend env file at `backend/.env`:

```env
GROQ_API_KEY=your_groq_api_key
FRONTEND_URL=http://localhost:3000
APP_ENV=development
LOG_LEVEL=INFO
```

Run backend:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup

```bash
cd ../frontend
npm install
```

Create frontend env file at `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Run frontend:

```bash
npm run dev
```

### Run with Docker Compose

```bash
docker compose up --build
```

## 7. API Endpoints

| Method | Route                       | Description                                                | Example                                                                                                               |
| ------ | --------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| GET    | `/health`                   | Service health check                                       | `curl http://localhost:8000/health`                                                                                   |
| POST   | `/api/analyze`              | Analyze resume + JD and generate pathway                   | `curl -X POST http://localhost:8000/api/analyze -F "resume_file=@resume.pdf" -F "jd_text=Senior ML Engineer role..."` |
| POST   | `/api/pathway/save`         | Save generated pathway in in-memory store (hackathon mode) | `curl -X POST http://localhost:8000/api/pathway/save -H "Content-Type: application/json" -d '{...}'`                  |
| GET    | `/api/pathway/{session_id}` | Retrieve saved pathway by session ID                       | `curl http://localhost:8000/api/pathway/<session_id>`                                                                 |

## 8. Skill Gap Algorithm

SkillGrid evaluates gaps with a hybrid semantic + rule-based method:

1. Embed required and candidate skill names using `all-MiniLM-L6-v2`.
2. Compute cosine similarity for each required-candidate pair.
3. Match a candidate skill when similarity is greater than 0.6.
4. Map proficiency levels to scalar scores:
   - beginner = 0.25
   - intermediate = 0.50
   - advanced = 0.75
   - expert = 1.00
5. Compute gap score:
   - matched: `max(0, required_score - candidate_score)`
   - unmatched: full gap = `required_score`
6. Assign priority:
   - high: gap > 0.50
   - medium: 0.25 to 0.50
   - low: < 0.25
7. Ignore near-zero gaps (< 0.10) and sort descending by gap score.

## 9. Adaptive Pathing Algorithm

The pathway engine uses graph logic to create prerequisite-safe learning plans:

1. Build a directed graph where nodes are missing skills.
2. Add edges for known prerequisite dependencies (for example, Python before Machine Learning).
3. Perform topological sorting to enforce dependency order.
4. Among currently available nodes (in-degree 0), prioritize by:
   - higher priority bucket first (high -> medium -> low)
   - then larger gap score
5. Feed ordered gaps to module generation.
6. Compute critical learning path using longest-path logic over DAG/condensation graph.

## 10. Datasets Used

The project is architecture-first and model-driven, and can be tuned with public datasets.

- O\*NET Skills Database: https://www.onetcenter.org/database.html
- Kaggle Resume Dataset (example source): https://www.kaggle.com/datasets/snehaanbhawal/resume-dataset
- Kaggle Job Descriptions / Postings (example source): https://www.kaggle.com/datasets/promptcloud/us-job-postings

Use these for offline evaluation, ontology enrichment, and benchmark generation.

## 11. Evaluation Metrics

We validate pathway quality with internal and judge-friendly metrics:

- Skill extraction precision/recall against annotated samples
- Requirement extraction quality (mandatory vs optional accuracy)
- Skill matching quality (semantic match acceptance quality)
- Gap ranking quality (do top-N gaps match expert judgment?)
- Pathway dependency validity (prerequisite violations should be zero)
- Reasoning trace relevance and specificity
- Time-to-pathway generation latency
- User feedback score on usefulness and clarity

## 12. Team

| Name            | Role    | Focus                                                             |
| --------------- | ------- | ----------------------------------------------------------------- |
| Disha Kalbandhe | Builder | Backend AI orchestration, graph logic, and full-stack integration |
| Add Teammate    | Builder | Frontend UX, visual design, and demo storytelling                 |
| Add Teammate    | Builder | Evaluation, data curation, and product narrative                  |

## 13. License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
