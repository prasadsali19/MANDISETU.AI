'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Bot,
  Calculator,
  CloudRain,
  Compass,
  IndianRupee,
  MapPin,
  Sparkles,
  Sun,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CROPS, getHistoricalSeries, LOCATIONS } from '@/lib/data';
import { buildStatisticalForecast } from '@/lib/forecasting';
import { rankMandisForFarmer } from '@/lib/mandi-engine';
import { useMandi } from '@/context/MandiContext';
import { AiBadge, Badge, Card, PageHeader, SourceBanner } from '@/components/ui';
import { LiveMandiMap } from '@/components/LiveMandiMap';

export default function DashboardPage() {
  const {
    t,
    language,
    farmer,
    selectedCropId,
    setSelectedCropId,
    selectedLocationId,
    setSelectedLocationId,
    quantityQuintals,
    setQuantityQuintals,
    prices,
    pricesSource,
    pricesIsDemo,
    weather,
    alerts,
  } = useMandi();

  const crop = CROPS.find((c) => c.id === selectedCropId) ?? CROPS[0];
  const location = LOCATIONS.find((l) => l.id === selectedLocationId) ?? LOCATIONS[0];

  const ranked = useMemo(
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

  const best = ranked[0];
  const localAvgModal = useMemo(() => {
    if (prices.length === 0) return 0;
    return Math.round(prices.reduce((s, p) => s + p.modal_price, 0) / prices.length);
  }, [prices]);

  const localAvgPrev = useMemo(() => {
    if (prices.length === 0) return 0;
    return Math.round(prices.reduce((s, p) => s + p.prev_modal_price, 0) / prices.length);
  }, [prices]);

  const dayDeltaPct = localAvgPrev > 0 ? Number((((localAvgModal - localAvgPrev) / localAvgPrev) * 100).toFixed(1)) : 0;

  const forecast = useMemo(() => {
    if (!best) return null;
    const hist = getHistoricalSeries(crop.id, best.mandi.id);
    return buildStatisticalForecast(crop.id, best.mandi.id, hist);
  }, [crop.id, best]);

  const chartSeries = useMemo(() => {
    if (!forecast) return [];
    return forecast.points7d.slice(-18).map((pt) => ({
      date: pt.date.slice(5),
      price: pt.actual ?? pt.estimated,
      type: pt.isForecast ? 'Estimated' : 'Historical',
    }));
  }, [forecast]);

  const mandiBarData = useMemo(() => {
    return ranked.slice(0, 5).map((r) => ({
      name: r.mandi.name.split(' ')[0],
      net: r.net_realization,
      gross: r.gross_revenue,
    }));
  }, [ranked]);

  const cropLabel = language === 'mr' ? crop.crop_name_mr : language === 'hi' ? crop.crop_name_hi : crop.crop_name;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${t.dashboard.welcome}, ${farmer.name}`}
        description={t.dashboard.subtitle}
        badge={<AiBadge label="Smart Farmer Workspace" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/chat"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
            >
              <Bot className="h-4 w-4" /> {t.dashboard.askMandiAi}
            </Link>
            <Link
              href="/find-mandi"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 transition-colors"
            >
              <Compass className="h-4 w-4 text-emerald-700" /> {t.dashboard.exploreMandis}
            </Link>
          </div>
        }
      />

      <SourceBanner
        isDemo={pricesIsDemo}
        source={pricesSource}
        timestamp={prices[0]?.date}
        extraNote={weather ? `Weather: ${weather.source}` : undefined}
      />

      {/* Context Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">{t.dashboard.selectLocation}</label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-emerald-700 absolute left-3 top-2.5 pointer-events-none" />
              <select
                value={selectedLocationId}
                onChange={(e) => setSelectedLocationId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2 text-sm font-semibold text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {LOCATIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">{t.dashboard.selectCrop}</label>
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-semibold text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'mr' ? `${c.crop_name_mr} (${c.crop_name})` : language === 'hi' ? `${c.crop_name_hi} (${c.crop_name})` : c.crop_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">{t.dashboard.quantityLabel}</label>
            <input
              type="number"
              min={1}
              max={1000}
              value={quantityQuintals}
              onChange={(e) => setQuantityQuintals(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-semibold text-emerald-950 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </Card>

      {/* 6 Required Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {/* 1. Current Crop Price */}
        <Card className="p-5 hover:border-emerald-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.dashboard.currentPrice}</span>
            <Badge variant={dayDeltaPct >= 0 ? 'emerald' : 'red'}>
              {dayDeltaPct >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {dayDeltaPct >= 0 ? '+' : ''}{dayDeltaPct}% today
            </Badge>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-950 tabular-nums">
              ₹{localAvgModal.toLocaleString('en-IN')}
            </span>
            <span className="text-xs font-medium text-slate-500">{t.common.perQuintal}</span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Average modal rate across {prices.length} tracked mandis for <strong className="text-emerald-900">{cropLabel}</strong>.
          </p>
        </Card>

        {/* 2. Best Mandi */}
        <Card className="p-5 hover:border-emerald-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.dashboard.bestMandi}</span>
            <Badge variant="emerald">AI Score {best?.ai_score ?? 0}/100</Badge>
          </div>
          <div className="mt-3 text-xl font-extrabold text-emerald-950 truncate">
            {best?.mandi.name ?? 'Calculating...'}
          </div>
          <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-600">
            <span>Modal: <strong className="text-emerald-900">₹{best?.price.modal_price.toLocaleString('en-IN')}</strong></span>
            <span>•</span>
            <span>Distance: <strong className="text-emerald-900">{best?.distance_km} km</strong></span>
          </div>
          <Link href="/find-mandi" className="mt-3 inline-block text-xs font-bold text-emerald-700 hover:underline">
            View full mandi ranking →
          </Link>
        </Card>

        {/* 3. Expected Net Earnings */}
        <Card className="p-5 bg-gradient-to-br from-emerald-950 to-emerald-900 text-white border-emerald-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-200 uppercase tracking-wider">{t.dashboard.expectedNet}</span>
            <IndianRupee className="h-4 w-4 text-emerald-300" />
          </div>
          <div className="mt-3 text-3xl font-extrabold tabular-nums">
            ₹{(best?.net_realization ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="mt-2 text-xs text-emerald-200/90">
            For {quantityQuintals} Qtl after ₹{(best?.total_expenses ?? 0).toLocaleString('en-IN')} transport, loading & mandi fees
            (₹{best?.net_per_quintal.toLocaleString('en-IN')}/qtl net).
          </div>
        </Card>

        {/* 4. Market Price Trend */}
        <Card className="p-5 hover:border-emerald-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.dashboard.priceTrend}</span>
            <Badge
              variant={
                forecast?.trend === 'Increasing'
                  ? 'emerald'
                  : forecast?.trend === 'Decreasing'
                    ? 'red'
                    : 'amber'
              }
            >
              <TrendingUp className="h-3 w-3" /> {forecast?.trend ?? 'N/A'}
            </Badge>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-emerald-950 tabular-nums">
            {forecast?.sufficientData
              ? `${forecast.pctChange7d >= 0 ? '+' : ''}${forecast.pctChange7d}% (7-day est.)`
              : 'Insufficient Data'}
          </div>
          <p className="mt-2 text-xs text-slate-600">
            {forecast?.sufficientData
              ? `Confidence: ${forecast.confidence} (${forecast.confidenceScore}/100). Estimate only — not guaranteed.`
              : 'Minimum 10 trading days required for statistical forecast.'}
          </p>
        </Card>

        {/* 5. Weather Risk */}
        <Card className="p-5 hover:border-emerald-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.dashboard.weatherRisk}</span>
            <Badge
              variant={
                weather?.transport_risk === 'High'
                  ? 'red'
                  : weather?.transport_risk === 'Moderate'
                    ? 'amber'
                    : 'emerald'
              }
            >
              {weather?.transport_risk === 'High' ? <CloudRain className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
              Transit: {weather?.transport_risk ?? 'Low'}
            </Badge>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-emerald-950 tabular-nums">
              {weather ? `${weather.current.temp_c}°C` : '--'}
            </span>
            <span className="text-sm font-medium text-slate-600">{weather?.current.condition ?? 'Loading...'}</span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Humidity {weather?.current.humidity_pct ?? '--'}% • Wind {weather?.current.wind_kmh ?? '--'} km/h • Harvest Risk:{' '}
            <strong>{weather?.harvest_risk ?? 'Low'}</strong>
          </p>
        </Card>

        {/* 6. AI Market Insights */}
        <Card className="p-5 hover:border-emerald-500/40 bg-emerald-50/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" /> {t.dashboard.aiInsights}
            </span>
            <Link href="/advisor" className="text-xs font-bold text-emerald-700 hover:underline">
              Full Brief →
            </Link>
          </div>
          <p className="mt-3 text-xs sm:text-sm text-emerald-950 leading-relaxed">
            {best
              ? `Dispatching ${quantityQuintals} qtl of ${crop.crop_name} from ${location.district} to ${best.mandi.name} delivers the highest net realization (₹${best.net_realization.toLocaleString(
                  'en-IN'
                )}). ${
                  forecast?.sufficientData
                    ? `7-day trend is ${forecast.trend.toLowerCase()} (${forecast.pctChange7d >= 0 ? '+' : ''}${forecast.pctChange7d}% est.).`
                    : 'Limited historical trend data available.'
                }`
              : 'Analyzing market spread...'}
          </p>
        </Card>
      </div>

      {/* Live High-Price Market Map */}
      <LiveMandiMap showDashboardLink />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-emerald-950">{t.dashboard.priceTrendChart}</h2>
              <p className="text-xs text-slate-500">
                {best?.mandi.name} • Historical + 7-day statistical estimate ({crop.crop_name})
              </p>
            </div>
            <Link href="/forecast" className="text-xs font-semibold text-emerald-700 hover:underline">
              {t.dashboard.viewForecast} →
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} domain={['auto', 'auto']} />
                <Tooltip
                  formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}/qtl`, 'Modal Price']}
                  contentStyle={{ borderRadius: '12px', borderColor: '#d1fae5', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="price" stroke="#059669" strokeWidth={2.5} fill="url(#priceFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-emerald-950">Net vs Gross Across Mandis</h2>
              <p className="text-xs text-slate-500">For {quantityQuintals} Qtl from {location.district}</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mandiBarData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip
                  formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                  contentStyle={{ borderRadius: '12px', borderColor: '#d1fae5', fontSize: '12px' }}
                />
                <Bar dataKey="gross" name="Gross Revenue" fill="#a7f3d0" radius={[6, 6, 0, 0]} />
                <Bar dataKey="net" name="Net Realization" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom Row: Alerts + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-emerald-950 flex items-center gap-2">
              <Bell className="h-4 w-4 text-emerald-700" /> {t.dashboard.marketAlerts}
            </h2>
            <Link href="/alerts" className="text-xs font-semibold text-emerald-700 hover:underline">
              Manage Alerts →
            </Link>
          </div>
          <div className="space-y-2.5">
            {alerts.slice(0, 3).map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <span className="font-bold text-emerald-950">{a.crop_name}</span>
                  <span className="text-slate-500"> @ {a.mandi_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold tabular-nums text-slate-700">
                    Target {a.condition === 'above' ? '≥' : '≤'} ₹{a.target_price.toLocaleString('en-IN')}
                  </span>
                  <Badge variant={a.is_active ? 'emerald' : 'slate'}>{a.is_active ? 'Active' : 'Paused'}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <h2 className="text-base font-bold text-emerald-950 mb-4">{t.dashboard.quickActions}</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/find-mandi"
              className="flex items-center gap-2.5 rounded-xl border border-emerald-900/10 bg-emerald-50/60 p-3 text-xs font-semibold text-emerald-950 hover:bg-emerald-100/70 transition-colors"
            >
              <Compass className="h-4 w-4 text-emerald-700 shrink-0" />
              {t.dashboard.exploreMandis}
            </Link>
            <Link
              href="/calculator"
              className="flex items-center gap-2.5 rounded-xl border border-emerald-900/10 bg-emerald-50/60 p-3 text-xs font-semibold text-emerald-950 hover:bg-emerald-100/70 transition-colors"
            >
              <Calculator className="h-4 w-4 text-emerald-700 shrink-0" />
              {t.dashboard.openCalculator}
            </Link>
            <Link
              href="/forecast"
              className="flex items-center gap-2.5 rounded-xl border border-emerald-900/10 bg-emerald-50/60 p-3 text-xs font-semibold text-emerald-950 hover:bg-emerald-100/70 transition-colors"
            >
              <TrendingUp className="h-4 w-4 text-emerald-700 shrink-0" />
              {t.dashboard.viewForecast}
            </Link>
            <Link
              href="/chat"
              className="flex items-center gap-2.5 rounded-xl bg-emerald-700 p-3 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
            >
              <Bot className="h-4 w-4 shrink-0" />
              {t.dashboard.askMandiAi}
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
