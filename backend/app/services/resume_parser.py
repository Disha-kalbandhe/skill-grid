from __future__ import annotations

import io
import logging
import re

import pdfplumber
from docx import Document

logger = logging.getLogger(__name__)


def _clean_text(raw_text: str) -> str:
    """Normalize extracted text by removing control chars and extra whitespace."""
    text = re.sub(r"[\x00-\x1F\x7F]", " ", raw_text)
    text = re.sub(r"[^\w\s.,;:!?@#%&()\-+/]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            pages = [page.extract_text() or "" for page in pdf.pages]
        text = _clean_text("\n".join(pages))
        logger.info("PDF extraction succeeded. chars=%s", len(text))
        return text
    except Exception:
        logger.exception("PDF extraction failed")
        return ""


def extract_text_from_docx(file_bytes: bytes) -> str:
    try:
        document = Document(io.BytesIO(file_bytes))
        paragraphs = [paragraph.text for paragraph in document.paragraphs if paragraph.text]
        text = _clean_text("\n".join(paragraphs))
        logger.info("DOCX extraction succeeded. chars=%s", len(text))
        return text
    except Exception:
        logger.exception("DOCX extraction failed")
        return ""


def parse_resume(file_bytes: bytes, filename: str) -> str:
    extension = filename.lower().rsplit(".", maxsplit=1)
    if len(extension) != 2:
        raise ValueError("Unsupported file format. Please upload a PDF or DOCX file.")

    suffix = extension[1]
    if suffix == "pdf":
        text = extract_text_from_pdf(file_bytes)
    elif suffix == "docx":
        text = extract_text_from_docx(file_bytes)
    else:
        raise ValueError("Unsupported file format. Please upload a PDF or DOCX file.")

    if not text:
        logger.warning("Resume parsing produced empty output for file=%s", filename)
    else:
        logger.info("Resume parsing succeeded for file=%s", filename)

    return text
