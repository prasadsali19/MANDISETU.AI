'use client';

import React, { useMemo, useState } from 'react';
import { Building2, CheckCircle2, Info, MapPin, Search, Send, ShoppingBag, X } from 'lucide-react';
import { CROPS } from '@/lib/data';
import { useMandi } from '@/context/MandiContext';
import { Badge, Card, PageHeader, WarningCallout } from '@/components/ui';
import { BuyerListing } from '@/types';

export default function MarketplacePage() {
  const { buyers, farmer, addOrder, pushToast } = useMandi();
  const [search, setSearch] = useState('');
  const [cropFilter, setCropFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [activeBuyer, setActiveBuyer] = useState<BuyerListing | null>(null);
  const [inquiryQty, setInquiryQty] = useState<number>(30);
  const [inquiryNotes, setInquiryNotes] = useState<string>('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return buyers.filter((b) => {
      const matchSearch =
        !q ||
        b.buyer_name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.crop_required.toLowerCase().includes(q);
      const matchCrop = cropFilter === 'ALL' || b.crop_id === cropFilter;
      const matchType = typeFilter === 'ALL' || b.buyer_type === typeFilter;
      return matchSearch && matchCrop && matchType;
    });
  }, [buyers, search, cropFilter, typeFilter]);

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBuyer) return;
    if (inquiryQty <= 0) {
      pushToast({ title: 'Invalid quantity', description: 'Please enter a positive quintal quantity.', variant: 'warning' });
      return;
    }

    const gross = Math.round(inquiryQty * activeBuyer.offered_price);
    const estExp = Math.round(gross * 0.03);
    addOrder({
      buyer_id: activeBuyer.id,
      buyer_name: activeBuyer.buyer_name,
      farmer_id: farmer.id,
      crop_id: activeBuyer.crop_id,
      crop_name: activeBuyer.crop_required,
      mandi_or_location: activeBuyer.location,
      quantity: inquiryQty,
      price_per_quintal: activeBuyer.offered_price,
      gross_revenue: gross,
      estimated_expenses: estExp,
      net_realization: gross - estExp,
      status: 'pending_inquiry',
      order_type: 'direct_buyer',
      notes: inquiryNotes.trim() || `Direct marketplace inquiry for ${activeBuyer.min_grade}`,
    });

    pushToast({
      title: 'Inquiry Sent (Demo Workflow)',
      description: `Submitted ${inquiryQty} Qtl ${activeBuyer.crop_required} offer to ${activeBuyer.buyer_name}. Track it in My Orders.`,
      variant: 'success',
    });
    setActiveBuyer(null);
    setInquiryNotes('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Buyer Marketplace"
        description="Browse institutional buyers, exporters, and FPO aggregators with transparent offered prices and payment terms."
        badge={<Badge variant="amber"><Info className="h-3 w-3" /> Demo Sample Listings</Badge>}
      />

      <WarningCallout title="Transparent Demo Data Notice">
        All buyer profiles below are sample demonstration listings for hackathon evaluation and are explicitly marked
        as <strong>Demo Sample Listing</strong>—they are not live KYC-verified commercial entities.
      </WarningCallout>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search buyer, city, or crop..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <select
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold"
          >
            <option value="ALL">All Crops</option>
            {CROPS.filter((c) => c.id !== 'turmeric').map((c) => (
              <option key={c.id} value={c.id}>{c.crop_name}</option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold"
          >
            <option value="ALL">All Buyer Types</option>
            <option value="Exporter">Exporter</option>
            <option value="Food Processor">Food Processor</option>
            <option value="Retail Chain">Retail Chain</option>
            <option value="Wholesaler">Wholesaler</option>
          </select>
        </div>
      </Card>

      {/* Buyer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((buyer) => (
          <Card key={buyer.id} className="p-5 flex flex-col justify-between hover:border-emerald-500/40">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="amber">Demo Sample Listing</Badge>
                <Badge variant="slate">{buyer.buyer_type}</Badge>
              </div>

              <h3 className="mt-3 text-lg font-bold text-emerald-950">{buyer.buyer_name}</h3>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <Building2 className="h-3.5 w-3.5" /> {buyer.organization}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-emerald-600" /> {buyer.location}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-emerald-50/60 border border-emerald-900/10 p-3 text-xs">
                <div>
                  <div className="text-slate-500">Crop Required</div>
                  <div className="font-bold text-emerald-950">{buyer.crop_required}</div>
                </div>
                <div>
                  <div className="text-slate-500">Offered Price</div>
                  <div className="font-extrabold text-emerald-700 tabular-nums">
                    ₹{buyer.offered_price.toLocaleString('en-IN')}/qtl
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Qty Needed</div>
                  <div className="font-semibold text-slate-800 tabular-nums">{buyer.quantity_required} Qtl</div>
                </div>
                <div>
                  <div className="text-slate-500">Min Grade</div>
                  <div className="font-semibold text-slate-800">{buyer.min_grade}</div>
                </div>
              </div>

              <div className="mt-3 text-xs text-slate-600 flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{buyer.payment_terms}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setActiveBuyer(buyer);
                setInquiryQty(Math.min(40, buyer.quantity_required));
              }}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" /> Send Sell Inquiry
            </button>
          </Card>
        ))}
      </div>

      {/* Inquiry Modal */}
      {activeBuyer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/50 backdrop-blur-xs p-4">
          <Card className="max-w-md w-full p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-emerald-950">Send Inquiry to {activeBuyer.buyer_name}</h3>
                <p className="text-xs text-slate-500">{activeBuyer.crop_required} @ ₹{activeBuyer.offered_price}/qtl</p>
              </div>
              <button onClick={() => setActiveBuyer(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitInquiry} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Your Available Quantity (Quintals, max {activeBuyer.quantity_required})
                </label>
                <input
                  type="number"
                  min={1}
                  max={activeBuyer.quantity_required}
                  value={inquiryQty}
                  onChange={(e) => setInquiryQty(Number(e.target.value) || 0)}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Lot Quality & Pickup Notes</label>
                <textarea
                  rows={3}
                  value={inquiryNotes}
                  onChange={(e) => setInquiryNotes(e.target.value)}
                  placeholder="e.g., Grade A cured onions, ready for farm-gate loading tomorrow..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                Estimated Gross Value: <strong>₹{(inquiryQty * activeBuyer.offered_price).toLocaleString('en-IN')}</strong>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveBuyer(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <Send className="h-3.5 w-3.5" /> Submit Inquiry
                </button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
