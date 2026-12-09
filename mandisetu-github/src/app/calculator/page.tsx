'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, CheckCircle2, RotateCcw } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CROPS } from '@/lib/data';
import { rankMandisForFarmer } from '@/lib/mandi-engine';
import { useMandi } from '@/context/MandiContext';
import { Badge, Card, PageHeader } from '@/components/ui';

export default function CalculatorPage() {
  const { selectedCropId, setSelectedCropId, selectedLocationId, quantityQuintals, setQuantityQuintals, prices } =
    useMandi();

  const crop = CROPS.find((c) => c.id === selectedCropId) ?? CROPS[0];
  const topModal = prices[0]?.modal_price ?? 2500;

  const [sellingPrice, setSellingPrice] = useState<number>(topModal);
  const [transportCost, setTransportCost] = useState<number>(3600);
  const [loadingCost, setLoadingCost] = useState<number>(1400);
  const [packagingCost, setPackagingCost] = useState<number>(1200);
  const [marketFees, setMarketFees] = useState<number>(1500);
  const [storageCost, setStorageCost] = useState<number>(600);
  const [otherCost, setOtherCost] = useState<number>(300);

  useEffect(() => {
    if (prices[0]?.modal_price) {
      setSellingPrice(prices[0].modal_price);
      setMarketFees(Math.round(prices[0].modal_price * quantityQuintals * 0.015));
    }
  }, [selectedCropId, prices, quantityQuintals]);

  const grossRevenue = Math.max(0, quantityQuintals) * Math.max(0, sellingPrice);
  const totalExpenses =
    Math.max(0, transportCost) +
    Math.max(0, loadingCost) +
    Math.max(0, packagingCost) +
    Math.max(0, marketFees) +
    Math.max(0, storageCost) +
    Math.max(0, otherCost);
  const netRealization = grossRevenue - totalExpenses;
  const netPerQuintal = quantityQuintals > 0 ? Math.round(netRealization / quantityQuintals) : 0;
  const profitMarginPct = grossRevenue > 0 ? ((netRealization / grossRevenue) * 100).toFixed(1) : '0.0';

  const mandiComparison = useMemo(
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

  const bestOption = mandiComparison[0];

  const expenseChart = [
    { name: 'Transport', amount: transportCost },
    { name: 'Market Fees', amount: marketFees },
    { name: 'Loading', amount: loadingCost },
    { name: 'Packaging', amount: packagingCost },
    { name: 'Storage', amount: storageCost },
    { name: 'Other', amount: otherCost },
  ];

  const handleReset = () => {
    setSellingPrice(topModal);
    setTransportCost(3600);
    setLoadingCost(quantityQuintals * 35);
    setPackagingCost(quantityQuintals * 30);
    setMarketFees(Math.round(topModal * quantityQuintals * 0.015));
    setStorageCost(0);
    setOtherCost(0);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Net Realization Calculator"
        description="Transparent calculation of true farmer take-home profit after freight, loading, packaging, market fees, and storage."
        badge={<Badge variant="emerald"><Calculator className="h-3 w-3" /> Exact Formula Engine</Badge>}
        actions={
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs */}
        <Card className="lg:col-span-6 p-6 space-y-4">
          <h2 className="text-base font-bold text-emerald-950">Harvest & Cost Inputs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Crop Name</label>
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
              <label className="block text-xs font-semibold text-slate-600 mb-1">Quantity (Quintals)</label>
              <input
                type="number"
                min={1}
                value={quantityQuintals}
                onChange={(e) => setQuantityQuintals(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Selling Price (₹/Quintal)</label>
              <input
                type="number"
                min={0}
                value={sellingPrice}
                onChange={(e) => setSellingPrice(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Transportation Cost (₹)</label>
              <input
                type="number"
                min={0}
                value={transportCost}
                onChange={(e) => setTransportCost(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Loading & Unloading Cost (₹)</label>
              <input
                type="number"
                min={0}
                value={loadingCost}
                onChange={(e) => setLoadingCost(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Packaging / Gunny Bags (₹)</label>
              <input
                type="number"
                min={0}
                value={packagingCost}
                onChange={(e) => setPackagingCost(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Market Fees / Commission (₹)</label>
              <input
                type="number"
                min={0}
                value={marketFees}
                onChange={(e) => setMarketFees(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Storage Cost (₹)</label>
              <input
                type="number"
                min={0}
                value={storageCost}
                onChange={(e) => setStorageCost(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Other Costs (Weighbridge, Tolls, Misc ₹)</label>
              <input
                type="number"
                min={0}
                value={otherCost}
                onChange={(e) => setOtherCost(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums"
              />
            </div>
          </div>
        </Card>

        {/* Right Output & Breakdown */}
        <div className="lg:col-span-6 space-y-5">
          <Card className="p-6 bg-emerald-950 text-white border-emerald-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Calculated Net Realization ({crop.crop_name})
            </div>
            <div className="mt-2 text-4xl font-extrabold tabular-nums">
              ₹{netRealization.toLocaleString('en-IN')}
            </div>
            <div className="mt-1 text-xs text-emerald-200">
              ₹{netPerQuintal.toLocaleString('en-IN')}/quintal net • {profitMarginPct}% retained of gross revenue
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-emerald-800 pt-4 text-xs">
              <div>
                <div className="text-emerald-300/80">Gross Revenue (Qty × Price)</div>
                <div className="text-lg font-bold tabular-nums mt-0.5">₹{grossRevenue.toLocaleString('en-IN')}</div>
              </div>
              <div>
                <div className="text-emerald-300/80">Total Expenses</div>
                <div className="text-lg font-bold text-amber-300 tabular-nums mt-0.5">
                  −₹{totalExpenses.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-emerald-900/70 p-3 text-[11px] text-emerald-100 font-mono">
              {quantityQuintals} Qtl × ₹{sellingPrice.toLocaleString('en-IN')} = ₹{grossRevenue.toLocaleString('en-IN')} − ₹
              {totalExpenses.toLocaleString('en-IN')} = ₹{netRealization.toLocaleString('en-IN')}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-bold text-emerald-950 mb-3">Expense Breakdown</h3>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expenseChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val: number) => `₹${val.toLocaleString('en-IN')}`} />
                  <Bar dataKey="amount" fill="#d97706" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>

      {/* Profit Comparison Across Mandis */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-emerald-950">Best Selling Option Across Regional Mandis</h2>
            <p className="text-xs text-slate-500">Comparing {quantityQuintals} Qtl {crop.crop_name} using reference mandi rates & estimated road freight</p>
          </div>
          {bestOption && (
            <Badge variant="emerald">
              <CheckCircle2 className="h-3 w-3" /> Best Option: {bestOption.mandi.name} (₹{bestOption.net_realization.toLocaleString('en-IN')})
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {mandiComparison.slice(0, 4).map((m) => (
            <div
              key={m.mandi.id}
              className={`rounded-2xl border p-4 ${
                m.rank === 1 ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-950">#{m.rank} {m.mandi.name.split(' ')[0]}</span>
                <span className="text-slate-500">{m.distance_km} km</span>
              </div>
              <div className="mt-2 text-xl font-extrabold text-emerald-700 tabular-nums">
                ₹{m.net_realization.toLocaleString('en-IN')}
              </div>
              <div className="mt-1 text-[11px] text-slate-600 tabular-nums">
                Modal ₹{m.price.modal_price}/qtl • Exp ₹{m.total_expenses.toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
