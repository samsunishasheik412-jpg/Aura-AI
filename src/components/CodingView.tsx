import React, { useState } from 'react';
import { AlertCircle, Code2, Loader2, MessageSquare, Play } from 'lucide-react';
import { fetchCodingAssistance } from '../services/api';
import type { CodingLanguage, CodingMode } from '../types/zeno';
import { MarkdownRenderer } from './MarkdownRenderer';

interface CodingViewProps {
  onSaveHistory: (entry: {
    category: 'coding';
    title: string;
    subtitle: string;
    prompt: string;
    response: string;
  }) => void;
  onDiscussInChat: (seedMessage: string) => void;
}

const LANGUAGES: CodingLanguage[] = ['Python', 'C', 'C++', 'Java', 'JavaScript'];

const CODING_MODES: Array<{ id: CodingMode; label: string }> = [
  { id: 'explain', label: 'Explain Concept / Code' },
  { id: 'generate', label: 'Generate & Explain' },
  { id: 'debug', label: 'Debug / Fix Error' },
  { id: 'trace', label: 'Trace Output' },
  { id: 'practice', label: 'Practice Exercise (Hints)' },
];

const STARTER_EXERCISES: Array<{
  language: CodingLanguage;
  mode: CodingMode;
  question: string;
  code: string;
  label: string;
}> = [
  {
    language: 'Python',
    mode: 'debug',
    label: 'Python · Fix loop sum bug',
    question: 'Why does this loop print the wrong total?',
    code: `numbers = [2, 4, 6, 8]\ntotal = 0\nfor i in range(len(numbers)):\n    total = numbers[i]\nprint("Total:", total)`,
  },
  {
    language: 'C',
    mode: 'explain',
    label: 'C · Pointers & swap logic',
    question: 'Explain how pointers work in this swap function line by line.',
    code: `void swap(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}`,
  },
  {
    language: 'JavaScript',
    mode: 'practice',
    label: 'JavaScript · Palindrome practice',
    question: 'Give me a beginner practice problem to check if a word is a palindrome.',
    code: '',
  },
];

export function CodingView({ onSaveHistory, onDiscussInChat }: CodingViewProps) {
  const [language, setLanguage] = useState<CodingLanguage>('Python');
  const [mode, setMode] = useState<CodingMode>('explain');
  const [question, setQuestion] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    response: string;
    model: string;
    language: CodingLanguage;
    mode: CodingMode;
  } | null>(null);

  const runCodingQuery = async (
    targetLang: CodingLanguage,
    targetMode: CodingMode,
    targetQuestion: string,
    targetCode: string
  ) => {
    if (!targetQuestion.trim() && !targetCode.trim()) {
      setError('Enter a programming question or paste a code snippet to analyze.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await fetchCodingAssistance({
        language: targetLang,
        mode: targetMode,
        question: targetQuestion.trim(),
        code: targetCode.trim(),
      });

      setResult({
        response: data.response,
        model: data.model,
        language: targetLang,
        mode: targetMode,
      });

      onSaveHistory({
        category: 'coding',
        title: `${targetLang}: ${(targetQuestion.trim() || 'Code Analysis').slice(0, 64)}`,
        subtitle: CODING_MODES.find((m) => m.id === targetMode)?.label || targetMode,
        prompt: [targetQuestion.trim(), targetCode.trim()].filter(Boolean).join('\n\n'),
        response: data.response,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze coding request.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runCodingQuery(language, mode, question, code);
  };

  const handleStarter = (starter: (typeof STARTER_EXERCISES)[number]) => {
    setLanguage(starter.language);
    setMode(starter.mode);
    setQuestion(starter.question);
    setCode(starter.code);
    void runCodingQuery(starter.language, starter.mode, starter.question, starter.code);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left Coding Workspace Input */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827] xl:col-span-5 xl:self-start"
      >
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Coding Practice & Mentor
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Learn programming logic line by line, debug errors, trace output, or solve guided
            exercises with step-by-step hints.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Programming Language
          </label>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((lang) => {
              const active = language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-violet-700 text-white dark:bg-violet-600'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="coding-mode"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Learning Mode
          </label>
          <select
            id="coding-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as CodingMode)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            {CODING_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="coding-question"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            What would you like to learn or build?
          </label>
          <textarea
            id="coding-question"
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., How does binary search work? Or why am I getting an IndexError?"
            className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="coding-snippet"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Code Snippet (Optional)
          </label>
          <textarea
            id="coding-snippet"
            rows={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            placeholder={`Paste your ${language} code here to debug, trace, or explain line by line...`}
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-950 px-3.5 py-3 font-mono text-[13px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none dark:border-slate-700"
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
              <span>Analyzing Code...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              <span>Run Coding Mentor</span>
            </>
          )}
        </button>

        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
          <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Try an Example
          </p>
          <div className="flex flex-wrap gap-2">
            {STARTER_EXERCISES.map((starter) => (
              <button
                key={starter.label}
                type="button"
                disabled={loading}
                onClick={() => handleStarter(starter)}
                className="rounded-lg border border-sky-200 bg-sky-50/70 px-2.5 py-1.5 text-xs font-medium text-sky-900 transition-colors hover:bg-sky-100 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300 dark:hover:bg-slate-700"
              >
                {starter.label}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Right Coding Output */}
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
            <div className="h-32 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-4 w-4/6 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
        )}

        {!loading && result && (
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {result.language} ·{' '}
                  {CODING_MODES.find((m) => m.id === result.mode)?.label || result.mode}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Generated by {result.model}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onDiscussInChat(
                    `Can you give me a slightly harder follow-up challenge in ${result.language} based on what we just covered?`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <MessageSquare className="h-3.5 w-3.5 text-violet-700 dark:text-sky-400" />
                <span>Next Challenge</span>
              </button>
            </div>

            <MarkdownRenderer
              content={result.response}
              progressiveHints={result.mode === 'practice'}
            />
          </div>
        )}

        {!loading && !result && !error && (
          <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-violet-700 dark:bg-slate-800 dark:text-sky-400">
              <Code2 className="h-6 w-6" />
            </span>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
              Build programming intuition step by step
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
              Select a language, paste code to debug or trace, or choose Practice Exercise to work
              through progressive hints before viewing the solution.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
