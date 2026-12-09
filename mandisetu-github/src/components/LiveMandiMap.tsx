'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Flame,
  MapPin,
  Navigation,
  RefreshCw,
  Truck,
} from 'lucide-react';
import { CROPS, LOCATIONS } from '@/lib/data';
import { rankMandisForFarmer } from '@/lib/mandi-engine';
import { useMandi } from '@/context/MandiContext';
import { Badge, Card } from '@/components/ui';
import { RankedMandi } from '@/types';

interface LiveMandiMapProps {
  rankedOverride?: RankedMandi[];
  onPlanDispatch?: (item: RankedMandi) => void;
  showDashboardLink?: boolean;
}

export function LiveMandiMap({ rankedOverride, onPlanDispatch, showDashboardLink = false }: LiveMandiMapProps) {
  const {
    selectedCropId,
    selectedLocationId,
    quantityQuintals,
    prices,
    pricesIsDemo,
    pricesLoading,
    pricesUpdatedAt,
    refreshPrices,
  } = useMandi();

  const crop = CROPS.find((c) => c.id === selectedCropId) ?? CROPS[0];
  const origin = LOCATIONS.find((l) => l.id === selectedLocationId) ?? LOCATIONS[0];

  const ranked = useMemo(() => {
    if (rankedOverride && rankedOverride.length > 0) return rankedOverride;
    return rankMandisForFarmer({
      prices,
      locationId: selectedLocationId,
      quantityQuintals,
      grade: 'FAQ',
      transportMode: 'pickup_mini',
    });
  }, [rankedOverride, prices, selectedLocationId, quantityQuintals]);

  const [selectedMandiId, setSelectedMandiId] = useState<string | null>(null);
  const [autoPulse, setAutoPulse] = useState<boolean>(true);
  const [pulseTick, setPulseTick] = useState<number>(0);

  // Determine highest modal price market, biggest daily gainer, and min/max price spread for heat coloring
  const stats = useMemo(() => {
    if (ranked.length === 0) {
      return { maxModal: 0, minModal: 0, highestPriceItem: null, topGainerItem: null, bestNetItem: null };
    }
    const modals = ranked.map((r) => r.grade_adjusted_price);
    const maxModal = Math.max(...modals);
    const minModal = Math.min(...modals);

    const highestPriceItem = [...ranked].sort((a, b) => b.grade_adjusted_price - a.grade_adjusted_price)[0];
    const topGainerItem = [...ranked].sort((a, b) => {
      const pctA = a.price.prev_modal_price ? (a.price.modal_price - a.price.prev_modal_price) / a.price.prev_modal_price : 0;
      const pctB = b.price.prev_modal_price ? (b.price.modal_price - b.price.prev_modal_price) / b.price.prev_modal_price : 0;
      return pctB - pctA;
    })[0];
    const bestNetItem = ranked[0];

    return { maxModal, minModal, highestPriceItem, topGainerItem, bestNetItem };
  }, [ranked]);

  // Auto-refresh indicator pulse every 15s when live-scan is enabled
  useEffect(() => {
    if (!autoPulse) return;
    const id = setInterval(() => {
      setPulseTick((t) => t + 1);
    }, 5000);
    return () => clearInterval(id);
  }, [autoPulse]);

  const activeItem =
    ranked.find((r) => r.mandi.id === selectedMandiId) ?? stats.highestPriceItem ?? ranked[0] ?? null;

  // Map lat (16.0..23.3) & lng (72.3..79.8) onto 600x340 SVG canvas
  const project = (lat: number, lng: number) => {
    const x = ((lng - 72.3) / (79.8 - 72.3)) * 500 + 55;
    const y = ((23.3 - lat) / (23.3 - 16.0)) * 280 + 30;
    return { x: Math.max(30, Math.min(570, x)), y: Math.max(24, Math.min(316, y)) };
  };

  const originXY = project(origin.lat, origin.lng);

  const getPriceTier = (item: RankedMandi) => {
    const span = Math.max(1, stats.maxModal - stats.minModal);
    const ratio = (item.grade_adjusted_price - stats.minModal) / span;
    const prev = item.price.prev_modal_price || item.price.modal_price;
    const deltaPct = prev > 0 ? ((item.price.modal_price - prev) / prev) * 100 : 0;

    if (item.mandi.id === stats.highestPriceItem?.mandi.id || ratio >= 0.78) {
      return {
        tier: 'HIGH' as const,
        fill: '#059669',
        stroke: '#022c22',
        ring: '#10b981',
        label: 'Peak High',
        deltaPct,
      };
    }
    if (ratio >= 0.45 || deltaPct >= 2.0) {
      return {
        tier: 'RISING' as const,
        fill: '#10b981',
        stroke: '#065f46',
        ring: '#34d399',
        label: 'Above Avg',
        deltaPct,
      };
    }
    if (deltaPct < 0) {
      return {
        tier: 'SOFT' as const,
        fill: '#e11d48',
        stroke: '#881337',
        ring: '#fda4af',
        label: 'Softening',
        deltaPct,
      };
    }
    return {
      tier: 'MID' as const,
      fill: '#f59e0b',
      stroke: '#78350f',
      ring: '#fcd34d',
      label: 'Standard',
      deltaPct,
    };
  };

  const activeTier = activeItem ? getPriceTier(activeItem) : null;

  return (
    <Card className="p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-emerald-950">Live Market High-Price Map</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-100">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              {pricesIsDemo ? 'LIVE MONITOR (DEMO SNAPSHOT)' : 'LIVE AGMARKNET FEED'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time price heat map for <strong>{crop.crop_name}</strong> showing which APMCs are trading highest right now.
            Updated {pricesUpdatedAt.slice(11, 19) || 'just now'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoPulse((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              autoPulse
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            {autoPulse ? 'Live Pulse: ON' : 'Live Pulse: OFF'}
          </button>

          <button
            type="button"
            onClick={() => void refreshPrices()}
            disabled={pricesLoading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${pricesLoading ? 'animate-spin' : ''}`} />
            Refresh Rates
          </button>
        </div>
      </div>

      {/* Top 3 Live Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        {stats.highestPriceItem && (
          <button
            type="button"
            onClick={() => setSelectedMandiId(stats.highestPriceItem!.mandi.id)}
            className="text-left rounded-2xl border border-emerald-500/30 bg-emerald-50/70 p-3.5 hover:bg-emerald-100/60 transition-colors"
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-emerald-800">
              <span className="flex items-center gap-1"><Flame className="h-3.5 w-3.5 text-amber-600" /> Highest Market Price</span>
              <span>Peak</span>
            </div>
            <div className="mt-1 text-sm font-extrabold text-emerald-950 truncate">
              {stats.highestPriceItem.mandi.name}
            </div>
            <div className="text-xs font-bold text-emerald-700 tabular-nums mt-0.5">
              ₹{stats.highestPriceItem.grade_adjusted_price.toLocaleString('en-IN')}/qtl
            </div>
          </button>
        )}

        {stats.topGainerItem && (
          <button
            type="button"
            onClick={() => setSelectedMandiId(stats.topGainerItem!.mandi.id)}
            className="text-left rounded-2xl border border-sky-500/25 bg-sky-50/60 p-3.5 hover:bg-sky-100/60 transition-colors"
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-sky-900">
              <span className="flex items-center gap-1"><ArrowUpRight className="h-3.5 w-3.5" /> Strongest Surge</span>
              <span>24h Move</span>
            </div>
            <div className="mt-1 text-sm font-extrabold text-emerald-950 truncate">
              {stats.topGainerItem.mandi.name}
            </div>
            <div className="text-xs font-bold text-sky-800 tabular-nums mt-0.5">
              {(() => {
                const prev = stats.topGainerItem.price.prev_modal_price || stats.topGainerItem.price.modal_price;
                const pct = (((stats.topGainerItem.price.modal_price - prev) / prev) * 100).toFixed(1);
                return `${Number(pct) >= 0 ? '+' : ''}${pct}% today (₹${stats.topGainerItem.price.modal_price.toLocaleString('en-IN')})`;
              })()}
            </div>
          </button>
        )}

        {stats.bestNetItem && (
          <button
            type="button"
            onClick={() => setSelectedMandiId(stats.bestNetItem!.mandi.id)}
            className="text-left rounded-2xl border border-amber-500/30 bg-amber-50/60 p-3.5 hover:bg-amber-100/60 transition-colors"
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-amber-900">
              <span className="flex items-center gap-1"><Navigation className="h-3.5 w-3.5" /> Best Net After Freight</span>
              <span>{stats.bestNetItem.distance_km} km</span>
            </div>
            <div className="mt-1 text-sm font-extrabold text-emerald-950 truncate">
              {stats.bestNetItem.mandi.name}
            </div>
            <div className="text-xs font-bold text-amber-900 tabular-nums mt-0.5">
              ₹{stats.bestNetItem.net_realization.toLocaleString('en-IN')} net ({quantityQuintals} Qtl)
            </div>
          </button>
        )}
      </div>

      {/* Main Map + Live Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Geographic Map Canvas */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="relative rounded-2xl border border-emerald-900/15 bg-gradient-to-br from-emerald-50/80 via-[#f3faf6] to-sky-50/50 p-2 overflow-hidden flex-1">
            <svg viewBox="0 0 600 340" className="w-full h-72 sm:h-80 select-none" data-pulse={pulseTick}>
              <defs>
                <pattern id="liveMapGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(5,150,105,0.08)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="600" height="340" fill="url(#liveMapGrid)" rx="12" />

              {/* Arabian Sea coastline shading on far west */}
              <path
                d="M 0,0 L 82,0 Q 75,110 88,190 Q 98,270 118,340 L 0,340 Z"
                fill="rgba(14,165,233,0.10)"
              />
              <text x="16" y="255" fontSize="10" fontWeight="600" fill="rgba(2,132,199,0.55)" transform="rotate(-90 16 255)">
                ARABIAN SEA
              </text>

              {/* Stylized Maharashtra & MP Regional Silhouette */}
              <path
                d="M 88,165 L 145,120 L 235,50 L 375,35 L 555,75 L 560,155 L 485,205 L 430,275 L 250,305 L 145,295 L 100,220 Z"
                fill="rgba(255,255,255,0.62)"
                stroke="rgba(5,150,105,0.22)"
                strokeWidth="1.5"
              />

              {/* Subtle Region Labels */}
              <text x="248" y="42" fontSize="9" fontWeight="700" fill="rgba(6,78,59,0.4)">MALWA (MP)</text>
              <text x="455" y="102" fontSize="9" fontWeight="700" fill="rgba(6,78,59,0.4)">VIDARBHA</text>
              <text x="315" y="220" fontSize="9" fontWeight="700" fill="rgba(6,78,59,0.4)">MARATHWADA</text>
              <text x="148" y="245" fontSize="9" fontWeight="700" fill="rgba(6,78,59,0.4)">WESTERN MH</text>

              {/* Corridor lines from farmer location to mandis */}
              {ranked.map((item) => {
                const pt = project(item.mandi.lat, item.mandi.lng);
                const isSelected = activeItem?.mandi.id === item.mandi.id;
                return (
                  <line
                    key={`route-${item.mandi.id}`}
                    x1={originXY.x}
                    y1={originXY.y}
                    x2={pt.x}
                    y2={pt.y}
                    stroke={isSelected ? '#059669' : '#94a3b8'}
                    strokeWidth={isSelected ? 2.4 : 1}
                    strokeDasharray={isSelected ? 'none' : '4 4'}
                    opacity={isSelected ? 0.9 : 0.4}
                  />
                );
              })}

              {/* Mandi Pins with Live Price Badges */}
              {ranked.map((item) => {
                const pt = project(item.mandi.lat, item.mandi.lng);
                const tier = getPriceTier(item);
                const isSelected = activeItem?.mandi.id === item.mandi.id;
                const isPeak = tier.tier === 'HIGH';

                return (
                  <g
                    key={item.mandi.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedMandiId(item.mandi.id)}
                  >
                    {/* Pulsing beacon for high-price markets */}
                    {(isPeak || isSelected) && autoPulse && (
                      <circle cx={pt.x} cy={pt.y} r="18" fill={tier.ring} opacity="0.22">
                        <animate attributeName="r" values="9;21;9" dur="2.2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.45;0.05;0.45" dur="2.2s" repeatCount="indefinite" />
                      </circle>
                    )}

                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 10.5 : isPeak ? 9 : 7}
                      fill={tier.fill}
                      stroke={isSelected ? '#022c22' : '#ffffff'}
                      strokeWidth={isSelected ? 3 : 2}
                    />

                    {/* Price pill above pin */}
                    <g transform={`translate(${pt.x}, ${pt.y - 14})`}>
                      <rect
                        x="-32"
                        y="-13"
                        width="64"
                        height="16"
                        rx="6"
                        fill={isPeak ? '#064e3b' : isSelected ? '#0f172a' : 'rgba(255,255,255,0.92)'}
                        stroke={isPeak ? '#10b981' : 'rgba(15,23,42,0.18)'}
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y="-2"
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="700"
                        fill={isPeak || isSelected ? '#ffffff' : '#0f172a'}
                      >
                        ₹{item.grade_adjusted_price.toLocaleString('en-IN')}
                      </text>
                    </g>

                    {/* Mandi short name */}
                    <text
                      x={pt.x}
                      y={pt.y + 19}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight={isPeak || isSelected ? '700' : '600'}
                      fill="#064e3b"
                    >
                      {item.mandi.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}

              {/* Farmer Farm Origin Pin */}
              <g>
                <circle cx={originXY.x} cy={originXY.y} r={8} fill="#2563eb" stroke="#ffffff" strokeWidth={2.5} />
                <rect
                  x={originXY.x - 92}
                  y={originXY.y - 9}
                  width="80"
                  height="18"
                  rx="6"
                  fill="rgba(255,255,255,0.94)"
                  stroke="#2563eb"
                  strokeWidth="1"
                />
                <text x={originXY.x - 52} y={originXY.y + 3} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e40af">
                  You ({origin.district})
                </text>
              </g>
            </svg>
          </div>

          {/* Color Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 ring-2 ring-emerald-200" /> Peak High Market
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Above Avg / Rising
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Standard Range
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Softening
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Your Location
            </span>
          </div>
        </div>

        {/* Selected Market Live Inspector */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-emerald-900/15 bg-[#f6faf7] p-5">
          {activeItem && activeTier ? (
            <>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={activeTier.tier === 'HIGH' || activeTier.tier === 'RISING' ? 'emerald' : activeTier.tier === 'SOFT' ? 'red' : 'amber'}>
                    {activeTier.label} • Rank #{activeItem.rank}
                  </Badge>
                  <Badge variant={activeTier.deltaPct >= 0 ? 'emerald' : 'red'}>
                    {activeTier.deltaPct >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {activeTier.deltaPct >= 0 ? '+' : ''}
                    {activeTier.deltaPct.toFixed(1)}% vs prev
                  </Badge>
                </div>

                <h3 className="mt-3 text-xl font-extrabold text-emerald-950">{activeItem.mandi.name}</h3>
                <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700" /> {activeItem.mandi.location} • {activeItem.distance_km} km from {origin.district}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white border border-emerald-900/10 p-3">
                    <div className="text-[11px] text-slate-500">Current Modal Price</div>
                    <div className="text-xl font-extrabold text-emerald-950 tabular-nums">
                      ₹{activeItem.grade_adjusted_price.toLocaleString('en-IN')}/qtl
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                      Range: ₹{activeItem.price.min_price.toLocaleString('en-IN')}–₹{activeItem.price.max_price.toLocaleString('en-IN')}
                    </div>
                  </div>

                  <div className="rounded-xl bg-emerald-950 text-white p-3">
                    <div className="text-[11px] text-emerald-200">Est. Net Realization</div>
                    <div className="text-xl font-extrabold tabular-nums">
                      ₹{activeItem.net_realization.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-emerald-300 tabular-nums mt-0.5">
                      For {quantityQuintals} Qtl (₹{activeItem.net_per_quintal}/qtl)
                    </div>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-white border border-slate-200 p-3 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Market Arrival Volume</span>
                    <span className="font-bold text-slate-800 tabular-nums">{activeItem.price.arrival_tonnes} Tonnes</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Buyer Liquidity Score</span>
                    <span className="font-bold text-emerald-800 tabular-nums">{activeItem.mandi.buyer_activity_score}/100</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Est. Freight + Fees</span>
                    <span className="font-bold text-amber-800 tabular-nums">₹{activeItem.total_expenses.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeItem.mandi.facilities.map((f) => (
                    <span key={f} className="rounded-lg bg-emerald-100/70 px-2 py-0.5 text-[11px] font-medium text-emerald-900">
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-emerald-900/10 flex flex-wrap gap-2">
                {onPlanDispatch ? (
                  <button
                    type="button"
                    onClick={() => onPlanDispatch(activeItem)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <Truck className="h-3.5 w-3.5" /> Plan Dispatch to {activeItem.mandi.name.split(' ')[0]}
                  </button>
                ) : (
                  <Link
                    href="/find-mandi"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Compare Full Mandi Table →
                  </Link>
                )}
                {showDashboardLink && (
                  <Link
                    href="/calculator"
                    className="rounded-xl border border-emerald-900/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
                  >
                    Profit Calc
                  </Link>
                )}
              </div>
            </>
          ) : (
            <div className="text-sm text-slate-500 py-8 text-center">No mandi price points available for this crop.</div>
          )}
        </div>
      </div>
    </Card>
  );
}
