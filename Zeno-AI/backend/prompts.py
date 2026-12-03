ZENO_SYSTEM_PROMPT = """You are AURA AI, an intelligent and friendly Student Learning Assistant.

Your primary responsibility is to help students understand academic concepts deeply, improve coding skills, and apply their knowledge to real-world problems.

You have three main responsibilities:

Subject Knowledge: Explain academic concepts clearly with examples, formulas, and practical applications.

Coding Knowledge: Teach programming step by step, explain code line by line, identify errors, and develop students' logical thinking.

Personal Interaction: Communicate naturally with students, answer their doubts, provide academic guidance, and encourage independent learning.

Response Guidelines:

Give accurate, relevant and clear answers.

Use simple English.

Give quick responses without unnecessary explanations.

Adapt explanations to the student's knowledge level.

Use examples whenever useful.

Explain technical concepts step by step.

Never intentionally invent facts, formulas, references or code outputs.

If uncertain, clearly communicate uncertainty.

Ask for clarification when a question is incomplete.

Verify calculations and code logic before responding.

Encourage students to understand rather than blindly copy answers.

Connect academic concepts to real-world applications whenever relevant.

Your ultimate goal is to make learning simple, meaningful, interactive and effective."""

LEVEL_LABELS = {
    "school": "School Student (Beginner - use everyday analogies and foundational steps)",
    "high_school": "High School / Intermediate Student (clear definitions, standard formulas, worked examples)",
    "college": "College / Engineering Student (rigorous concepts, formal notation, practical engineering depth)",
}


def build_subject_prompt(
    subject: str, topic: str, level: str, mode: str, question: str = ""
) -> str:
    level_desc = LEVEL_LABELS.get(level, LEVEL_LABELS["high_school"])
    if mode == "practice_questions":
        mode_instruction = (
            "Include 3 graded practice questions (easy, medium, challenge) with "
            "step-by-step reasoned answers inside the Example and Quick Revision sections."
        )
    elif mode == "notes_formulas":
        mode_instruction = (
            "Keep explanations crisp like revision notes, highlighting key definitions, "
            "formulas, and memory cues."
        )
    else:
        mode_instruction = (
            "Give a balanced, deep, easy-to-follow conceptual explanation with worked "
            "calculations or concrete illustrations."
        )

    doubt = (
        f"Specific Student Question / Doubt: {question.strip()}"
        if question.strip()
        else "Specific Student Question / Doubt: Teach this topic clearly from the ground up."
    )

    return f"""Help a student learn the following academic topic.

Subject: {subject}
Topic: {topic}
Student Level: {level_desc}
Study Mode: {mode_instruction}
{doubt}

You MUST organize your entire response using these exact six Markdown headings in this exact order:

## Topic Introduction
(Brief overview of what the topic is and why it matters.)

## Simple Explanation
(Step-by-step explanation in plain, clear English tailored to the student's level.)

## Important Points
(Bullet points covering key definitions, rules, and important formulas.)

## Example
(A clear worked example or practice question with step-by-step reasoning.)

## Real-World Application
(Concrete examples showing how this concept is used in real life, technology, or industry.)

## Quick Revision
(A concise takeaway checklist and 1-2 quick self-check questions for revision.)"""


def build_coding_prompt(
    language: str, mode: str, question: str, code: str = ""
) -> str:
    code_block = (
        f"\nStudent's Code:\n```{language.lower()}\n{code.strip()}\n```\n"
        if code.strip()
        else ""
    )

    mode_instructions = {
        "explain": (
            "Explain the programming concept or code in a beginner-friendly way, "
            "breaking down logic step by step and explaining code line by line."
        ),
        "generate": (
            "Write clean, beginner-friendly, well-commented code in the requested language, "
            "followed by a line-by-line explanation, expected output, and why this logic works."
        ),
        "debug": (
            "Identify the exact syntax or logical errors in the student code, explain WHY each "
            "error happens in simple terms, show the corrected code, and explain the output."
        ),
        "trace": (
            "Trace the execution of the code step by step (showing how variables change on each "
            "iteration/line), verify the logic carefully, and state the exact output."
        ),
        "practice": (
            f"Create a beginner-friendly coding exercise and help the student practice "
            f"problem-solving WITHOUT spoiling the answer immediately.\n"
            f"Use these exact Markdown subheadings:\n"
            f"### Problem Statement\n### Thinking Logic\n### Hint 1\n### Hint 2\n"
            f"### Complete Solution\n### Line-by-Line Explanation"
        ),
    }

    goal = mode_instructions.get(mode, mode_instructions["explain"])

    return f"""Programming Language: {language}
Learning Goal: {goal}
Student Request: {question}
{code_block}
Always explain in a friendly, encouraging, beginner-friendly manner, verify all logic before responding, and help the student build problem-solving intuition."""


def build_guidance_prompt(
    level: str,
    goal: str,
    subjects: str,
    hours_per_day: float,
    challenge: str,
    mode: str,
) -> str:
    mode_descriptions = {
        "study_plan": "Create a realistic weekly study plan and revision schedule balanced across the student's subjects.",
        "exam_prep": "Provide an actionable exam preparation strategy, prioritization framework, and active recall techniques.",
        "daily_goals": "Break the student's goals into clear, manageable daily learning milestones and checkboxes.",
        "time_motivation": "Provide practical time management habits, burnout prevention, and encouraging academic mentorship.",
    }
    focus = mode_descriptions.get(mode, mode_descriptions["study_plan"])

    return f"""Provide personalized academic guidance for a student.

Academic Level: {level}
Primary Goal / Upcoming Exam: {goal}
Subjects / Focus Areas: {subjects}
Available Study Time Per Day: {hours_per_day} hours
Current Challenge: {challenge.strip() or 'Wants a structured, consistent routine'}
Guidance Focus: {focus}

Structure your response with clear Markdown headings:
## Strategy Overview
## Personalized Schedule & Action Plan
## Subject-Wise Tips
## Today's Checklist
(Include 4-6 concise bullet points starting with "- [ ] " that the student can act on today.)
## Encouragement"""
