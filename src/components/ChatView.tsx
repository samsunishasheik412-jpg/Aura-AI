import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  GraduationCap,
  Send,
  Trash2,
  User,
} from 'lucide-react';
import { sendChatMessage } from '../services/api';
import type { ChatMessage } from '../types/zeno';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ChatViewProps {
  messages: ChatMessage[];
  onUpdateMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onSaveHistory: (entry: {
    category: 'chat';
    title: string;
    subtitle: string;
    prompt: string;
    response: string;
  }) => void;
  pendingSeed: string | null;
  onClearSeed: () => void;
}

const STARTER_PROMPTS = [
  'Can you explain recursion using a real-world analogy and then quiz me?',
  'I get confused between speed, velocity, and acceleration. Help me distinguish them.',
  'How should I structure my notes for Calculus and Data Structures?',
  'Check my understanding of how HTTP requests and REST APIs work.',
];

export function ChatView({
  messages,
  onUpdateMessages,
  onSaveHistory,
  pendingSeed,
  onClearSeed,
}: ChatViewProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const submitMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMessages = [...messages, userMsg];
    onUpdateMessages(nextMessages);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const historyPayload = messages.slice(-14).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const data = await sendChatMessage(trimmed, historyPayload);

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      onUpdateMessages([...nextMessages, assistantMsg]);
      onSaveHistory({
        category: 'chat',
        title: trimmed.slice(0, 68),
        subtitle: `Personal Mentor · ${data.model}`,
        prompt: trimmed,
        response: data.reply,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pendingSeed && !loading) {
      const seed = pendingSeed;
      onClearSeed();
      void submitMessage(seed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingSeed]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitMessage(input);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const handleClearChat = () => {
    onUpdateMessages([]);
    setError(null);
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] min-h-[540px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
      {/* Chat Header */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Personal Mentor Chat
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ask doubts, request examples, or work through problems together
          </p>
        </div>

        <button
          type="button"
          onClick={handleClearChat}
          disabled={messages.length === 0 || loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear Chat</span>
        </button>
      </div>

      {/* Messages Viewport */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-2xl flex-col items-center justify-center py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 dark:bg-slate-800 dark:text-sky-400">
              <GraduationCap className="h-6 w-6" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
              Hi! What are you studying today?
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-300">
              Ask any academic question, share a coding problem, or ask for a quick concept check.
            </p>

            <div className="mt-6 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void submitMessage(prompt)}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left text-xs leading-relaxed text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50/50 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-violet-700 dark:hover:bg-slate-800"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-700 text-white dark:bg-violet-600">
                      <GraduationCap className="h-4 w-4" />
                    </span>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[78%] ${
                      isUser
                        ? 'bg-violet-700 text-white dark:bg-violet-600'
                        : 'border border-slate-200 bg-slate-50/80 text-slate-800 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-200'
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-4 text-[11px]">
                      <span
                        className={`font-semibold ${
                          isUser ? 'text-violet-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isUser ? 'You' : 'AURA AI'}
                      </span>
                      <span
                        className={`tabular-nums ${
                          isUser ? 'text-violet-200' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {msg.timestamp}
                      </span>
                    </div>

                    {isUser ? (
                      <p className="whitespace-pre-wrap text-[15px] leading-relaxed">
                        {msg.content}
                      </p>
                    ) : (
                      <MarkdownRenderer content={msg.content} />
                    )}

                    {!isUser && (
                      <div className="mt-2.5 flex justify-end border-t border-slate-200/70 pt-2 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-slate-500 hover:bg-slate-200/60 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-500" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-800 dark:bg-slate-800 dark:text-sky-300">
                      <User className="h-4 w-4" />
                    </span>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex gap-3 justify-start" aria-live="polite">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-700 text-white dark:bg-violet-600">
                  <GraduationCap className="h-4 w-4" />
                </span>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <span className="inline-flex gap-1">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-600 [animation-delay:-0.2s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-500 [animation-delay:-0.1s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-600" />
                    </span>
                    <span>AURA AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="mx-4 mb-2 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200 sm:mx-6"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitMessage(input);
        }}
        className="border-t border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0F1629] sm:px-6"
      >
        <div className="mx-auto flex max-w-3xl items-end gap-3">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AURA AI anything... (Press Enter to send, Shift+Enter for new line)"
            className="flex-1 resize-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 dark:bg-violet-600 dark:hover:bg-violet-500 whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </form>
    </div>
  );
}
