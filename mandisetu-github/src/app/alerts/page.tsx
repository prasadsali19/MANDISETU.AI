'use client';

import React, { useMemo, useState } from 'react';
import { Bell, BellRing, CloudRain, Plus, Trash2, TrendingUp } from 'lucide-react';
import { CROPS, getDemoMarketPrices, MANDIS } from '@/lib/data';
import { useMandi } from '@/context/MandiContext';
import { Badge, Card, PageHeader } from '@/components/ui';

export default function AlertsPage() {
  const { alerts, addAlert, toggleAlert, deleteAlert, weather, pushToast } = useMandi();
  const [cropId, setCropId] = useState('onion');
  const [mandiId, setMandiId] = useState('lasalgaon');
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [targetPrice, setTargetPrice] = useState(2500);

  const allPrices = useMemo(() => getDemoMarketPrices(), []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const crop = CROPS.find((c) => c.id === cropId) ?? CROPS[0];
    const mandi = MANDIS.find((m) => m.id === mandiId) ?? MANDIS[0];
    if (targetPrice <= 0) return;

    addAlert({
      crop_id: crop.id,
      crop_name: crop.crop_name,
      mandi_id: mandi.id,
      mandi_name: mandi.name,
      target_price: targetPrice,
      condition,
      is_active: true,
    });
    pushToast({
      title: 'Price Alert Created',
      description: `Watching ${crop.crop_name} at ${mandi.name} (${condition === 'above' ? '≥' : '≤'} ₹${targetPrice}/qtl).`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Crop Price Alerts & Notification Center"
        description="Set target mandi prices and monitor automatic market-trend and weather risk alerts."
        badge={<Badge variant="emerald"><Bell className="h-3 w-3" /> {alerts.length} Price Watchers</Badge>}
      />

      {/* Create Alert Form */}
      <Card className="p-6">
        <h2 className="text-base font-bold text-emerald-950 mb-4">Create New Target Price Alert</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Crop</label>
            <select
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.id}>{c.crop_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Mandi</label>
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
            <label className="block text-xs font-semibold text-slate-600 mb-1">Trigger Condition</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as 'above' | 'below')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold"
            >
              <option value="above">Price Reaches ≥ (Target)</option>
              <option value="below">Price Drops ≤ (Stop-Loss)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Target Price (₹/Qtl)</label>
            <input
              type="number"
              min={100}
              value={targetPrice}
              onChange={(e) => setTargetPrice(Number(e.target.value) || 0)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 py-2.5 px-4 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" /> Set Alert
          </button>
        </form>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Price Alerts List */}
        <Card className="lg:col-span-7 p-6">
          <h2 className="text-base font-bold text-emerald-950 mb-4">Your Price Alerts</h2>
          <div className="space-y-3">
            {alerts.map((alert) => {
              const current = allPrices.find((p) => p.crop_id === alert.crop_id && p.mandi_id === alert.mandi_id);
              const currentModal = current?.modal_price ?? 0;
              const triggered =
                alert.is_active &&
                currentModal > 0 &&
                (alert.condition === 'above' ? currentModal >= alert.target_price : currentModal <= alert.target_price);

              return (
                <div
                  key={alert.id}
                  className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                    triggered ? 'border-emerald-500 bg-emerald-50/70' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      {triggered ? (
                        <Badge variant="emerald"><BellRing className="h-3 w-3" /> TARGET REACHED</Badge>
                      ) : (
                        <Badge variant={alert.is_active ? 'blue' : 'slate'}>
                          {alert.is_active ? 'Monitoring' : 'Paused'}
                        </Badge>
                      )}
                      <span className="text-sm font-bold text-emerald-950">{alert.crop_name}</span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {alert.mandi_name} • Target {alert.condition === 'above' ? '≥' : '≤'} ₹
                      {alert.target_price.toLocaleString('en-IN')}/qtl
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      Current Modal: ₹{currentModal.toLocaleString('en-IN')}/qtl
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleAlert(alert.id)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {alert.is_active ? 'Pause' : 'Resume'}
                    </button>
                    <button
                      onClick={() => deleteAlert(alert.id)}
                      className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                      aria-label="Delete alert"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* System Notification Center */}
        <Card className="lg:col-span-5 p-6 space-y-3">
          <h2 className="text-base font-bold text-emerald-950">Market & Weather Advisories</h2>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-emerald-900">
              <TrendingUp className="h-4 w-4" /> Market Momentum Alert
            </div>
            <p className="mt-1 text-slate-700">
              Tomato modal prices at Pimpalgaon & Pune Gultekdi moved +7.5% day-over-day in reference snapshots.
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-amber-900">
              <CloudRain className="h-4 w-4" /> Weather Transit Status ({weather?.location ?? 'Nashik'})
            </div>
            <p className="mt-1 text-slate-700">
              Current transit risk: <strong>{weather?.transport_risk ?? 'Low'}</strong>, harvest risk:{' '}
              <strong>{weather?.harvest_risk ?? 'Low'}</strong>. Monitor rain probability before open-trolley dispatch.
            </p>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 text-xs">
            <div className="font-bold text-rose-900">Price Softening Watch — Cotton</div>
            <p className="mt-1 text-slate-700">
              Cotton reference rates showed mild softening (-0.7% day-over-day) at Nagpur Kalamna. Review stop-loss alerts.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
