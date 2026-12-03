import { useMemo, useState } from 'react';
import { Download, History, Search, Trash2 } from 'lucide-react';
import type { LearningHistoryItem, NavSection } from '../types/zeno';
import { MarkdownRenderer } from './MarkdownRenderer';

interface HistoryViewProps {
  history: LearningHistoryItem[];
  onDeleteItem: (id: string) => void;
  onClearHistory: () => void;
  onNavigate: (section: NavSection) => void;
}

type CategoryFilter = 'all' | LearningHistoryItem['category'];

const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: 'All Activity',
  subject: 'Subject',
  coding: 'Coding',
  chat: 'Chat',
  guidance: 'Guidance',
};

export function HistoryView({
  history,
  onDeleteItem,
  onClearHistory,
  onNavigate,
}: HistoryViewProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(history[0]?.id ?? null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
      if (filter !== 'all' && item.category !== filter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q)
      );
    });
  }, [history, filter, searchQuery]);

  const activeItem =
    filtered.find((item) => item.id === selectedId) || filtered[0] || null;

  const handleExport = (item: LearningHistoryItem) => {
    const markdown = `# ${item.title}\n\nCategory: ${item.category} · ${item.subtitle}\nDate: ${item.createdAt}\n\n## Prompt\n\n${item.prompt}\n\n## AURA AI Response\n\n${item.response}\n`;
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aura-ai-${item.category}-${item.id}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (history.length === 0) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111827]">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-violet-700 dark:bg-slate-800 dark:text-sky-400">
          <History className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
          Your learning archive is empty
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-300">
          Every subject lesson, coding walkthrough, mentor chat, and study plan you generate will be
          saved here for quick revision.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('subject')}
          className="mt-5 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500"
        >
          Start Studying
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Filter & Search Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
          {(Object.keys(CATEGORY_LABELS) as CategoryFilter[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === cat
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search past notes..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/40 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="max-h-[620px] divide-y divide-slate-200 overflow-y-auto rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111827] lg:col-span-5">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching entries found.
            </div>
          ) : (
            filtered.map((item) => {
              const isSelected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`block w-full p-4 text-left transition-colors ${
                    isSelected
                      ? 'bg-violet-50/70 dark:bg-violet-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-violet-700 dark:text-sky-400">
                      {CATEGORY_LABELS[item.category]}
                    </span>
                    <span className="tabular-nums">{item.createdAt}</span>
                  </div>
                  <p className="mt-1 truncate font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {item.subtitle}
                  </p>
                </button>
              );
            })
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111827] lg:col-span-7">
          {activeItem ? (
            <div>
              <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-violet-700 dark:text-sky-400">
                      {CATEGORY_LABELS[activeItem.category]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeItem.subtitle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{activeItem.createdAt}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                    {activeItem.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleExport(activeItem)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export .md</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(activeItem.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    aria-label="Delete entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Your Question / Prompt
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800 dark:text-slate-200">
                  {activeItem.prompt}
                </p>
              </div>

              <MarkdownRenderer content={activeItem.response} />
            </div>
          ) : (
            <div className="flex min-h-[300px] items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Select a learning record from the list to review it.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
