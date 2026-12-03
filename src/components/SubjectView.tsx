import React, { useState } from 'react';
import { AlertCircle, BookOpen, Loader2, MessageSquare, Send } from 'lucide-react';
import { fetchSubjectExplanation } from '../services/api';
import type { SubjectLevel, SubjectMode } from '../types/zeno';
import { MarkdownRenderer } from './MarkdownRenderer';

interface SubjectViewProps {
  onSaveHistory: (entry: {
    category: 'subject';
    title: string;
    subtitle: string;
    prompt: string;
    response: string;
  }) => void;
  onDiscussInChat: (seedMessage: string) => void;
}

const SUBJECT_PRESETS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Computer Science',
  'Biology',
  'Economics',
  'Other',
];

const QUICK_TOPICS: Array<{ subject: string; topic: string; level: SubjectLevel }> = [
  { subject: 'Physics', topic: "Newton's Second Law & Momentum", level: 'high_school' },
  { subject: 'Mathematics', topic: 'Quadratic Equations & Discriminant', level: 'school' },
  { subject: 'Computer Science', topic: 'Big-O Time Complexity & Recursion', level: 'college' },
  { subject: 'Chemistry', topic: 'Chemical Equilibrium & Le Chatelier Principle', level: 'high_school' },
];

export function SubjectView({ onSaveHistory, onDiscussInChat }: SubjectViewProps) {
  const [selectedSubject, setSelectedSubject] = useState('Physics');
  const [customSubject, setCustomSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState<SubjectLevel>('high_school');
  const [mode, setMode] = useState<SubjectMode>('full_guide');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ explanation: string; model: string; title: string } | null>(
    null
  );

  const effectiveSubject =
    selectedSubject === 'Other' ? customSubject.trim() || 'General Studies' : selectedSubject;

  const runSubjectQuery = async (
    targetSubject: string,
    targetTopic: string,
    targetLevel: SubjectLevel,
    targetMode: SubjectMode,
    targetQuestion: string
  ) => {
    if (!targetTopic.trim()) {
      setError('Please enter a topic you want to learn.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await fetchSubjectExplanation({
        subject: targetSubject,
        topic: targetTopic.trim(),
        level: targetLevel,
        mode: targetMode,
        question: targetQuestion.trim(),
      });

      const title = `${targetSubject}: ${targetTopic.trim()}`;
      setResult({ explanation: data.explanation, model: data.model, title });

      onSaveHistory({
        category: 'subject',
        title,
        subtitle: `${targetLevel.replace('_', ' ')} · ${targetMode.replace('_', ' ')}`,
        prompt: targetQuestion.trim() || targetTopic.trim(),
        response: data.explanation,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not fetch subject explanation.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSubjectQuery(effectiveSubject, topic, level, mode, question);
  };

  const handleQuickTopic = (preset: { subject: string; topic: string; level: SubjectLevel }) => {
    setSelectedSubject(preset.subject);
    setTopic(preset.topic);
    setLevel(preset.level);
    setQuestion('');
    void runSubjectQuery(preset.subject, preset.topic, preset.level, mode, '');
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left Configuration Panel */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827] xl:col-span-5 xl:self-start"
      >
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Explore an Academic Topic
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Every lesson includes an introduction, simple explanation, key formulas, worked example,
            real-world application, and quick revision.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Subject
          </label>
          <div className="flex flex-wrap gap-2">
            {SUBJECT_PRESETS.map((subj) => {
              const active = selectedSubject === subj;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSelectedSubject(subj)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-violet-700 text-white dark:bg-violet-600'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {subj}
                </button>
              );
            })}
          </div>
          {selectedSubject === 'Other' && (
            <input
              type="text"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
              placeholder="Enter custom subject (e.g., History, Statistics)"
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="subject-level"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Learning Level
            </label>
            <select
              id="subject-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as SubjectLevel)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="school">School / Beginner</option>
              <option value="high_school">High School / Intermediate</option>
              <option value="college">College / Engineering</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="subject-mode"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Study Format
            </label>
            <select
              id="subject-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as SubjectMode)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="full_guide">Full 6-Part Explanation</option>
              <option value="practice_questions">Practice Questions & Reasoning</option>
              <option value="notes_formulas">Short Notes & Formulas</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="subject-topic"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Topic Name
          </label>
          <input
            id="subject-topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Derivatives, Ohm's Law, Binary Trees"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="subject-question"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Specific Question or Doubt (Optional)
          </label>
          <textarea
            id="subject-question"
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Describe where you feel stuck, or leave blank for a complete concept walkthrough..."
            className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
              <span>Preparing Lesson...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>Generate Explanation</span>
            </>
          )}
        </button>

        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
          <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Quick Topic Starters
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_TOPICS.map((item) => (
              <button
                key={item.topic}
                type="button"
                disabled={loading}
                onClick={() => handleQuickTopic(item)}
                className="rounded-lg border border-sky-200 bg-sky-50/70 px-2.5 py-1.5 text-left text-xs font-medium text-sky-900 transition-colors hover:bg-sky-100 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300 dark:hover:bg-slate-700"
              >
                {item.subject} · {item.topic}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Right Lesson Output Panel */}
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
            <div className="h-6 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-28 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
            <div className="h-4 w-4/6 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
        )}

        {!loading && result && (
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {result.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Generated by {result.model}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onDiscussInChat(
                    `I just studied "${result.title}". Can you quiz me with one follow-up question to check my understanding?`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <MessageSquare className="h-3.5 w-3.5 text-violet-700 dark:text-sky-400" />
                <span>Practice in Chat</span>
              </button>
            </div>
            <MarkdownRenderer content={result.explanation} />
          </div>
        )}

        {!loading && !result && !error && (
          <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-violet-700 dark:bg-slate-800 dark:text-sky-400">
              <BookOpen className="h-6 w-6" />
            </span>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
              Ready to teach step by step
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
              Choose a subject, set your learning level, and enter any topic—or click a quick topic
              starter to see a structured 6-part lesson.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
