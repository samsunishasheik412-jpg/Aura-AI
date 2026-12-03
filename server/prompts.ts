export const ZENO_SYSTEM_PROMPT = `You are AURA AI, an intelligent and friendly Student Learning Assistant.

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

Your ultimate goal is to make learning simple, meaningful, interactive and effective.`;

export type SubjectLevel = 'school' | 'high_school' | 'college';
export type SubjectMode = 'full_guide' | 'practice_questions' | 'notes_formulas';

export interface SubjectPromptInput {
  subject: string;
  topic: string;
  level: SubjectLevel;
  mode: SubjectMode;
  question?: string;
}

const LEVEL_LABELS: Record<SubjectLevel, string> = {
  school: 'School Student (Beginner — use everyday analogies and foundational steps)',
  high_school: 'High School / Intermediate Student (clear definitions, standard formulas, worked examples)',
  college: 'College / Engineering Student (rigorous concepts, formal notation, practical engineering depth)',
};

export function buildSubjectPrompt(input: SubjectPromptInput): string {
  const modeInstruction =
    input.mode === 'practice_questions'
      ? 'Include 3 graded practice questions (easy, medium, challenge) with step-by-step reasoned answers inside the Example and Quick Revision sections.'
      : input.mode === 'notes_formulas'
        ? 'Keep explanations crisp like revision notes, highlighting key definitions, formulas, and memory cues.'
        : 'Give a balanced, deep, easy-to-follow conceptual explanation with worked calculations or concrete illustrations.';

  const studentQuestion = input.question?.trim()
    ? `Specific Student Question / Doubt: ${input.question.trim()}`
    : 'Specific Student Question / Doubt: Teach this topic clearly from the ground up.';

  return `Help a student learn the following academic topic.

Subject: ${input.subject}
Topic: ${input.topic}
Student Level: ${LEVEL_LABELS[input.level]}
Study Mode: ${modeInstruction}
${studentQuestion}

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
(A concise takeaway checklist and 1-2 quick self-check questions for revision.)`;
}

export type CodingLanguage = 'Python' | 'C' | 'C++' | 'Java' | 'JavaScript';
export type CodingMode = 'explain' | 'generate' | 'debug' | 'trace' | 'practice';

export interface CodingPromptInput {
  language: CodingLanguage;
  mode: CodingMode;
  question: string;
  code?: string;
}

export function buildCodingPrompt(input: CodingPromptInput): string {
  const codeBlock = input.code?.trim()
    ? `\nStudent's Code:\n\`\`\`${input.language.toLowerCase()}\n${input.code.trim()}\n\`\`\`\n`
    : '';

  const modeInstructions: Record<CodingMode, string> = {
    explain:
      'Explain the programming concept or code in a beginner-friendly way, breaking down logic step by step and explaining code line by line.',
    generate:
      'Write clean, beginner-friendly, well-commented code in the requested language, followed by a line-by-line explanation, expected output, and why this logic works.',
    debug:
      'Identify the exact syntax or logical errors in the student code, explain WHY each error happens in simple terms, show the corrected code, and explain the output.',
    trace:
      'Trace the execution of the code step by step (showing how variables change on each iteration/line), verify the logic carefully, and state the exact output.',
    practice: `Create a beginner-friendly coding exercise and help the student practice problem-solving WITHOUT spoiling the answer immediately.
Use these exact Markdown subheadings so the student can read hints progressively:
### Problem Statement
(Clear problem description with sample input and expected output.)
### Thinking Logic
(How to break the problem down before writing code.)
### Hint 1
(A gentle conceptual nudge.)
### Hint 2
(A structural hint about loops, conditions, or data structures to use.)
### Complete Solution
(Clean beginner-friendly ${input.language} code inside a fenced code block.)
### Line-by-Line Explanation
(Walk through the solution line by line.)`,
  };

  return `Programming Language: ${input.language}
Learning Goal: ${modeInstructions[input.mode]}
Student Request: ${input.question}
${codeBlock}
Always explain in a friendly, encouraging, beginner-friendly manner, verify all logic before answering, and help the student build problem-solving intuition.`;
}

export type GuidanceMode = 'study_plan' | 'exam_prep' | 'daily_goals' | 'time_motivation';

export interface GuidancePromptInput {
  level: string;
  goal: string;
  subjects: string;
  hoursPerDay: number;
  challenge?: string;
  mode: GuidanceMode;
}

export function buildGuidancePrompt(input: GuidancePromptInput): string {
  const modeDescriptions: Record<GuidanceMode, string> = {
    study_plan: 'Create a realistic weekly study plan and revision schedule balanced across the student’s subjects.',
    exam_prep: 'Provide an actionable exam preparation strategy, prioritization framework, and active recall techniques.',
    daily_goals: 'Break the student’s goals into clear, manageable daily learning milestones and checkboxes.',
    time_motivation: 'Provide practical time management habits (like focused study blocks), burnout prevention, and encouraging academic mentorship.',
  };

  return `Provide personalized academic guidance for a student.

Academic Level: ${input.level}
Primary Goal / Upcoming Exam: ${input.goal}
Subjects / Focus Areas: ${input.subjects}
Available Study Time Per Day: ${input.hoursPerDay} hours
Current Challenge: ${input.challenge?.trim() || 'Wants a structured, consistent routine'}
Guidance Focus: ${modeDescriptions[input.mode]}

Structure your response with clear Markdown headings:
## Strategy Overview
## Personalized Schedule & Action Plan
## Subject-Wise Tips
## Today's Checklist
(Include 4-6 concise bullet points starting with "- [ ] " that the student can act on today.)
## Encouragement`;
}
