'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bot, Compass, RefreshCw, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { CROPS, LOCATIONS } from '@/lib/data';
import { useMandi } from '@/context/MandiContext';
import { AiBadge, Badge, Card, PageHeader } from '@/components/ui';

interface AdvisorPayload {
  brief: string;
  usedLiveGemini: boolean;
  metrics: {
    spreadGain: number;
    bestMandi?: {
      mandi: { name: string; location: string };
      distance_km: number;
      net_realization: number;
      net_per_quintal: number;
    };
    forecast?: {
      sufficientData: boolean;
      trend: string;
      pctChange7d: number;
      bestSellingWindow: string;
    };
    weather?: {
      current: { temp_c: number; condition: string };
      transport_risk: string;
      harvest_risk: string;
    };
  };
}

export default function AdvisorPage() {
  const {
    language,
    selectedCropId,
    setSelectedCropId,
    selectedLocationId,
    setSelectedLocationId,
    quantityQuintals,
    setQuantityQuintals,
  } = useMandi();

  const [data, setData] = useState<AdvisorPayload | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchBrief = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropId: selectedCropId,
          locationId: selectedLocationId,
          quantity: quantityQuintals,
          language,
        }),
      });
      const json = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrief();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCropId, selectedLocationId, quantityQuintals, language]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Market Advisor"
        description="Strategic sell-now vs. hold guidance combining regional mandi spread, statistical price trends, and weather risk."
        badge={<AiBadge label={data?.usedLiveGemini ? 'Live Gemini Strategy' : 'Grounded Demo AI Strategy'} />}
        actions={
          <button
            onClick={fetchBrief}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Brief
          </button>
        }
      />

      {/* Parameters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Crop</label>
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.id}>{c.crop_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Location</label>
            <select
              value={selectedLocationId}
              onChange={(e) => setSelectedLocationId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold"
            >
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Harvest Qty (Quintals)</label>
            <input
              type="number"
              min={1}
              value={quantityQuintals}
              onChange={(e) => setQuantityQuintals(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums"
            />
          </div>
        </div>
      </Card>

      {/* Key Advisor KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5">
          <div className="text-xs font-semibold text-slate-500 uppercase">Mandi Arbitrage Advantage</div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-700 tabular-nums">
            +₹{(data?.metrics?.spreadGain ?? 0).toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Extra net realization from selecting {data?.metrics?.bestMandi?.mandi.name ?? 'top mandi'} vs. lowest-net mandi.
          </p>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-semibold text-slate-500 uppercase">Statistical Momentum</div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-2xl font-extrabold text-emerald-950">
              {data?.metrics?.forecast?.sufficientData ? data.metrics.forecast.trend : 'Insufficient Data'}
            </span>
            {data?.metrics?.forecast?.sufficientData && (
              <Badge variant="emerald">
                <TrendingUp className="h-3 w-3" /> {data.metrics.forecast.pctChange7d >= 0 ? '+' : ''}
                {data.metrics.forecast.pctChange7d}%
              </Badge>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {data?.metrics?.forecast?.bestSellingWindow ?? 'Limited historical observations'}
          </p>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-semibold text-slate-500 uppercase">Weather Risk Matrix</div>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant={data?.metrics?.weather?.transport_risk === 'High' ? 'red' : 'emerald'}>
              Transit: {data?.metrics?.weather?.transport_risk ?? 'Low'}
            </Badge>
            <Badge variant={data?.metrics?.weather?.harvest_risk === 'High' ? 'red' : 'amber'}>
              Harvest: {data?.metrics?.weather?.harvest_risk ?? 'Low'}
            </Badge>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Current: {data?.metrics?.weather?.current.temp_c ?? '--'}°C, {data?.metrics?.weather?.current.condition ?? ''}
          </p>
        </Card>
      </div>

      {/* Main Strategy Briefing */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-emerald-950">Executive Farmer Strategy Brief</h2>
              <p className="text-xs text-slate-500">Grounded strictly in retrieved market & meteorological figures</p>
            </div>
          </div>
          <Badge variant="slate"><ShieldCheck className="h-3 w-3" /> No Fabricated Numbers</Badge>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500 animate-pulse">Generating grounded advisory...</div>
        ) : (
          <div className="space-y-3 rounded-2xl bg-emerald-50/50 border border-emerald-900/10 p-5 text-sm text-emerald-950 leading-relaxed whitespace-pre-line">
            {data?.brief}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/find-mandi"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Compass className="h-4 w-4" /> Compare Mandi Table
          </Link>
          <Link
            href="/chat"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-900/15 bg-white px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
          >
            <Bot className="h-4 w-4 text-emerald-700" /> Ask Follow-up to Mandi AI
          </Link>
        </div>
      </Card>
    </div>
  );
}
