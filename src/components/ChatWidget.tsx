import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp, Bot, Eraser, Loader2, MessageCircle, Sparkles, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  'What does this app do?',
  'Who are the top insider buyers?',
  'Explain the active alerts',
  'What is a promoter pledge?',
];

function sessionId(): string {
  const KEY = 'insiderwatch_chat_session';
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = `s-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
    localStorage.setItem(KEY, id);
  }
  return id;
}

function renderInline(text: string): (string | JSX.Element)[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i} className="font-semibold text-white">{p.slice(2, -2)}</strong>;
    if (p.startsWith('`') && p.endsWith('`')) return <code key={i} className="mono rounded bg-navy-800 px-1 py-0.5 text-[11px] text-brand-300">{p.slice(1, -1)}</code>;
    return <span key={i}>{p}</span>;
  });
}

function BotReply({ content }: { content: string }) {
  const blocks = content.split('\n');
  const out: JSX.Element[] = [];
  let list: string[] = [];

  const flush = (key: string) => {
    if (list.length) {
      out.push(
        <ul key={key} className="my-1 space-y-1 pl-1">
          {list.map((li, i) => (
            <li key={i} className="flex gap-1.5 text-[13px] leading-relaxed text-slate-300">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand-400" />
              <span>{renderInline(li)}</span>
            </li>
          ))}
        </ul>
      );
      list = [];
    }
  };

  blocks.forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      list.push(trimmed.slice(2));
    } else {
      flush(`l${i}`);
      if (trimmed) {
        out.push(
          <p key={i} className="my-1 text-[13px] leading-relaxed text-slate-300">
            {renderInline(trimmed)}
          </p>
        );
      }
    }
  });
  flush('end');

  return <div>{out}</div>;
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sid = useRef(sessionId());

  useEffect(() => {
    if (open && !loaded) {
      setLoaded(true);
      supabase
        .from('chat_messages')
        .select('id, role, content')
        .eq('session_id', sid.current)
        .order('created_at', { ascending: true })
        .limit(50)
        .then(({ data, error: err }) => {
          if (err) {
            setError(err.message);
            return;
          }
          if (data && data.length > 0) setMessages(data as ChatMessage[]);
        });
    }
  }, [open, loaded]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading, open]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading) return;

    setInput('');
    setError(null);
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: message };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    supabase
      .from('chat_messages')
      .insert({ session_id: sid.current, role: 'user', content: message })
      .then(({ error: err }) => {
        if (err) console.warn('Failed to persist user message:', err.message);
      });

    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/insider-chat`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          message,
          history: messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok) throw new Error(`Assistant unavailable (${res.status})`);
      const data = (await res.json()) as { reply?: string; error?: string };
      if (data.error || !data.reply) throw new Error(data.error || 'Empty response from assistant');

      const reply = data.reply;
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', content: reply }]);
      supabase
        .from('chat_messages')
        .insert({ session_id: sid.current, role: 'assistant', content: reply })
        .then(({ error: err }) => {
          if (err) console.warn('Failed to persist assistant reply:', err.message);
        });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function clearChat() {
    setMessages([]);
    setError(null);
    const { error: err } = await supabase.from('chat_messages').delete().eq('session_id', sid.current);
    if (err) setError(err.message);
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 z-50 flex h-[540px] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-navy-700 bg-navy-900 shadow-2xl sm:right-6"
          >
            <div className="flex items-center justify-between border-b border-navy-800 bg-navy-950/60 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white">
                  <Bot size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">InsiderWatch Assistant</p>
                  <p className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-slate-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-bull-500" /> Answers from live data
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearChat}
                  title="Clear conversation"
                  className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-navy-800 hover:text-slate-300"
                >
                  <Eraser size={15} />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  title="Close chat"
                  className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-navy-800 hover:text-slate-300"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {messages.length === 0 && !loading && (
                <div className="pt-4">
                  <div className="mb-4 flex items-start gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-500/15 text-brand-400 ring-1 ring-brand-500/25">
                      <Sparkles size={14} />
                    </span>
                    <div className="rounded-xl rounded-tl-sm bg-navy-800/70 px-3 py-2.5">
                      <p className="text-[13px] leading-relaxed text-slate-300">
                        Hi! I'm your InsiderWatch guide. Ask me what the app does, what the alerts mean, or about any
                        disclosed transaction in the data.
                      </p>
                    </div>
                  </div>
                  <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Try asking</p>
                  <div className="space-y-1.5">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => send(s)}
                        className="w-full rounded-lg border border-navy-700 bg-navy-800/50 px-3 py-2 text-left text-xs text-slate-300 transition-colors hover:border-brand-500/40 hover:text-white"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m) =>
                m.role === 'user' ? (
                  <div key={m.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-xl rounded-br-sm bg-brand-500 px-3 py-2 text-[13px] leading-relaxed text-white">
                      {m.content}
                    </div>
                  </div>
                ) : (
                  <div key={m.id} className="flex items-start gap-2">
                    <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand-500/15 text-brand-400 ring-1 ring-brand-500/25">
                      <Bot size={12} />
                    </span>
                    <div className="min-w-0 max-w-[88%]">
                      <BotReply content={m.content} />
                    </div>
                  </div>
                )
              )}

              {loading && (
                <div className="flex items-center gap-2 pl-1">
                  <Loader2 size={14} className="animate-spin text-brand-400" />
                  <span className="text-xs text-slate-500">Checking the live data…</span>
                </div>
              )}

              {error && (
                <div className="rounded-lg border border-bear-500/30 bg-bear-500/10 px-3 py-2 text-xs text-bear-400">
                  {error}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="border-t border-navy-800 bg-navy-950/60 p-3"
            >
              <div className="flex items-end gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  rows={1}
                  placeholder="Ask about disclosures, alerts, or the app…"
                  className="max-h-24 flex-1 resize-none rounded-xl border border-navy-700 bg-navy-800/70 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white transition-colors hover:bg-brand-600 disabled:opacity-40"
                >
                  <ArrowUp size={16} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-4 z-50 flex h-13 w-13 items-center justify-center rounded-full bg-brand-500 text-white shadow-xl glow-brand sm:right-6"
        style={{ height: 52, width: 52 }}
        title="Chat with the InsiderWatch Assistant"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </motion.button>
    </>
  );
}
