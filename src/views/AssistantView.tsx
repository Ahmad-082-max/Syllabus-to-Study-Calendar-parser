import React, { useState } from 'react';
import { ChatMessage } from '../types';
import { useSyllabi } from '../context/SyllabiContext';

const STARTER_PROMPTS = [
  "Plan my study blocks before Sunday's CS-301 Midterm",
  "Break down Gauss's Law Lab Report into steps",
  'How should I fit the missed Eigenvalues session?',
];

export const AssistantView: React.FC = () => {
  const { state, appendChatMessages, clearChat } = useSyllabi();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const buildContextSummary = () => {
    const courseLines = state.courses
      .map((c) => `${c.code} (${c.name}): ${c.progress}% done, priority=${c.priority}, next=${c.nextMilestone}`)
      .join('\n');
    const taskLines = state.tasks
      .map((t) => `- [${t.completed ? 'x' : ' '}] ${t.title} (${t.courseCode}, ${t.durationMinutes}m)`)
      .join('\n');
    const deadlineLines = state.deadlines
      .map((d) => `- ${d.title} (${d.courseCode}) due ${d.dateBadge}`)
      .join('\n');
    return `Courses:\n${courseLines}\n\nToday's Tasks:\n${taskLines}\n\nDeadlines:\n${deadlineLines}\n\nPreferences: ${state.preferences.preferredDays.join(', ')}, max ${state.preferences.maxDailyHours}h/day, cadence=${state.preferences.cadence}.`;
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: 'Just now',
    };

    const nextHistory = [...state.chatMessages, userMsg];
    appendChatMessages([userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          academicContext: buildContextSummary(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI assistant request failed.');
      }

      const assistantMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: 'Just now',
      };
      appendChatMessages([assistantMsg]);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach AI assistant.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-gutter-md">
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm flex flex-col min-h-[600px]">
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-primary" aria-hidden="true">
              smart_toy
            </span>
            <div>
              <h2 className="font-title text-title-lg text-on-surface">
                Academic Planning Assistant
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Synced with {state.courses.length} courses and {state.deadlines.length} upcoming deadlines
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearChat}
            className="px-gutter-sm py-gutter-xs text-on-surface-variant hover:text-on-surface border border-outline-variant rounded font-label text-label-md"
          >
            Reset chat
          </button>
        </header>

        {/* Messages */}
        <div className="flex-1 p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto">
          {state.chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col gap-gutter-xs max-w-3xl ${
                msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'
              }`}
            >
              <div
                className={`px-gutter-md py-gutter-sm rounded-md font-body text-body-md whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface border border-outline-variant'
                }`}
              >
                {msg.content}
              </div>
              <span className="font-body text-body-sm text-on-surface-variant">
                {msg.role === 'user' ? 'You' : 'Syllabi Assistant'} · {msg.timestamp}
              </span>
            </div>
          ))}

          {sending && (
            <div className="self-start px-gutter-md py-gutter-sm rounded-md bg-surface-container-low border border-outline-variant font-body text-body-sm text-on-surface-variant">
              Drafting study plan...
            </div>
          )}

          {errorMsg && (
            <div className="p-gutter-sm bg-error-container text-on-error-container rounded font-body text-body-sm">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Starter Prompts & Input */}
        <footer className="p-gutter-md border-t border-outline-variant flex flex-col gap-gutter-sm bg-surface-container-low/50">
          <div className="flex flex-wrap gap-gutter-xs">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={sending}
                onClick={() => sendMessage(prompt)}
                className="px-gutter-sm py-gutter-xs bg-surface-container-lowest border border-outline-variant rounded font-label text-label-md text-on-surface hover:border-primary hover:text-primary transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-gutter-sm"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about exam prep, task prioritization, or weekly workload..."
              className="flex-1 rounded border border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-primary text-on-primary rounded font-label text-label-lg hover:opacity-95 disabled:opacity-50 shrink-0"
            >
              <span>Send</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                send
              </span>
            </button>
          </form>
        </footer>
      </section>
    </div>
  );
};
