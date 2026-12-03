import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ChatView } from './components/ChatView';
import { CodingView } from './components/CodingView';
import { GuidanceView } from './components/GuidanceView';
import { HistoryView } from './components/HistoryView';
import { OverviewView } from './components/OverviewView';
import { Sidebar } from './components/Sidebar';
import { SubjectView } from './components/SubjectView';
import { TopBar } from './components/TopBar';
import { fetchHealth } from './services/api';
import type { ChatMessage, HealthStatus, LearningHistoryItem, NavSection, StudyGoal } from './types/zeno';

const HISTORY_STORAGE_KEY = 'zeno_ai_learning_history_v1';
const GOALS_STORAGE_KEY = 'zeno_ai_study_goals_v1';
const THEME_STORAGE_KEY = 'zeno_ai_theme_v1';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [pendingChatSeed, setPendingChatSeed] = useState<string | null>(null);
  const [history, setHistory] = useState<LearningHistoryItem[]>(() =>
    loadStoredJson<LearningHistoryItem[]>(HISTORY_STORAGE_KEY, [])
  );
  const [goals, setGoals] = useState<StudyGoal[]>(() =>
    loadStoredJson<StudyGoal[]>(GOALS_STORAGE_KEY, [])
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      window.localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals));
    } catch {
      // Ignore storage quota errors
    }
  }, [goals]);

  useEffect(() => {
    fetchHealth()
      .then((status) => setHealth(status))
      .catch(() => setHealth(null));
  }, []);

  const handleSaveHistory = (entry: {
    category: LearningHistoryItem['category'];
    title: string;
    subtitle: string;
    prompt: string;
    response: string;
  }) => {
    const item: LearningHistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...entry,
      createdAt: new Date().toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setHistory((prev) => [item, ...prev].slice(0, 60));
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleAddGoal = (text: string) => {
    setGoals((prev) => {
      if (prev.some((g) => g.text.toLowerCase() === text.toLowerCase())) return prev;
      return [
        {
          id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text,
          completed: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const handleToggleGoal = (id: string) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, completed: !g.completed } : g))
    );
  };

  const handleDeleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const handleDiscussInChat = (seedMessage: string) => {
    setPendingChatSeed(seedMessage);
    setActiveSection('chat');
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B1020] dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        historyCount={history.length}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onStartChat={() => setActiveSection('chat')}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {health && !health.configured && (
            <div
              role="status"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3.5 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
              <div>
                <p className="font-semibold">OpenRouter API key needed for live AI responses</p>
                <p className="mt-0.5 text-xs leading-relaxed">
                  Add <code className="font-mono font-semibold">OPENROUTER_API_KEY</code> in your
                  environment Secrets (or <code className="font-mono">.env</code>) to connect AURA
                  AI to Llama ({health.model}).
                </p>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeSection === 'overview' && (
                <OverviewView
                  onNavigate={setActiveSection}
                  history={history}
                  goals={goals}
                />
              )}
              {activeSection === 'subject' && (
                <SubjectView
                  onSaveHistory={handleSaveHistory}
                  onDiscussInChat={handleDiscussInChat}
                />
              )}
              {activeSection === 'coding' && (
                <CodingView
                  onSaveHistory={handleSaveHistory}
                  onDiscussInChat={handleDiscussInChat}
                />
              )}
              {activeSection === 'chat' && (
                <ChatView
                  messages={chatMessages}
                  onUpdateMessages={setChatMessages}
                  onSaveHistory={handleSaveHistory}
                  pendingSeed={pendingChatSeed}
                  onClearSeed={() => setPendingChatSeed(null)}
                />
              )}
              {activeSection === 'guidance' && (
                <GuidanceView
                  goals={goals}
                  onAddGoal={handleAddGoal}
                  onToggleGoal={handleToggleGoal}
                  onDeleteGoal={handleDeleteGoal}
                  onSaveHistory={handleSaveHistory}
                />
              )}
              {activeSection === 'history' && (
                <HistoryView
                  history={history}
                  onDeleteItem={handleDeleteHistoryItem}
                  onClearHistory={handleClearHistory}
                  onNavigate={setActiveSection}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
