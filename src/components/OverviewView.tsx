import { useState } from 'react';
import { ArrowRight, BookOpen, Code2, Compass, GraduationCap, MessageSquare } from 'lucide-react';
import type { LearningHistoryItem, NavSection, StudyGoal } from '../types/zeno';

interface OverviewViewProps {
  onNavigate: (section: NavSection) => void;
  history: LearningHistoryItem[];
  goals: StudyGoal[];
}

export function OverviewView({ onNavigate, history, goals }: OverviewViewProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const subjectCount = history.filter((item) => item.category === 'subject').length;
  const codingCount = history.filter((item) => item.category === 'coding').length;
  const chatCount = history.filter((item) => item.category === 'chat').length;
  const completedGoals = goals.filter((g) => g.completed).length;

  const modules: Array<{
    id: NavSection;
    title: string;
    description: string;
    detail: string;
    actionLabel: string;
    icon: typeof BookOpen;
  }> = [
    {
      id: 'subject',
      title: 'Subject Knowledge',
      description:
        'Explore Mathematics, Physics, Chemistry, and Computer Science with six-part structured explanations.',
      detail: 'Topic intro · Formulas · Real-world examples',
      actionLabel: 'Open Subject Studio',
      icon: BookOpen,
    },
    {
      id: 'coding',
      title: 'Coding Knowledge',
      description:
        'Master Python, C, C++, Java, and JavaScript through line-by-line walkthroughs, debugging, and guided hints.',
      detail: 'Line-by-line logic · Bug fixes · Practice hints',
      actionLabel: 'Open Coding Lab',
      icon: Code2,
    },
    {
      id: 'chat',
      title: 'Personal Chat',
      description:
        'Ask follow-up doubts in a friendly mentor conversation that adapts to your pace and encourages deep thinking.',
      detail: 'Multi-turn mentoring · Clarifying questions',
      actionLabel: 'Start Conversation',
      icon: MessageSquare,
    },
    {
      id: 'guidance',
      title: 'Academic Guidance',
      description:
        'Build realistic study plans, exam revision schedules, and track daily learning milestones.',
      detail: 'Study timetable · Exam strategy · Daily goals',
      actionLabel: 'Plan Study Schedule',
      icon: Compass,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Two-Column Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111827] lg:col-span-7">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-sky-400">
              Student Learning Companion
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Understand concepts deeply, write cleaner code, and study with clarity.
            </h2>
            <p className="max-w-2xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              AURA AI guides school, college, and engineering students step by step—connecting
              theory, formulas, and programming logic to real-world problems instead of handing out
              answers to copy.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 dark:bg-violet-600 dark:hover:bg-violet-500 whitespace-nowrap shrink-0"
            >
              <span>Start Learning Chat</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('subject')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-sky-50/70 px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-sky-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <span>Explore a Subject</span>
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-sky-50/50 dark:border-slate-800 dark:bg-[#161F35] lg:col-span-5">
          {!imgFailed ? (
            <img
              src="/src/assets/images/zeno_study_workspace_1795753857509.jpg"
              alt="Clean sunlit student study desk with open notebook and geometric models"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-60 w-full object-cover lg:h-full"
            />
          ) : (
            <div className="flex h-60 w-full flex-col items-center justify-center bg-gradient-to-br from-violet-100 via-white to-sky-100 p-6 text-center dark:from-violet-950/60 dark:via-slate-900 dark:to-sky-950/50 lg:h-full">
              <GraduationCap className="h-12 w-12 text-violet-700 dark:text-sky-400" />
              <p className="mt-3 font-display text-sm font-semibold text-slate-800 dark:text-slate-200">
                AURA AI Study Workspace
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Full-Width 4-Column Session Activity Strip */}
      <section
        aria-label="Session Learning Summary"
        className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111827]"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Subjects Studied
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {subjectCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Coding Sessions
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {codingCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Mentor Chats
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {chatCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Goals Completed
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {completedGoals}/{goals.length}
          </p>
        </div>
      </section>

      {/* 4 Core Learning Modules */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Learning Modules
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Choose a workspace to begin
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-violet-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-violet-700"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-violet-700 dark:bg-slate-800 dark:text-sky-400">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {mod.title}
                    </h4>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {mod.description}
                  </p>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{mod.detail}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onNavigate(mod.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 transition-colors hover:text-violet-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 dark:text-sky-400 dark:hover:text-sky-300"
                  >
                    <span>{mod.actionLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
