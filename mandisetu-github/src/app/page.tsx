'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Calculator,
  CheckCircle2,
  CloudSun,
  Compass,
  Droplets,
  Globe,
  Menu,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  TrendingUp,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { CROPS, INITIAL_BUYERS, INITIAL_FARMER_GROUPS } from '@/lib/data';
import { rankMandisForFarmer } from '@/lib/mandi-engine';
import { useMandi } from '@/context/MandiContext';
import { Reveal } from '@/components/Reveal';
import { LiveMandiMap } from '@/components/LiveMandiMap';
import { Language } from '@/types';

const MULTILINGUAL_SAMPLES: { lang: string; question: string; answer: string }[] = [
  {
    lang: 'English',
    question: 'Where should I sell my onions?',
    answer:
      'For 40 Qtl from Nashik, Vashi APMC yields ₹1,03,234 est. net realization (₹2,840/qtl modal minus ₹10,366 freight & fees) — higher net than nearby local yards. (Demo Reference)',
  },
  {
    lang: 'मराठी',
    question: 'माझा कांदा कुठे विकावा?',
    answer:
      'नाशिकमधून ४० क्विंटल कांद्यासाठी वाशी APMC मध्ये ₹२,८४०/क्विंटल दराने वाहतूक वजा जाता ₹१,०३,२३४ निव्वळ नफा अपेक्षित आहे. (डेमो संदर्भ)',
  },
  {
    lang: 'हिन्दी',
    question: 'मेरा प्याज किस मंडी में बेचूं?',
    answer:
      'नासिक से 40 क्विंटल प्याज के लिए वाशी APMC में ₹2,840/क्विंटल भाव पर भाड़ा घटाकर ₹1,03,234 अनुमानित शुद्ध आय मिलती है। (डेमो संदर्भ)',
  },
];

export default function LandingPage() {
  const { language, setLanguage, prices, weather, selectedLocationId, quantityQuintals } = useMandi();
  const [mobileMenu, setMobileMenu] = useState(false);

  // Interactive mini calculator state on landing page
  const [calcQty, setCalcQty] = useState(40);
  const [calcPrice, setCalcPrice] = useState(2680);
  const [calcExpenses, setCalcExpenses] = useState(8600);
  const calcGross = calcQty * calcPrice;
  const calcNet = calcGross - calcExpenses;

  // Interactive multilingual AI preview tab
  const [aiTabIdx, setAiTabIdx] = useState(0);

  const rankedOnion = useMemo(
    () =>
      rankMandisForFarmer({
        prices,
        locationId: selectedLocationId,
        quantityQuintals,
        grade: 'FAQ',
        transportMode: 'pickup_mini',
      }),
    [prices, selectedLocationId, quantityQuintals]
  );

  const bestMandi = rankedOnion[0];
  const currentTemp = weather?.current.temp_c ?? 28;
  const rainProb = weather?.forecast_7d[0]?.rain_probability ?? 10;
  const sampleGroup = INITIAL_FARMER_GROUPS[0];
  const sampleBuyers = INITIAL_BUYERS.slice(0, 3);

  return (
    <div id="top" className="min-h-screen bg-[#f7f8f5] text-[#0b2419] overflow-x-hidden">
      {/* FULL-SCREEN AERIAL HERO SECTION */}
      <section className="relative min-h-[94vh] flex flex-col justify-between overflow-hidden bg-emerald-950">
        {/* Aerial Agricultural Field Background */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src="/images/hero-fields.jpg"
            alt="Aerial view of lush green irrigated crop rows in Maharashtra"
            className="h-full w-full object-cover object-center animate-hero-bg"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#042419]/88 via-[#042419]/58 to-[#042419]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#042419]/75 via-transparent to-[#042419]/35" />
        </div>

        {/* Floating White Rounded Navbar */}
        <header className="relative z-30 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-5">
          <div className="flex items-center justify-between rounded-full bg-white/95 backdrop-blur-md px-4 sm:px-6 py-2.5 shadow-[0_14px_38px_-12px_rgba(4,36,25,0.45)] border border-white/70">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-900 text-white shadow-xs">
                <Sprout className="h-4 w-4" />
              </div>
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-emerald-950">MANDISETU</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-700">
              <a href="#top" className="text-emerald-900 font-bold">Home</a>
              <Link href="/find-mandi" className="hover:text-emerald-800 transition-colors">Market Intelligence</Link>
              <Link href="/advisor" className="hover:text-emerald-800 transition-colors">AI Advisor</Link>
              <Link href="/weather" className="hover:text-emerald-800 transition-colors">Weather</Link>
              <Link href="/marketplace" className="hover:text-emerald-800 transition-colors">Buyer Marketplace</Link>
            </nav>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Language Selector */}
              <div className="hidden sm:flex items-center rounded-full bg-[#f2f4ef] p-0.5 border border-emerald-950/10">
                <Globe className="h-3.5 w-3.5 text-emerald-800 ml-2 mr-1" />
                {(
                  [
                    { code: 'en', label: 'EN' },
                    { code: 'mr', label: 'मराठी' },
                    { code: 'hi', label: 'हिन्दी' },
                  ] as { code: Language; label: string }[]
                ).map((item) => (
                  <button
                    key={item.code}
                    onClick={() => setLanguage(item.code)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      language === item.code ? 'bg-emerald-900 text-white' : 'text-slate-600 hover:text-emerald-950'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <Link
                href="/dashboard"
                className="rounded-full bg-emerald-900 px-4 sm:px-5 py-2 text-xs font-bold text-white hover:bg-emerald-800 transition-all shadow-sm"
              >
                Get Started
              </Link>

              <button
                onClick={() => setMobileMenu((v) => !v)}
                className="lg:hidden rounded-full p-2 text-emerald-950 hover:bg-emerald-50"
                aria-label="Toggle navigation"
              >
                {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mobileMenu && (
            <div className="mt-2 rounded-3xl bg-white/95 backdrop-blur-md p-4 shadow-xl border border-emerald-950/10 lg:hidden flex flex-col gap-2 text-sm font-semibold text-emerald-950">
              <Link href="/" onClick={() => setMobileMenu(false)} className="px-3 py-2 rounded-xl hover:bg-emerald-50">Home</Link>
              <Link href="/find-mandi" onClick={() => setMobileMenu(false)} className="px-3 py-2 rounded-xl hover:bg-emerald-50">Market Intelligence</Link>
              <Link href="/advisor" onClick={() => setMobileMenu(false)} className="px-3 py-2 rounded-xl hover:bg-emerald-50">AI Advisor</Link>
              <Link href="/weather" onClick={() => setMobileMenu(false)} className="px-3 py-2 rounded-xl hover:bg-emerald-50">Weather</Link>
              <Link href="/marketplace" onClick={() => setMobileMenu(false)} className="px-3 py-2 rounded-xl hover:bg-emerald-50">Buyer Marketplace</Link>
            </div>
          )}
        </header>

        {/* Hero Main Content + Right Floating Cards */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Headline Column */}
            <div className="lg:col-span-6 animate-hero-enter">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-4 py-1.5 text-xs font-semibold text-emerald-100 mb-6">
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                AI Agriculture & Market Intelligence • PromptWars × HackAegis
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-extrabold tracking-tight text-white leading-[1.06] drop-shadow-sm">
                Smarter Markets.
                <br />
                <span className="text-emerald-300">Stronger Farmers.</span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-emerald-50/90 leading-relaxed max-w-xl">
                AI-powered agriculture intelligence that helps farmers discover better markets, understand price trends,
                and maximize net realization.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/find-mandi"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-emerald-950 shadow-xl hover:bg-emerald-50 transition-all"
                >
                  Explore Markets
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/chat"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-900/80 backdrop-blur-md border border-white/30 px-7 py-3.5 text-sm font-bold text-white hover:bg-emerald-800 transition-all"
                >
                  <Bot className="h-4 w-4 text-emerald-300" />
                  Meet Mandi AI
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-emerald-100/85">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" /> English • मराठी • हिन्दी
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" /> Transparent Demo & Live Feeds
                </span>
              </div>
            </div>

            {/* Right Column: Floating Card 1 & Card 2 */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              {/* Floating Card 1 — AI Market Intelligence */}
              <div className="glass-card rounded-3xl p-5 shadow-2xl animate-float-subtle">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-900">
                    AI Market Intelligence
                  </span>
                  <span className="rounded-full bg-[#fdf6ea] border border-[#ead6b3] px-2 py-0.5 text-[10px] font-bold text-[#8a5718]">
                    Demo Data
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <div className="text-xs text-slate-600 font-medium">Onion • Nashik (Lasalgaon)</div>
                    <div className="text-2xl font-extrabold text-emerald-950 tabular-nums mt-0.5">
                      ₹2,480 <span className="text-xs font-semibold text-slate-500">/ qtl</span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900">
                    <TrendingUp className="h-3 w-3" /> Increasing
                  </span>
                </div>

                {/* SVG Sparkline Price Trend Visualization */}
                <div className="mt-3 rounded-2xl bg-emerald-50/75 border border-emerald-900/10 p-2.5">
                  <svg viewBox="0 0 220 56" className="w-full h-12 overflow-visible">
                    <defs>
                      <linearGradient id="heroSpark" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#166c4c" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#166c4c" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 4,46 L 34,42 L 64,44 L 94,35 L 124,30 L 154,24 L 184,16 L 214,8 L 214,54 L 4,54 Z"
                      fill="url(#heroSpark)"
                    />
                    <path
                      d="M 4,46 L 34,42 L 64,44 L 94,35 L 124,30 L 154,24 L 184,16 L 214,8"
                      fill="none"
                      stroke="#166c4c"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx="214" cy="8" r="4" fill="#166c4c" stroke="#ffffff" strokeWidth="1.5" />
                  </svg>
                  <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 mt-1">
                    <span>Updated: 2026-12-09</span>
                    <span className="text-emerald-800 font-bold">+3.8% 7d est.</span>
                  </div>
                </div>
              </div>

              {/* Floating Card 2 — Smart Mandi Recommendation */}
              <div className="glass-dark rounded-3xl p-5 text-white shadow-2xl sm:mt-6">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    Smart Mandi Pick
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                    Demo Calc
                  </span>
                </div>

                <div className="mt-2.5 text-lg font-extrabold leading-snug">
                  {bestMandi?.mandi.name ?? 'Vashi APMC (Navi Mumbai)'}
                </div>

                <div className="mt-3 space-y-1.5 text-xs border-t border-white/15 pt-3">
                  <div className="flex justify-between">
                    <span className="text-emerald-100/75">Expected Gross (40 Qtl)</span>
                    <span className="font-bold tabular-nums">
                      ₹{(bestMandi?.gross_revenue ?? 113600).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-100/75">Transport & Mandi Fees</span>
                    <span className="font-bold text-amber-300 tabular-nums">
                      −₹{(bestMandi?.total_expenses ?? 10366).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm pt-1 border-t border-white/10">
                    <span className="font-semibold text-emerald-200">Est. Net Realization</span>
                    <span className="font-extrabold text-emerald-300 tabular-nums">
                      ₹{(bestMandi?.net_realization ?? 103234).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <p className="mt-2.5 text-[11px] text-emerald-100/80 leading-relaxed">
                  Highest net return after 160 km freight & APMC fees.
                </p>

                <Link
                  href="/find-mandi"
                  className="mt-3.5 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-white py-2 text-xs font-bold text-emerald-950 hover:bg-emerald-50 transition-colors"
                >
                  Explore Market <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Lower Floating Cards Row: Card 3 (Weather) & Card 4 (Mandi AI Assistant) */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Floating Card 3 — Weather Intelligence */}
            <div className="glass-card rounded-3xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-900">
                    Weather Intelligence
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                    {weather?.is_live ? 'Live Open-Meteo' : 'Demo Snapshot'}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <CloudSun className="h-7 w-7 text-amber-600" />
                    <span className="text-2xl font-extrabold text-emerald-950 tabular-nums">{currentTemp}°C</span>
                  </div>
                  <div className="text-xs text-slate-600 space-y-0.5">
                    <div className="flex items-center gap-1 font-semibold text-sky-900">
                      <Droplets className="h-3.5 w-3.5 text-sky-600" /> Rain Prob: {rainProb}%
                    </div>
                    <div>
                      Risk: <strong className="text-emerald-800">{weather?.transport_risk ?? 'Low'}</strong>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-600">
                  Dry short-term window favors onion curing & highway dispatch without moisture discount.
                </p>
              </div>

              <Link
                href="/weather"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-emerald-900/15 bg-white px-4 py-2 text-xs font-bold text-emerald-950 hover:bg-emerald-50 transition-colors"
              >
                7-Day Forecast →
              </Link>
            </div>

            {/* Floating Card 4 — Mandi AI Assistant */}
            <div className="glass-card rounded-3xl p-5 shadow-xl flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                  <Bot className="h-3.5 w-3.5 text-emerald-700" /> Mandi AI Assistant
                </span>
                <span className="rounded-full bg-emerald-950 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                  EN • मराठी • हिन्दी
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="inline-block rounded-2xl rounded-bl-xs bg-emerald-900 text-white px-3.5 py-2 font-medium">
                  &ldquo;Where should I sell my onions?&rdquo;
                </div>
                <div className="rounded-2xl rounded-tl-xs bg-white border border-emerald-950/10 px-3.5 py-2 text-slate-700">
                  <strong className="text-emerald-950">Mandi AI:</strong> Vashi APMC gives ₹1,03,234 est. net realization
                  (40 Qtl) after freight—beating local spot mandis. <em>(Demo reference)</em>
                </div>
              </div>

              <div className="flex justify-end">
                <Link
                  href="/chat"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-900 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 transition-colors"
                >
                  Ask Mandi AI <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: SMART MANDI FINDER & LIVE HIGH-PRICE MAP */}
      <section id="mandi-finder" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">01 • Smart Mandi Finder</span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-emerald-950">
                See which markets are trading highest live
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                Compare regional APMCs after deducting distance-based transport, loading, and commission fees—plus a live
                pulsing map highlighting peak-price mandis.
              </p>
            </div>
            <Link
              href="/find-mandi"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 transition-colors shrink-0"
            >
              <Compass className="h-4 w-4" /> Open Full Mandi Finder
            </Link>
          </div>

          <LiveMandiMap showDashboardLink />
        </Reveal>
      </section>

      {/* SECTION 2 & 3: AI MARKET FORECAST + WEATHER INTELLIGENCE */}
      <section className="bg-[#f1ece3]/65 border-y border-[#e2d8c7] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 2. AI Market Forecast */}
          <Reveal>
            <div className="rounded-3xl bg-white p-7 sm:p-8 shadow-sm border border-emerald-950/8 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">02 • AI Market Forecast</span>
                  <span className="rounded-full bg-[#fdf6ea] border border-[#ead6b3] px-2.5 py-0.5 text-[11px] font-bold text-[#8a5718]">
                    Statistical Estimate Only
                  </span>
                </div>
                <h3 className="mt-3 text-2xl font-extrabold text-emerald-950">
                  7 & 15-Day Moving-Average Trend Analysis
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Built on real time-series moving averages, linear trend regression, and residual confidence bands—with
                  Gemini translating numbers into farmer-friendly advice. Refuses to fabricate forecasts when history is
                  insufficient.
                </p>

                <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-[#f7f8f5] p-3">
                    <div className="text-[11px] text-slate-500">Onion (7d Est.)</div>
                    <div className="text-lg font-extrabold text-emerald-800 mt-0.5">+3.8%</div>
                  </div>
                  <div className="rounded-2xl bg-[#f7f8f5] p-3">
                    <div className="text-[11px] text-slate-500">Confidence</div>
                    <div className="text-lg font-extrabold text-emerald-950 mt-0.5">85 / 100</div>
                  </div>
                  <div className="rounded-2xl bg-[#f7f8f5] p-3">
                    <div className="text-[11px] text-slate-500">Best Window</div>
                    <div className="text-sm font-extrabold text-emerald-950 mt-1">Days 6–10</div>
                  </div>
                </div>
              </div>

              <Link
                href="/forecast"
                className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-emerald-800 hover:gap-3 transition-all"
              >
                Explore Market Forecast <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          {/* 3. Weather Intelligence */}
          <Reveal delayMs={100}>
            <div className="rounded-3xl bg-white p-7 sm:p-8 shadow-sm border border-emerald-950/8 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">03 • Weather Intelligence</span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                    {weather?.is_live ? 'Live Meteorological API' : '7-Day Weather'}
                  </span>
                </div>
                <h3 className="mt-3 text-2xl font-extrabold text-emerald-950">
                  Harvest Timing & Rain Transit Risk
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Short-term 7-day temperature, rainfall probability, and wind forecasts translated into crop-specific
                  curing advice and truck tarpaulin warnings—clearly separated from long-term climate claims.
                </p>

                <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-sky-50/70 p-3">
                    <div className="text-[11px] text-slate-500">Current Temp</div>
                    <div className="text-lg font-extrabold text-emerald-950 mt-0.5 tabular-nums">{currentTemp}°C</div>
                  </div>
                  <div className="rounded-2xl bg-sky-50/70 p-3">
                    <div className="text-[11px] text-slate-500">Rain Chance</div>
                    <div className="text-lg font-extrabold text-sky-800 mt-0.5 tabular-nums">{rainProb}%</div>
                  </div>
                  <div className="rounded-2xl bg-sky-50/70 p-3">
                    <div className="text-[11px] text-slate-500">Transit Risk</div>
                    <div className="text-lg font-extrabold text-emerald-800 mt-0.5">{weather?.transport_risk ?? 'Low'}</div>
                  </div>
                </div>
              </div>

              <Link
                href="/weather"
                className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-emerald-800 hover:gap-3 transition-all"
              >
                Open Weather Intelligence <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 4 & 5: AI MANDI ASSISTANT + NET REALIZATION CALCULATOR */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 4. AI Mandi Assistant */}
        <Reveal className="lg:col-span-6">
          <div className="rounded-3xl bg-emerald-950 text-white p-7 sm:p-8 shadow-xl h-full flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">04 • AI Mandi Assistant</span>
              <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold">Ask Mandi AI in your language</h3>
              <p className="mt-2 text-sm text-emerald-100/80">
                Grounded in retrieved market rates, distance costs, and weather—switch between English, Marathi, and Hindi.
              </p>

              <div className="mt-5 flex gap-2">
                {MULTILINGUAL_SAMPLES.map((s, idx) => (
                  <button
                    key={s.lang}
                    onClick={() => setAiTabIdx(idx)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      aiTabIdx === idx ? 'bg-white text-emerald-950' : 'bg-emerald-900 text-emerald-200 hover:bg-emerald-800'
                    }`}
                  >
                    {s.lang}
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-3 rounded-2xl bg-emerald-900/70 border border-emerald-800 p-4">
                <div className="text-xs font-bold text-emerald-300">Farmer Question:</div>
                <div className="text-sm font-semibold text-white">&ldquo;{MULTILINGUAL_SAMPLES[aiTabIdx].question}&rdquo;</div>
                <div className="border-t border-emerald-800 pt-3 text-xs text-emerald-100 leading-relaxed">
                  {MULTILINGUAL_SAMPLES[aiTabIdx].answer}
                </div>
              </div>
            </div>

            <Link
              href="/chat"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-bold text-emerald-950 hover:bg-emerald-50 transition-colors w-fit"
            >
              <Bot className="h-4 w-4" /> Launch Mandi AI Chatbot
            </Link>
          </div>
        </Reveal>

        {/* 5. Net Realization Calculator */}
        <Reveal delayMs={100} className="lg:col-span-6">
          <div className="rounded-3xl bg-white p-7 sm:p-8 shadow-sm border border-emerald-950/10 h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">05 • Net Realization Calculator</span>
                <Calculator className="h-5 w-5 text-emerald-800" />
              </div>
              <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold text-emerald-950">
                Know your true take-home profit
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Try the live formula: Gross Revenue − (Transport + Loading + Packaging + Market Fees + Storage).
              </p>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Qty (Qtl)</label>
                  <input
                    type="number"
                    min={1}
                    value={calcQty}
                    onChange={(e) => setCalcQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f8f5] px-3 py-2 text-sm font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Price (₹/Qtl)</label>
                  <input
                    type="number"
                    min={100}
                    value={calcPrice}
                    onChange={(e) => setCalcPrice(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f8f5] px-3 py-2 text-sm font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Expenses (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={calcExpenses}
                    onChange={(e) => setCalcExpenses(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f8f5] px-3 py-2 text-sm font-bold tabular-nums"
                  />
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-[#effaf4] border border-emerald-200 p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-emerald-900 font-semibold">Net Realization</div>
                  <div className="text-[11px] text-slate-600 tabular-nums">
                    Gross ₹{calcGross.toLocaleString('en-IN')} − Expenses ₹{calcExpenses.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-emerald-900 tabular-nums">
                  ₹{calcNet.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <Link
              href="/calculator"
              className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-emerald-800 hover:gap-3 transition-all"
            >
              Open Full Multi-Mandi Calculator <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* SECTION 6 & 7: FARMER COLLECTIVE SELLING + BUYER MARKETPLACE */}
      <section className="bg-[#f1ece3]/65 border-y border-[#e2d8c7] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* 6. Farmer Collective Selling */}
          <Reveal className="lg:col-span-5">
            <div className="rounded-3xl bg-white p-7 shadow-sm border border-emerald-950/10 h-full flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">
                  06 • Farmer Collective Selling
                </span>
                <h3 className="mt-2 text-2xl font-extrabold text-emerald-950">Pool harvests, lower freight</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Join village crop groups to aggregate quintals and unlock bulk buyer bids with shared logistics.
                </p>

                <div className="mt-5 rounded-2xl bg-[#f7f8f5] border border-emerald-950/10 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-950">{sampleGroup.group_name}</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-900">
                      {sampleGroup.crop_name}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600">
                    {sampleGroup.members.length} Farmers • Pooled{' '}
                    <strong className="text-emerald-900">
                      {sampleGroup.total_quantity}/{sampleGroup.target_quantity} Qtl
                    </strong>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-emerald-700 rounded-full"
                      style={{ width: `${Math.round((sampleGroup.total_quantity / sampleGroup.target_quantity) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              <Link
                href="/collective"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 w-fit"
              >
                <Users className="h-4 w-4" /> Explore Collective Pools
              </Link>
            </div>
          </Reveal>

          {/* 7. Buyer Marketplace */}
          <Reveal delayMs={100} className="lg:col-span-7">
            <div className="rounded-3xl bg-white p-7 shadow-sm border border-emerald-950/10 h-full flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">
                    07 • Buyer Marketplace
                  </span>
                  <span className="rounded-full bg-[#fdf6ea] border border-[#ead6b3] px-2.5 py-0.5 text-[11px] font-bold text-[#8a5718]">
                    Demo Sample Listings
                  </span>
                </div>
                <h3 className="mt-2 text-2xl font-extrabold text-emerald-950">Direct buyer offers & inquiries</h3>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {sampleBuyers.map((b) => (
                    <div key={b.id} className="rounded-2xl bg-[#f7f8f5] border border-emerald-950/10 p-3.5 text-xs">
                      <span className="inline-block rounded-full bg-[#fdf6ea] px-2 py-0.5 text-[10px] font-bold text-[#8a5718]">
                        Demo Listing
                      </span>
                      <div className="mt-2 font-bold text-emerald-950 truncate">{b.buyer_name}</div>
                      <div className="text-slate-500 mt-0.5">{b.crop_required} • {b.location.split(',')[0]}</div>
                      <div className="mt-2 text-base font-extrabold text-emerald-800 tabular-nums">
                        ₹{b.offered_price.toLocaleString('en-IN')}/qtl
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                href="/marketplace"
                className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-emerald-800 hover:gap-3 transition-all"
              >
                <ShoppingBag className="h-4 w-4" /> Browse All Buyers & Send Inquiry <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 8: HOW MANDISETU WORKS */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">08 • How MANDISETU Works</span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-emerald-950">
              From harvest field to profitable sale in 4 steps
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                num: '01',
                title: 'Select Crop & Farm Location',
                desc: `Choose from ${CROPS.length} regional crops, quintal quantity, grade, and English, Marathi, or Hindi.`,
                icon: Sprout,
              },
              {
                num: '02',
                title: 'Spot High-Price Mandis',
                desc: 'Use the Live High-Price Map & freight-deducted comparison table to see true net earnings.',
                icon: Compass,
              },
              {
                num: '03',
                title: 'Check Forecast & Weather',
                desc: 'Verify 7/15-day statistical momentum and short-term rain risks before loading.',
                icon: CloudSun,
              },
              {
                num: '04',
                title: 'Sell Smart or Collectively',
                desc: 'Plan APMC dispatch, inquire with buyers, or pool produce in collective farmer groups.',
                icon: Truck,
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="rounded-3xl bg-white border border-emerald-950/10 p-6 shadow-xs hover:-translate-y-1 transition-transform"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-900 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-extrabold text-[#7c5b3e]">{step.num}</span>
                  </div>
                  <h3 className="text-base font-bold text-emerald-950">{step.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* SECTION 9: FOOTER */}
      <footer className="bg-[#042419] text-emerald-100 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-md">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-emerald-950">
                <Sprout className="h-4 w-4" />
              </div>
              <span className="text-lg font-extrabold text-white tracking-tight">MANDISETU</span>
            </div>
            <p className="mt-3 text-xs text-emerald-200/80 leading-relaxed">
              Empowering farmers with AI-driven market intelligence, weather insights, and transparent selling
              opportunities. Built for PromptWars × HackAegis.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-xs font-semibold text-emerald-200/90">
            <Link href="/dashboard" className="hover:text-white">Dashboard</Link>
            <Link href="/find-mandi" className="hover:text-white">Find Best Mandi</Link>
            <Link href="/advisor" className="hover:text-white">AI Advisor</Link>
            <Link href="/forecast" className="hover:text-white">Market Forecast</Link>
            <Link href="/weather" className="hover:text-white">Weather</Link>
            <Link href="/calculator" className="hover:text-white">Profit Calculator</Link>
            <Link href="/marketplace" className="hover:text-white">Buyer Marketplace</Link>
            <Link href="/collective" className="hover:text-white">Collective Selling</Link>
            <Link href="/orders" className="hover:text-white">My Orders</Link>
            <Link href="/alerts" className="hover:text-white">Price Alerts</Link>
            <Link href="/chat" className="hover:text-white">Mandi AI Chat</Link>
            <Link href="/settings" className="hover:text-white">Settings</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
