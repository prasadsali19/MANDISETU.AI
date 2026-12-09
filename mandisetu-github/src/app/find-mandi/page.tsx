'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  Filter,
  MapPin,
  Search,
  Sparkles,
  Truck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CROPS, LOCATIONS } from '@/lib/data';
import { CropGrade, rankMandisForFarmer, TRANSPORT_RATES, TransportMode } from '@/lib/mandi-engine';
import { useMandi } from '@/context/MandiContext';
import { AiBadge, Badge, Card, PageHeader, SourceBanner } from '@/components/ui';
import { LiveMandiMap } from '@/components/LiveMandiMap';

export default function FindMandiPage() {
  const {
    selectedCropId,
    setSelectedCropId,
    selectedLocationId,
    setSelectedLocationId,
    quantityQuintals,
    setQuantityQuintals,
    prices,
    pricesSource,
    pricesIsDemo,
    farmer,
    addOrder,
    pushToast,
  } = useMandi();

  const [grade, setGrade] = useState<CropGrade>('FAQ');
  const [transportMode, setTransportMode] = useState<TransportMode>('pickup_mini');
  const [sellingDate, setSellingDate] = useState<string>('2026-12-10');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'net' | 'modal' | 'distance' | 'score'>('net');

  const crop = CROPS.find((c) => c.id === selectedCropId) ?? CROPS[0];

  const ranked = useMemo(
    () =>
      rankMandisForFarmer({
        prices,
        locationId: selectedLocationId,
        quantityQuintals,
        grade,
        transportMode,
      }),
    [prices, selectedLocationId, quantityQuintals, grade, transportMode]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ranked.filter((item) => {
      const matchesSearch =
        !q ||
        item.mandi.name.toLowerCase().includes(q) ||
        item.mandi.location.toLowerCase().includes(q);
      const matchesState = stateFilter === 'ALL' || item.mandi.state === stateFilter;
      return matchesSearch && matchesState;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'modal') return b.grade_adjusted_price - a.grade_adjusted_price;
      if (sortBy === 'distance') return a.distance_km - b.distance_km;
      if (sortBy === 'score') return b.ai_score - a.ai_score;
      return b.net_realization - a.net_realization;
    });
  }, [ranked, searchQuery, stateFilter, sortBy]);

  const best = ranked[0];

  const chartData = useMemo(
    () =>
      ranked.slice(0, 6).map((r) => ({
        name: r.mandi.name.split(' ')[0],
        net: r.net_realization,
        expenses: r.total_expenses,
      })),
    [ranked]
  );

  const handleBookSlot = (item: typeof best) => {
    if (!item) return;
    addOrder({
      buyer_id: item.mandi.id,
      buyer_name: item.mandi.name,
      farmer_id: farmer.id,
      crop_id: crop.id,
      crop_name: crop.crop_name,
      mandi_or_location: item.mandi.location,
      quantity: quantityQuintals,
      price_per_quintal: item.grade_adjusted_price,
      gross_revenue: item.gross_revenue,
      estimated_expenses: item.total_expenses,
      net_realization: item.net_realization,
      status: 'pending_inquiry',
      order_type: 'mandi_slot',
      notes: `Planned dispatch on ${sellingDate} via ${TRANSPORT_RATES[transportMode].label} (${grade})`,
    });
    pushToast({
      title: 'Mandi Dispatch Planned',
      description: `Added ${quantityQuintals} Qtl ${crop.crop_name} slot for ${item.mandi.name} to My Orders.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Find Best Mandi"
        description="AI-ranked APMC comparison accounting for road distance, freight cost, APMC fees, and grade adjustments."
        badge={<AiBadge label="Net-Profit Ranking Engine" />}
      />

      <SourceBanner isDemo={pricesIsDemo} source={pricesSource} timestamp={prices[0]?.date} />

      {/* Input Controls */}
      <Card className="p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Crop</label>
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-emerald-950"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.id}>{c.crop_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Quantity (Qtl)</label>
            <input
              type="number"
              min={1}
              max={2000}
              value={quantityQuintals}
              onChange={(e) => setQuantityQuintals(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-emerald-950 tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Crop Grade</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value as CropGrade)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-emerald-950"
            >
              <option value="Grade A">Grade A (+7% est.)</option>
              <option value="FAQ">FAQ (Standard)</option>
              <option value="Grade B">Grade B (-8% est.)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Farmer Location</label>
            <select
              value={selectedLocationId}
              onChange={(e) => setSelectedLocationId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-emerald-950"
            >
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Selling Date</label>
            <input
              type="date"
              value={sellingDate}
              onChange={(e) => setSellingDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-emerald-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Transport Mode</label>
            <select
              value={transportMode}
              onChange={(e) => setTransportMode(e.target.value as TransportMode)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-emerald-950"
            >
              {Object.entries(TRANSPORT_RATES).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* AI Top Recommendation Explanation */}
      {best && (
        <Card className="p-6 bg-gradient-to-r from-emerald-950 to-emerald-900 text-white border-emerald-800">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" /> #1 AI Recommended Mandi • Score {best.ai_score}/100
              </div>
              <h2 className="text-2xl font-bold">{best.mandi.name} — {best.mandi.location}</h2>
              <p className="text-sm text-emerald-100/90 leading-relaxed">
                <strong>Why selected:</strong> {best.explanation}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {best.mandi.facilities.map((f) => (
                  <span key={f} className="rounded-lg bg-emerald-800/80 px-2.5 py-1 text-[11px] text-emerald-200">
                    {f}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-4 min-w-[240px] space-y-2">
              <div className="text-xs text-emerald-200">Estimated Net Realization</div>
              <div className="text-3xl font-extrabold tabular-nums">₹{best.net_realization.toLocaleString('en-IN')}</div>
              <div className="text-xs text-emerald-200/90 tabular-nums">
                Gross: ₹{best.gross_revenue.toLocaleString('en-IN')} − Expenses: ₹{best.total_expenses.toLocaleString('en-IN')}
              </div>
              <button
                onClick={() => handleBookSlot(best)}
                className="w-full mt-2 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-emerald-950 hover:bg-emerald-400 transition-colors"
              >
                Plan Dispatch to This Mandi
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Live High-Price Market Map */}
      <LiveMandiMap rankedOverride={ranked} onPlanDispatch={handleBookSlot} />

      {/* Net Realization Comparison Chart */}
      <Card className="p-5">
        <h3 className="text-base font-bold text-emerald-950 mb-1">Net Realization vs. Expenses Comparison</h3>
        <p className="text-xs text-slate-500 mb-4">Top 6 mandis for {quantityQuintals} Qtl {crop.crop_name} ({grade})</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
              <Tooltip formatter={(val: number) => `₹${val.toLocaleString('en-IN')}`} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="net" name="Net Realization" fill="#059669" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" name="Transport & Fees" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Search, Filter & Sort Toolbar */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mandi name or district..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Filter className="h-3.5 w-3.5" />
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="ALL">All States</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Madhya Pradesh">Madhya Pradesh</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <ArrowUpDown className="h-3.5 w-3.5" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="net">Sort: Highest Net Realization</option>
                <option value="modal">Sort: Highest Modal Price</option>
                <option value="distance">Sort: Nearest Distance</option>
                <option value="score">Sort: AI Score</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Full Required Comparison Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-emerald-950 text-emerald-100 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Rank</th>
                <th className="px-4 py-3.5">Mandi Name</th>
                <th className="px-4 py-3.5">Market Location</th>
                <th className="px-4 py-3.5 text-right">Minimum Price</th>
                <th className="px-4 py-3.5 text-right">Maximum Price</th>
                <th className="px-4 py-3.5 text-right">Modal Price</th>
                <th className="px-4 py-3.5 text-right">Distance</th>
                <th className="px-4 py-3.5 text-right">Transportation Cost</th>
                <th className="px-4 py-3.5 text-right">Estimated Gross Revenue</th>
                <th className="px-4 py-3.5 text-right">Estimated Net Realization</th>
                <th className="px-4 py-3.5">Price Updated Date</th>
                <th className="px-4 py-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((item) => (
                <tr key={item.mandi.id} className={item.rank === 1 ? 'bg-emerald-50/50' : 'hover:bg-slate-50'}>
                  <td className="px-4 py-3 font-bold">
                    <Badge variant={item.rank === 1 ? 'emerald' : 'slate'}>#{item.rank}</Badge>
                  </td>
                  <td className="px-4 py-3 font-bold text-emerald-950 whitespace-nowrap">{item.mandi.name}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3 text-emerald-600" /> {item.mandi.location}</span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">₹{item.price.min_price.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right tabular-nums">₹{item.price.max_price.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-emerald-900">
                    ₹{item.grade_adjusted_price.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">{item.distance_km} km</td>
                  <td className="px-4 py-3 text-right tabular-nums text-amber-800">
                    ₹{item.transport_cost.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    ₹{item.gross_revenue.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right font-extrabold tabular-nums text-emerald-700">
                    ₹{item.net_realization.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{item.price.date}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleBookSlot(item)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                    >
                      <Truck className="h-3 w-3" /> Plan Sale
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Interactive Mandi Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.slice(0, 6).map((item) => (
          <Card key={`card-${item.mandi.id}`} className="p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant={item.rank === 1 ? 'emerald' : 'slate'}>Rank #{item.rank} • AI {item.ai_score}/100</Badge>
                <span className="text-xs font-semibold text-slate-500">{item.distance_km} km</span>
              </div>
              <h4 className="mt-3 text-base font-bold text-emerald-950">{item.mandi.name}</h4>
              <p className="text-xs text-slate-500">{item.mandi.location}</p>
              <p className="mt-3 text-xs text-slate-600 leading-relaxed">{item.explanation}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-slate-500">Est. Net Realization</div>
                <div className="text-lg font-extrabold text-emerald-700 tabular-nums">
                  ₹{item.net_realization.toLocaleString('en-IN')}
                </div>
              </div>
              <button
                onClick={() => handleBookSlot(item)}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-700/20 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Select
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
