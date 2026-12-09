'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Bot, CloudSun, Compass, Send, Sparkles, TrendingUp, User } from 'lucide-react';
import { CROPS, LOCATIONS } from '@/lib/data';
import { useMandi } from '@/context/MandiContext';
import { AiBadge, Badge, Card, PageHeader } from '@/components/ui';
import { Language } from '@/types';

interface ChatCards {
  cropName: string;
  bestMandi: {
    name: string;
    distanceKm: number;
    modalPrice: number;
    netRealization: number;
    netPerQuintal: number;
    expenses: number;
  } | null;
  forecast: {
    trend: string;
    pctChange7d: number;
    confidence: string;
  } | null;
  weather: {
    tempC: number;
    condition: string;
    transportRisk: string;
    isLive: boolean;
  };
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sourceNote?: string;
  cards?: ChatCards;
}

function FormattedMarkdown({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={i} className="text-base font-bold text-emerald-950 pt-1">
              {renderBold(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
              <span>{renderBold(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={i}>{renderBold(trimmed)}</p>;
      })}
    </div>
  );
}

function renderBold(input: string) {
  const parts = input.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={idx} className="font-bold text-emerald-950">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export default function ChatPage() {
  const {
    language,
    setLanguage,
    t,
    selectedCropId,
    setSelectedCropId,
    selectedLocationId,
    setSelectedLocationId,
    quantityQuintals,
  } = useMandi();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        language === 'mr'
          ? 'नमस्कार! मी **मंडी AI** आहे. तुमच्या निवडलेल्या पिकाचे मंडी भाव, वाहतूक खर्च वजा करून निव्वळ नफा आणि हवामान जोखीम याबद्दल मराठी, हिंदी किंवा इंग्रजीमध्ये विचारा.'
          : language === 'hi'
            ? 'नमस्ते! मैं **मंडी AI** हूँ। अपनी फसल के मंडी भाव, परिवहन खर्च के बाद शुद्ध लाभ और मौसम जोखिम के बारे में हिंदी, मराठी या अंग्रेज़ी में पूछें।'
            : 'Namaste! I am **Mandi AI**. Ask me about today’s mandi prices, transport-adjusted net profit, 7-day price forecasts, or rain risks in English, Marathi, or Hindi.',
      sourceNote: 'Grounded in MANDISETU Market & Weather Data',
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!promptText) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language,
          cropId: selectedCropId,
          locationId: selectedLocationId,
          quantity: quantityQuintals,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply ?? 'Unable to generate response right now.',
          sourceNote: data.sourceNote,
          cards: data.cards,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'Connection issue while reaching Mandi AI backend. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t.chat.title}
        description={t.chat.subtitle}
        badge={<AiBadge label="Multilingual Gemini Assistant" />}
      />

      {/* Context & Language Bar */}
      <Card className="p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.id}>{c.crop_name}</option>
              ))}
            </select>
            <select
              value={selectedLocationId}
              onChange={(e) => setSelectedLocationId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold"
            >
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
            <Badge variant="slate">{quantityQuintals} Quintals</Badge>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'mr', label: 'मराठी' },
                { code: 'hi', label: 'हिन्दी' },
              ] as { code: Language; label: string }[]
            ).map((l) => (
              <button
                key={l.code}
                onClick={() => setLanguage(l.code)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  language === l.code ? 'bg-emerald-700 text-white' : 'text-slate-600'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Chat Thread */}
        <Card className="lg:col-span-8 flex flex-col h-[620px] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    msg.role === 'user' ? 'bg-emerald-700 text-white' : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                <div className={`max-w-[85%] space-y-2.5 ${msg.role === 'user' ? 'items-end' : ''}`}>
                  <div
                    className={`rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#f6faf7] border border-emerald-900/10 text-slate-800'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <p className="text-sm">{msg.content}</p>
                    ) : (
                      <FormattedMarkdown text={msg.content} />
                    )}
                  </div>

                  {/* Embedded Rich Data Cards inside AI Responses */}
                  {msg.cards?.bestMandi && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="rounded-xl border border-emerald-200 bg-white p-3 text-xs">
                        <div className="flex items-center gap-1 font-bold text-emerald-800">
                          <Compass className="h-3.5 w-3.5" /> Best Mandi
                        </div>
                        <div className="mt-1 font-bold text-emerald-950 truncate">{msg.cards.bestMandi.name}</div>
                        <div className="text-slate-500 mt-0.5 tabular-nums">
                          Net: ₹{msg.cards.bestMandi.netRealization.toLocaleString('en-IN')} ({msg.cards.bestMandi.distanceKm} km)
                        </div>
                      </div>

                      {msg.cards.forecast && (
                        <div className="rounded-xl border border-amber-200 bg-white p-3 text-xs">
                          <div className="flex items-center gap-1 font-bold text-amber-800">
                            <TrendingUp className="h-3.5 w-3.5" /> 7-Day Est.
                          </div>
                          <div className="mt-1 font-bold text-emerald-950">
                            {msg.cards.forecast.trend} ({msg.cards.forecast.pctChange7d >= 0 ? '+' : ''}
                            {msg.cards.forecast.pctChange7d}%)
                          </div>
                          <div className="text-slate-500 mt-0.5">Conf: {msg.cards.forecast.confidence}</div>
                        </div>
                      )}

                      <div className="rounded-xl border border-sky-200 bg-white p-3 text-xs">
                        <div className="flex items-center gap-1 font-bold text-sky-800">
                          <CloudSun className="h-3.5 w-3.5" /> Weather
                        </div>
                        <div className="mt-1 font-bold text-emerald-950">
                          {msg.cards.weather.tempC}°C • {msg.cards.weather.condition}
                        </div>
                        <div className="text-slate-500 mt-0.5">Transit Risk: {msg.cards.weather.transportRisk}</div>
                      </div>
                    </div>
                  )}

                  {msg.sourceNote && (
                    <div className="text-[11px] text-slate-400 px-1 flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-emerald-600" /> {msg.sourceNote}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <Bot className="h-4 w-4 animate-pulse" />
                </div>
                <div className="rounded-2xl bg-[#f6faf7] border border-emerald-900/10 px-4 py-3 text-xs font-medium text-slate-500">
                  {t.chat.thinking}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="border-t border-slate-100 bg-white p-3.5 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chat.placeholder}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{t.chat.send}</span>
            </button>
          </form>
        </Card>

        {/* Suggested Prompts Sidebar */}
        <Card className="lg:col-span-4 p-5 h-fit space-y-4">
          <h3 className="text-sm font-bold text-emerald-950">{t.chat.suggestedTitle}</h3>
          <div className="space-y-2">
            {t.chat.prompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => sendMessage(prompt)}
                className="w-full text-left rounded-xl border border-emerald-900/10 bg-emerald-50/50 hover:bg-emerald-100/70 px-3.5 py-2.5 text-xs font-medium text-emerald-950 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-900 leading-relaxed">
            <strong>Accuracy Guarantee:</strong> Mandi AI only quotes prices, transport calculations, and weather
            forecasts retrieved by MANDISETU APIs—never invented market rates.
          </div>
        </Card>
      </div>
    </div>
  );
}
