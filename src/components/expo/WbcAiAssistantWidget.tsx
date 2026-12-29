import { useState, type FormEvent } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const AGENT_MODES = [
  { id: 'expo-guide', label: 'Expo Guide', starter: 'Which hall covers Real Estate & how do I enter the 3D Virtual Expo?' },
  { id: 'b2b-sourcing', label: 'B2B Sourcing Agent', starter: 'How do I source 1,000 LED lights using MOQ and RFQ on WBC?' },
  { id: 'investor-advisor', label: 'Investor Advisor', starter: 'What are the 8 controlled services in the Investor Collaboration Program?' },
  { id: 'booth-pitch', label: 'Booth Pitch Helper', starter: 'Write a short 3-line booth intro for a textile exporter from Pakistan.' },
] as const;

export function WbcAiAssistantWidget() {
  const [mode, setMode] = useState<string>(AGENT_MODES[0].id);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Welcome to WBC AI Business Assistant. Choose a specialist mode above and ask about the 3D/2D Virtual Expo, B2B sourcing, Live Business TV, Real Estate classifieds, Study Abroad compliance, or Investor Matching.',
    },
  ]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;
    setError('');
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setLoading(true);
    try {
      const resp = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, mode }),
      });
      const data = (await resp.json()) as { reply?: string; error?: string };
      if (!resp.ok || !data.reply) {
        throw new Error(data.error || 'Unable to get a response from the AI Business Assistant.');
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply! }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Business Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const currentMode = AGENT_MODES.find((m) => m.id === mode) ?? AGENT_MODES[0];

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      <div className="bg-[#0B1F3A] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#C9A44C]/40">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#C9A44C]/20 border border-[#C9A44C]/60 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5 text-[#ffcf33]" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">WBC AI Business Assistant</h3>
            <p className="text-xs text-slate-300">
              Guided business advisor for exhibitors, buyers, investors, and visitors across WBC Global Live.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {AGENT_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                mode === m.id
                  ? 'bg-[#C9A44C] text-[#050f1e]'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
          {messages.map((msg, idx) => (
            <div
              key={`${msg.role}-${idx}`}
              className={`rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                msg.role === 'user'
                  ? 'bg-[#0B1F3A] text-white ml-auto max-w-[85%]'
                  : 'bg-slate-100 text-slate-800 mr-auto max-w-[90%] border border-slate-200'
              }`}
            >
              {msg.text}
            </div>
          ))}
          {loading && (
            <div className="inline-flex items-center gap-2 text-xs text-slate-500 px-3 py-2">
              <Sparkles className="w-3.5 h-3.5 text-[#9f791e] animate-pulse" />
              <span>Preparing answer...</span>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => sendMessage(currentMode.starter)}
            className="text-[11px] font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 border border-slate-200 px-3 py-1.5 rounded-md cursor-pointer"
          >
            Try: &ldquo;{currentMode.starter}&rdquo;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask ${currentMode.label}...`}
            className="flex-1 px-4 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0B1F3A] hover:bg-[#132f57] disabled:opacity-50 text-white text-xs sm:text-sm font-bold rounded-md cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Ask</span>
          </button>
        </form>

        <p className="text-[11px] text-slate-500">
          Note: WBC provides consultancy guidance and introductions only — we do not process visas, employment visas, or jobs.
        </p>
      </div>
    </section>
  );
}
