from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from ai_service import AIServiceError, call_openrouter
from config import get_settings
from prompts import (
    build_coding_prompt,
    build_guidance_prompt,
    build_subject_prompt,
)

app = FastAPI(
    title="AURA AI – Student Learning Assistant",
    description="FastAPI backend powered by Llama via OpenRouter.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    history: list[ChatTurn] = Field(default_factory=list, max_length=20)


class SubjectRequest(BaseModel):
    subject: str = Field(..., min_length=1, max_length=120)
    topic: str = Field(..., min_length=1, max_length=240)
    level: Literal["school", "high_school", "college"] = "high_school"
    mode: Literal["full_guide", "practice_questions", "notes_formulas"] = "full_guide"
    question: str = Field(default="", max_length=2000)


class CodingRequest(BaseModel):
    language: Literal["Python", "C", "C++", "Java", "JavaScript"] = "Python"
    mode: Literal["explain", "generate", "debug", "trace", "practice"] = "explain"
    question: str = Field(default="", max_length=2500)
    code: str = Field(default="", max_length=6000)


class GuidanceRequest(BaseModel):
    level: str = Field(default="College / Undergraduate", min_length=1, max_length=120)
    goal: str = Field(..., min_length=1, max_length=400)
    subjects: str = Field(..., min_length=1, max_length=400)
    hoursPerDay: float = Field(default=3.0, ge=0.5, le=16.0)
    challenge: str = Field(default="", max_length=1000)
    mode: Literal["study_plan", "exam_prep", "daily_goals", "time_motivation"] = (
        "study_plan"
    )


@app.get("/api/health")
async def health_check():
    settings = get_settings()
    return {
        "status": "ok",
        "configured": settings.is_configured,
        "model": settings.openrouter_model,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/chat")
async def chat_endpoint(payload: ChatRequest):
    try:
        messages = [
            {"role": turn.role, "content": turn.content.strip()}
            for turn in payload.history[-16:]
        ]
        messages.append({"role": "user", "content": payload.message.strip()})
        result = await call_openrouter(messages, temperature=0.6, max_tokens=1600)
        return {"reply": result["content"], "model": result["model"]}
    except AIServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@app.post("/api/subject")
async def subject_endpoint(payload: SubjectRequest):
    try:
        prompt = build_subject_prompt(
            subject=payload.subject.strip(),
            topic=payload.topic.strip(),
            level=payload.level,
            mode=payload.mode,
            question=payload.question.strip(),
        )
        result = await call_openrouter(
            [{"role": "user", "content": prompt}], temperature=0.45, max_tokens=2000
        )
        return {"explanation": result["content"], "model": result["model"]}
    except AIServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@app.post("/api/coding")
async def coding_endpoint(payload: CodingRequest):
    if not payload.question.strip() and not payload.code.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide a coding question or code snippet to analyze.",
        )

    effective_question = (
        payload.question.strip()
        or "Explain this code step by step and identify any issues or improvements."
    )
    try:
        prompt = build_coding_prompt(
            language=payload.language,
            mode=payload.mode,
            question=effective_question,
            code=payload.code.strip(),
        )
        result = await call_openrouter(
            [{"role": "user", "content": prompt}], temperature=0.4, max_tokens=2000
        )
        return {"response": result["content"], "model": result["model"]}
    except AIServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@app.post("/api/guidance")
async def guidance_endpoint(payload: GuidanceRequest):
    try:
        prompt = build_guidance_prompt(
            level=payload.level.strip(),
            goal=payload.goal.strip(),
            subjects=payload.subjects.strip(),
            hours_per_day=payload.hoursPerDay,
            challenge=payload.challenge.strip(),
            mode=payload.mode,
        )
        result = await call_openrouter(
            [{"role": "user", "content": prompt}], temperature=0.5, max_tokens=1900
        )
        return {"guidance": result["content"], "model": result["model"]}
    except AIServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
if FRONTEND_DIR.exists():
    app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

    @app.get("/")
    async def serve_index():
        return FileResponse(FRONTEND_DIR / "index.html")
