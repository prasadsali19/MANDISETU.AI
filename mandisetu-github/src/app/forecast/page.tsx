'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, Calendar, ShieldAlert, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CROPS, getDemoMarketPrices, MANDIS } from '@/lib/data';
import { useMandi } from '@/context/MandiContext';
import { AiBadge, Badge, Card, PageHeader, WarningCallout } from '@/components/ui';
import { ForecastResult } from '@/types';

interface ForecastApiResp {
  forecast: ForecastResult;
  aiExplanation: string;
  usedLiveGemini: boolean;
}

export default function ForecastPage() {
  const { language, selectedCropId, setSelectedCropId } = useMandi();
  const [mandiId, setMandiId] = useState<string>('lasalgaon');
  const [horizon, setHorizon] = useState<'7d' | '15d'>('7d');
  const [resp, setResp] = useState<ForecastApiResp | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/forecast?cropId=${encodeURIComponent(selectedCropId)}&mandiId=${encodeURIComponent(mandiId)}&lang=${language}`)
      .then((r) => r.json())
      .then((json) => {
        if (active) setResp(json);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCropId, mandiId, language]);

  const fc = resp?.forecast;
  const chartPoints = fc
    ? horizon === '15d' && fc.points15d.length > 0
      ? fc.points15d
      : fc.points7d
    : [];

  const crossMandiRates = getDemoMarketPrices(selectedCropId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Market Price Forecast"
        description="Time-series moving average & linear-trend estimation with confidence intervals and AI interpretation."
        badge={<AiBadge label="Statistical Forecast + Gemini Explanation" />}
      />

      <WarningCallout title="Important Forecast Disclaimer">
        All future price projections are statistical estimates computed from historical trading patterns—NOT guaranteed
        mandi prices. Sudden arrivals, export policy changes, or weather shocks can shift spot rates.
      </WarningCallout>

      {/* Selectors */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Select Crop</label>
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
            <label className="block text-xs font-semibold text-slate-600 mb-1">Select Mandi</label>
            <select
              value={mandiId}
              onChange={(e) => setMandiId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold"
            >
              {MANDIS.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Forecast Horizon</label>
            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                onClick={() => setHorizon('7d')}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                  horizon === '7d' ? 'bg-emerald-700 text-white' : 'text-slate-600'
                }`}
              >
                7-Day Estimate
              </button>
              <button
                onClick={() => setHorizon('15d')}
                disabled={!fc || fc.points15d.length === 0}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold disabled:opacity-40 ${
                  horizon === '15d' ? 'bg-emerald-700 text-white' : 'text-slate-600'
                }`}
              >
                15-Day Estimate
              </button>
            </div>
          </div>
        </div>
      </Card>

      {loading ? (
        <Card className="p-12 text-center text-sm text-slate-500 animate-pulse">Running time-series analysis...</Card>
      ) : fc && !fc.sufficientData ? (
        <Card className="p-8 border-amber-300 bg-amber-50/50">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-bold text-amber-950">Insufficient data for reliable prediction</h3>
              <p className="mt-1 text-sm text-amber-900">{resp?.aiExplanation}</p>
              <p className="mt-2 text-xs text-amber-800">
                MANDISETU refuses to fabricate arbitrary future prices using AI alone when historical market records are
                below the {fc.minRequiredPoints}-day threshold. Try selecting Onion, Tomato, Soybean, Wheat, or Cotton.
              </p>
            </div>
          </div>
        </Card>
      ) : fc ? (
        <>
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase">Trend Classification</div>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xl font-extrabold text-emerald-950">{fc.trend}</span>
                <Badge variant={fc.trend === 'Increasing' ? 'emerald' : fc.trend === 'Decreasing' ? 'red' : 'amber'}>
                  {fc.trend === 'Decreasing' ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
                  {fc.pctChange7d >= 0 ? '+' : ''}{fc.pctChange7d}% (7d)
                </Badge>
              </div>
              {fc.pctChange15d !== null && (
                <div className="mt-1 text-xs text-slate-500">
                  15-day est. change: {fc.pctChange15d >= 0 ? '+' : ''}{fc.pctChange15d}%
                </div>
              )}
            </Card>

            <Card className="p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase">Forecast Confidence</div>
              <div className="mt-2 text-xl font-extrabold text-emerald-950">
                {fc.confidence} ({fc.confidenceScore}/100)
              </div>
              <div className="mt-1 text-xs text-slate-500">Based on {fc.dataPointsCount} trading days</div>
            </Card>

            <Card className="p-4 sm:col-span-2">
              <div className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-emerald-700" /> Best Estimated Selling Window
              </div>
              <div className="mt-2 text-base font-bold text-emerald-950">{fc.bestSellingWindow}</div>
              <div className="mt-1 text-xs text-slate-500">Methodology: {fc.methodology}</div>
            </Card>
          </div>

          {/* Chart */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-emerald-950">
                  Historical Prices & {horizon === '15d' ? '15-Day' : '7-Day'} Estimated Trend
                </h2>
                <p className="text-xs text-slate-500">Solid emerald = historical modal • Dashed amber = statistical estimate + uncertainty band</p>
              </div>
              <Badge variant="amber"><AlertCircle className="h-3 w-3" /> Estimate Only</Badge>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartPoints} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => String(d).slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                  <Tooltip formatter={(val: number) => `₹${val.toLocaleString('en-IN')}/qtl`} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area type="monotone" dataKey="upperBound" name="Upper Est. Band" stroke="none" fill="#fde68a" fillOpacity={0.35} />
                  <Area type="monotone" dataKey="lowerBound" name="Lower Est. Band" stroke="none" fill="#ffffff" fillOpacity={0.85} />
                  <Line type="monotone" dataKey="actual" name="Historical Modal" stroke="#059669" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="movingAvg" name="5-Day Moving Avg" stroke="#0ea5e9" strokeWidth={1.5} dot={false} />
                  <Line
                    type="monotone"
                    dataKey="estimated"
                    name="Estimated Trend"
                    stroke="#d97706"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* AI Explanation & Mandi Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7 p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-emerald-950 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-700" /> AI Explanation of Forecast
                </h3>
                <Badge variant="slate">{resp?.usedLiveGemini ? 'Gemini 2.0 Flash' : 'Grounded Statistical Summary'}</Badge>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed bg-emerald-50/50 rounded-xl p-4 border border-emerald-900/10">
                {resp?.aiExplanation}
              </p>
            </Card>

            <Card className="lg:col-span-5 p-5">
              <h3 className="text-base font-bold text-emerald-950 mb-3">Today&apos;s Modal Comparison Across Mandis</h3>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {crossMandiRates.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-slate-800">{m.mandi_name}</span>
                    <span className="font-bold text-emerald-800 tabular-nums">₹{m.modal_price.toLocaleString('en-IN')}/qtl</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
