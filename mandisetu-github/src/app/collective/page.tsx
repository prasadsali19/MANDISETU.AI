'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Plus, Truck, UserPlus, Users } from 'lucide-react';
import { CROPS, LOCATIONS } from '@/lib/data';
import { useMandi } from '@/context/MandiContext';
import { Badge, Card, PageHeader } from '@/components/ui';

export default function CollectiveSellingPage() {
  const { groups, farmer, createGroup, joinGroup, acceptGroupOffer, pushToast } = useMandi();

  const [showCreate, setShowCreate] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [cropId, setCropId] = useState('onion');
  const [locationName, setLocationName] = useState(LOCATIONS[0].name);
  const [targetQty, setTargetQty] = useState(200);
  const [initialQty, setInitialQty] = useState(40);

  const [joiningGroupId, setJoiningGroupId] = useState<string | null>(null);
  const [joinQty, setJoinQty] = useState<number>(30);
  const [joinVillage, setJoinVillage] = useState<string>('Lasalgaon');

  const totalPooled = useMemo(() => groups.reduce((s, g) => s + g.total_quantity, 0), [groups]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    createGroup({
      group_name: groupName.trim(),
      crop_id: cropId,
      location: locationName,
      target_quantity: Math.max(50, targetQty),
      initial_qty: Math.max(5, initialQty),
    });
    pushToast({
      title: 'Farmer Group Created',
      description: `${groupName} is now live for fellow farmers to pool produce.`,
      variant: 'success',
    });
    setGroupName('');
    setShowCreate(false);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joiningGroupId || joinQty <= 0) return;
    joinGroup(joiningGroupId, farmer.name, joinVillage.trim() || 'Nashik', joinQty);
    pushToast({
      title: 'Joined Farmer Pool',
      description: `Added ${joinQty} Qtl to the collective selling pool.`,
      variant: 'success',
    });
    setJoiningGroupId(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Collective Selling — Farmer Groups"
        description="Pool harvests across village farmers to unlock bulk buyer rates, shared truck freight, and stronger price negotiation."
        badge={<Badge variant="emerald"><Users className="h-3 w-3" /> {groups.length} Active Pools</Badge>}
        actions={
          <button
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" /> Create Farmer Group
          </button>
        }
      />

      {/* Collective KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-xs font-semibold text-slate-500 uppercase">Total Pooled Quantity</div>
          <div className="mt-1.5 text-2xl font-extrabold text-emerald-950 tabular-nums">{totalPooled} Qtl</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-semibold text-slate-500 uppercase">Participating Farmers</div>
          <div className="mt-1.5 text-2xl font-extrabold text-emerald-950 tabular-nums">
            {groups.reduce((s, g) => s + g.members.length, 0)} Farmers
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-semibold text-slate-500 uppercase">Bulk Buyer Offers</div>
          <div className="mt-1.5 text-2xl font-extrabold text-emerald-700 tabular-nums">
            {groups.reduce((s, g) => s + g.buyer_offers.length, 0)} Active Offers (Demo)
          </div>
        </Card>
      </div>

      {/* Create Group Form */}
      {showCreate && (
        <Card className="p-6 border-emerald-500/30 bg-emerald-50/40">
          <h3 className="text-base font-bold text-emerald-950 mb-4">Launch a New Collective Selling Group</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Group Name</label>
              <input
                type="text"
                required
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g., Sinnar Onion Farmers Pool"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Crop</label>
              <select
                value={cropId}
                onChange={(e) => setCropId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold"
              >
                {CROPS.filter((c) => c.id !== 'turmeric').map((c) => (
                  <option key={c.id} value={c.id}>{c.crop_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Location</label>
              <select
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold"
              >
                {LOCATIONS.map((l) => (
                  <option key={l.id} value={l.name}>{l.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Target / Your Qty (Qtl)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={50}
                  value={targetQty}
                  onChange={(e) => setTargetQty(Number(e.target.value) || 100)}
                  className="w-1/2 rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm tabular-nums"
                  title="Target Group Quantity"
                />
                <input
                  type="number"
                  min={5}
                  value={initialQty}
                  onChange={(e) => setInitialQty(Number(e.target.value) || 10)}
                  className="w-1/2 rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm tabular-nums"
                  title="Your Initial Contribution"
                />
              </div>
            </div>
            <div className="lg:col-span-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Create Pool
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Groups List */}
      <div className="space-y-6">
        {groups.map((grp) => {
          const pct = Math.min(100, Math.round((grp.total_quantity / Math.max(1, grp.target_quantity)) * 100));
          return (
            <Card key={grp.id} className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-emerald-950">{grp.group_name}</h3>
                    <Badge variant="emerald">{grp.crop_name}</Badge>
                    <Badge variant={grp.status === 'offer_accepted' ? 'blue' : 'amber'}>
                      {grp.status.replace(/_/g, ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {grp.location} • {grp.members.length} participating farmers
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Pooled / Target</div>
                    <div className="text-lg font-extrabold text-emerald-800 tabular-nums">
                      {grp.total_quantity} / {grp.target_quantity} Qtl ({pct}%)
                    </div>
                  </div>
                  {grp.status !== 'offer_accepted' && (
                    <button
                      onClick={() => setJoiningGroupId(joiningGroupId === grp.id ? null : grp.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <UserPlus className="h-3.5 w-3.5" /> Add My Crop
                    </button>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-4 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>

              {/* Inline Join Form */}
              {joiningGroupId === grp.id && (
                <form
                  onSubmit={handleJoin}
                  className="mt-4 rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 flex flex-wrap items-end gap-3"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Your Village</label>
                    <input
                      type="text"
                      value={joinVillage}
                      onChange={(e) => setJoinVillage(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Your Quantity (Qtl)</label>
                    <input
                      type="number"
                      min={1}
                      value={joinQty}
                      onChange={(e) => setJoinQty(Math.max(1, Number(e.target.value) || 1))}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm w-28 tabular-nums"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Confirm Contribution
                  </button>
                </form>
              )}

              {/* Members + Buyer Offers Grid */}
              <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                    Farmer Participation ({grp.members.length})
                  </h4>
                  <div className="space-y-2">
                    {grp.members.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-800">{m.farmer_name}</span>
                          <span className="text-slate-500"> ({m.village})</span>
                        </div>
                        <span className="font-bold text-emerald-800 tabular-nums">{m.quantity_quintals} Qtl</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                    Bulk Buyer Offers (Demo Comparison)
                  </h4>
                  <div className="space-y-2.5">
                    {grp.buyer_offers.map((offer) => {
                      const eligible = grp.total_quantity >= offer.min_quantity_required;
                      const isAccepted = grp.selected_offer_id === offer.id;
                      return (
                        <div
                          key={offer.id}
                          className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                            isAccepted ? 'border-emerald-500 bg-emerald-50/70' : 'border-slate-200 bg-white'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-emerald-950">{offer.buyer_name}</span>
                              <Badge variant="amber">Demo</Badge>
                            </div>
                            <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-2">
                              <span>Min Lot: {offer.min_quantity_required} Qtl</span>
                              <span>•</span>
                              <span className="inline-flex items-center gap-1">
                                <Truck className="h-3 w-3" /> {offer.pickup_included ? 'Free Farm Pickup' : 'Farmer Transport'}
                              </span>
                              <span>•</span>
                              <span>Valid till {offer.valid_until}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <div className="text-base font-extrabold text-emerald-700 tabular-nums">
                                ₹{offer.offered_price.toLocaleString('en-IN')}/qtl
                              </div>
                              <div className="text-[11px] text-slate-500 tabular-nums">
                                Pool Value: ₹{(grp.total_quantity * offer.offered_price).toLocaleString('en-IN')}
                              </div>
                            </div>

                            {isAccepted ? (
                              <Badge variant="emerald"><CheckCircle2 className="h-3 w-3" /> Accepted</Badge>
                            ) : (
                              <button
                                disabled={!eligible || grp.status === 'offer_accepted'}
                                onClick={() => {
                                  acceptGroupOffer(grp.id, offer.id);
                                  pushToast({
                                    title: 'Collective Offer Accepted',
                                    description: `Confirmed ${grp.total_quantity} Qtl collective sale with ${offer.buyer_name} in My Orders.`,
                                    variant: 'success',
                                  });
                                }}
                                className="rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-500"
                              >
                                {eligible ? 'Accept Offer' : `Need ${offer.min_quantity_required - grp.total_quantity} Qtl`}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
