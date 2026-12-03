import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Compass,
  Loader2,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { fetchAcademicGuidance } from '../services/api';
import type { GuidanceMode, StudyGoal } from '../types/zeno';
import { MarkdownRenderer } from './MarkdownRenderer';

interface GuidanceViewProps {
  goals: StudyGoal[];
  onAddGoal: (text: string) => void;
  onToggleGoal: (id: string) => void;
  onDeleteGoal: (id: string) => void;
  onSaveHistory: (entry: {
    category: 'guidance';
    title: string;
    subtitle: string;
    prompt: string;
    response: string;
  }) => void;
}

const GUIDANCE_MODES: Array<{ id: GuidanceMode; label: string }> = [
  { id: 'study_plan', label: 'Study Plan & Revision Schedule' },
  { id: 'exam_prep', label: 'Exam Preparation Strategy' },
  { id: 'daily_goals', label: 'Daily Learning Goals' },
  { id: 'time_motivation', label: 'Time Management & Focus' },
];

export function GuidanceView({
  goals,
  onAddGoal,
  onToggleGoal,
  onDeleteGoal,
  onSaveHistory,
}: GuidanceViewProps) {
  const [level, setLevel] = useState('College / Undergraduate');
  const [goal, setGoal] = useState('');
  const [subjects, setSubjects] = useState('');
  const [hoursPerDay, setHoursPerDay] = useState(3);
  const [challenge, setChallenge] = useState('');
  const [mode, setMode] = useState<GuidanceMode>('study_plan');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ guidance: string; model: string } | null>(null);
  const [newGoalInput, setNewGoalInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim() || !subjects.trim()) {
      setError('Please provide both your academic goal and subjects.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await fetchAcademicGuidance({
        level,
        goal: goal.trim(),
        subjects: subjects.trim(),
        hoursPerDay,
        challenge: challenge.trim(),
        mode,
      });

      setResult(data);
      onSaveHistory({
        category: 'guidance',
        title: goal.trim().slice(0, 68),
        subtitle: `${hoursPerDay} hrs/day · ${GUIDANCE_MODES.find((m) => m.id === mode)?.label || mode}`,
        prompt: `${subjects.trim()} — ${goal.trim()}`,
        response: data.guidance,
      });

      // Extract checklist items (- [ ] ...) into Today's Study Goals automatically if none exist yet or offer quick import
      const checklistMatches = data.guidance
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.startsWith('- [ ] '))
        .map((line) => line.replace(/^- \[ \]\s*/, '').trim())
        .slice(0, 5);

      checklistMatches.forEach((item) => {
        if (item) onAddGoal(item);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate academic guidance.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualGoalAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalInput.trim()) return;
    onAddGoal(newGoalInput.trim());
    setNewGoalInput('');
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left Planner + Daily Checklist */}
      <div className="space-y-6 xl:col-span-5">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]"
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Academic & Study Planner
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Generate personalized revision schedules, exam strategies, and daily learning goals.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="guidance-level"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Student Stage
              </label>
              <select
                id="guidance-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="Middle / High School">Middle / High School</option>
                <option value="College / Undergraduate">College / Undergraduate</option>
                <option value="Engineering / Competitive Exams">Engineering / Competitive</option>
                <option value="Self-Taught Programming">Self-Taught Programming</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="guidance-mode"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Guidance Focus
              </label>
              <select
                id="guidance-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as GuidanceMode)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {GUIDANCE_MODES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="guidance-goal"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Exam or Learning Goal
            </label>
            <input
              id="guidance-goal"
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Prepare for Calculus & Data Structures midterms in 3 weeks"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="guidance-subjects"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Subjects to Cover
            </label>
            <input
              id="guidance-subjects"
              type="text"
              value={subjects}
              onChange={(e) => setSubjects(e.target.value)}
              placeholder="e.g., Linear Algebra, Python OOP, Physics Mechanics"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="guidance-hours"
                className="text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Daily Study Time Available
              </label>
              <span className="font-mono text-xs font-semibold tabular-nums text-violet-700 dark:text-sky-400">
                {hoursPerDay} hrs / day
              </span>
            </div>
            <input
              id="guidance-hours"
              type="range"
              min={1}
              max={12}
              step={0.5}
              value={hoursPerDay}
              onChange={(e) => setHoursPerDay(Number(e.target.value))}
              className="w-full accent-violet-700 dark:accent-sky-400"
            />
          </div>

          <div>
            <label
              htmlFor="guidance-challenge"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Biggest Challenge Right Now (Optional)
            </label>
            <textarea
              id="guidance-challenge"
              rows={2}
              value={challenge}
              onChange={(e) => setChallenge(e.target.value)}
              placeholder="e.g., Staying consistent after classes, forgetting formulas during tests..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 dark:bg-violet-600 dark:hover:bg-violet-500"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Building Study Plan...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Create Study Guidance</span>
              </>
            )}
          </button>
        </form>

        {/* Daily Learning Goals Tracker */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Daily Learning Goals
            </h3>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {goals.filter((g) => g.completed).length}/{goals.length} done
            </span>
          </div>

          <form onSubmit={handleManualGoalAdd} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newGoalInput}
              onChange={(e) => setNewGoalInput(e.target.value)}
              placeholder="Add a study goal for today..."
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-sky-50 px-3 py-2 text-sm font-semibold text-violet-800 transition-colors hover:bg-sky-100 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300 dark:hover:bg-slate-700"
              aria-label="Add study goal"
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>

          {goals.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              No daily goals added yet. Generate a study plan above or add your own task.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {goals.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleGoal(item.id)}
                    className="flex flex-1 items-start gap-2.5 text-left text-sm"
                  >
                    {item.completed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span
                      className={
                        item.completed
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-200'
                      }
                    >
                      {item.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGoal(item.id)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                    aria-label="Remove goal"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Right Personalized Guidance Output */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111827] xl:col-span-7">
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="space-y-4 py-6" aria-busy="true">
            <div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
        )}

        {!loading && result && (
          <div>
            <div className="mb-6 border-b border-slate-200 pb-4 dark:border-slate-800">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Your Personalized Study Guidance
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Generated by {result.model} · Checklist items added to your daily goals
              </p>
            </div>
            <MarkdownRenderer content={result.guidance} />
          </div>
        )}

        {!loading && !result && !error && (
          <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-violet-700 dark:bg-slate-800 dark:text-sky-400">
              <Compass className="h-6 w-6" />
            </span>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
              Plan smarter, study calmly
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
              Share your target exam, subjects, and daily study hours to receive a realistic
              schedule, subject-wise strategy, and actionable checklist.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
