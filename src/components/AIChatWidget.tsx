import React, { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, Send, Sparkles, X, ArrowUpRight, LoaderCircle } from 'lucide-react';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const WHATSAPP_NUMBER = '2348091475555';

export const AIChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Hello! Welcome to 1704 Avenue. I can help with printing, corporate branding, packaging, invitations and event stationery. What would you like to create?',
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, open]);

  const sendMessage = async () => {
    const text = draft.trim();
    if (!text || loading) return;
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setDraft('');
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages.slice(-12) }),
      });
      const data = await response.json();
      if (!response.ok || !data.reply) throw new Error(data.error || 'Please try again.');
      setMessages((current) => [...current, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The assistant is temporarily unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const whatsappMessage = [
    'Hello 1704 Avenue, I would like to follow up on an enquiry from your website.',
    '',
    ...messages.map((message) => `${message.role === 'user' ? 'Customer' : '1704 AI Assistant'}: ${message.content}`),
    '',
    'Please assist me with the next steps and a quotation. Thank you.',
  ].join('\n');
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-[70] no-print">
      {open && (
        <section
          className="mb-3 flex h-[min( min(680px, calc(100dvh-110px)), 620px)] w-[min( calc(100vw-2rem), 390px)] flex-col overflow-hidden rounded-2xl border border-[#E6DDF2] bg-white shadow-2xl shadow-[#27054B]/25"
          aria-label="1704 Avenue AI customer assistant"
        >
          <header className="flex items-center gap-3 bg-[#3B0A6E] px-4 py-4 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
              <Bot size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-tight">1704 Avenue Assistant</p>
              <p className="mt-1 text-xs text-white/75">Here to help with your enquiry</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 hover:bg-white/15">
              <X size={19} />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FBF9FD] px-3 py-4">
            <div className="mx-auto mb-2 flex w-fit items-center gap-1.5 rounded-full bg-[#F0E8F7] px-3 py-1 text-[10px] font-medium text-[#54247A]">
              <Sparkles size={12} /> AI-powered customer support
            </div>
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${message.role === 'user' ? 'rounded-br-md bg-[#3B0A6E] text-white' : 'rounded-bl-md border border-[#EEE7F3] bg-white text-[#28212E] shadow-sm'}`}>
                  {message.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-[#EEE7F3] bg-white px-3.5 py-3 text-xs text-[#6B5A78]">
                  <LoaderCircle size={15} className="animate-spin" /> Preparing a reply…
                </div>
              </div>
            )}
            {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-[#EEE7F3] bg-white p-3">
            <div className="flex items-end gap-2 rounded-xl border border-[#E6DDF2] bg-[#FBF9FD] p-2 focus-within:border-[#8A5AAE]">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder="Ask us anything…"
                rows={1}
                maxLength={1200}
                className="max-h-24 min-h-9 flex-1 resize-none bg-transparent px-1 py-2 text-sm text-[#21172B] outline-none placeholder:text-[#9A8FA3]"
              />
              <button type="button" onClick={() => void sendMessage()} disabled={!draft.trim() || loading} aria-label="Send message" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#3B0A6E] text-white transition hover:bg-[#27054B] disabled:cursor-not-allowed disabled:opacity-40">
                <Send size={16} />
              </button>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#EAF7EE] px-3 py-2 text-xs font-semibold text-[#176B37] transition hover:bg-[#DDF1E3]"
            >
              <MessageCircle size={16} /> Send this enquiry to WhatsApp <ArrowUpRight size={14} />
            </a>
            <p className="mt-1.5 text-center text-[10px] leading-relaxed text-[#93889B]">
              WhatsApp opens with your conversation ready. Tap Send there to share it with our team.
            </p>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? 'Close customer assistant' : 'Chat with 1704 Avenue'}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#3B0A6E] text-white shadow-xl shadow-[#27054B]/30 ring-4 ring-white transition hover:scale-105 hover:bg-[#27054B]"
      >
        {open ? <X size={23} /> : <MessageCircle size={25} />}
      </button>
    </div>
  );
};
