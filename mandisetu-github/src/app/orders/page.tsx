'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { PackageCheck, ShoppingBag, Users } from 'lucide-react';
import { useMandi } from '@/context/MandiContext';
import { Badge, Card, PageHeader } from '@/components/ui';
import { OrderRecord } from '@/types';

const STATUS_BADGE: Record<OrderRecord['status'], 'amber' | 'blue' | 'emerald' | 'slate' | 'red'> = {
  pending_inquiry: 'amber',
  confirmed: 'blue',
  in_transit: 'blue',
  completed: 'emerald',
  cancelled: 'red',
};

export default function OrdersPage() {
  const { orders, updateOrderStatus, pushToast } = useMandi();
  const [filterStatus, setFilterStatus] = useState<'ALL' | OrderRecord['status']>('ALL');

  const visibleOrders = useMemo(
    () => (filterStatus === 'ALL' ? orders : orders.filter((o) => o.status === filterStatus)),
    [orders, filterStatus]
  );

  const totalNet = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.net_realization, 0),
    [orders]
  );
  const totalQty = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.quantity, 0),
    [orders]
  );

  const changeStatus = (id: string, status: OrderRecord['status']) => {
    updateOrderStatus(id, status);
    pushToast({ title: 'Order Updated', description: `Order ${id} marked as ${status.replace('_', ' ')}.`, variant: 'info' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Orders & Inquiries"
        description="Track direct buyer inquiries, collective selling pool dispatches, and planned APMC mandi slots."
        badge={<Badge variant="emerald"><PackageCheck className="h-3 w-3" /> {orders.length} Records</Badge>}
        actions={
          <div className="flex gap-2">
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
            >
              <ShoppingBag className="h-3.5 w-3.5" /> Buyer Marketplace
            </Link>
            <Link
              href="/collective"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Users className="h-3.5 w-3.5" /> Collective Selling
            </Link>
          </div>
        }
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-xs font-semibold text-slate-500 uppercase">Active / Completed Orders</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-950 tabular-nums">
            {orders.filter((o) => o.status !== 'cancelled').length}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-semibold text-slate-500 uppercase">Total Crop Volume</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-950 tabular-nums">{totalQty} Quintals</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-semibold text-slate-500 uppercase">Est. Cumulative Net Value</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-700 tabular-nums">
            ₹{totalNet.toLocaleString('en-IN')}
          </div>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['ALL', 'pending_inquiry', 'confirmed', 'in_transit', 'completed', 'cancelled'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filterStatus === st
                ? 'bg-emerald-700 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-emerald-50'
            }`}
          >
            {st === 'ALL' ? 'All Orders' : st.replace(/_/g, ' ').toUpperCase()}
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {visibleOrders.length === 0 ? (
          <Card className="p-10 text-center text-sm text-slate-500">No orders match this status filter.</Card>
        ) : (
          visibleOrders.map((order) => (
            <Card key={order.id} className="p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">{order.id}</span>
                    <Badge variant={STATUS_BADGE[order.status]}>{order.status.replace(/_/g, ' ').toUpperCase()}</Badge>
                    <Badge variant="slate">{order.order_type.replace(/_/g, ' ')}</Badge>
                  </div>
                  <h3 className="text-base font-bold text-emerald-950">
                    {order.crop_name} ({order.quantity} Qtl) → {order.buyer_name}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {order.mandi_or_location} • {order.notes}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="text-left sm:text-right">
                    <div className="text-xs text-slate-500">Rate ₹{order.price_per_quintal.toLocaleString('en-IN')}/qtl</div>
                    <div className="text-xl font-extrabold text-emerald-700 tabular-nums">
                      Net ₹{order.net_realization.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-slate-400 tabular-nums">
                      Gross ₹{order.gross_revenue.toLocaleString('en-IN')}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {order.status === 'pending_inquiry' && (
                      <button
                        onClick={() => changeStatus(order.id, 'confirmed')}
                        className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Confirm
                      </button>
                    )}
                    {order.status === 'confirmed' && (
                      <button
                        onClick={() => changeStatus(order.id, 'in_transit')}
                        className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800"
                      >
                        Dispatch
                      </button>
                    )}
                    {order.status === 'in_transit' && (
                      <button
                        onClick={() => changeStatus(order.id, 'completed')}
                        className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Complete
                      </button>
                    )}
                    {order.status !== 'completed' && order.status !== 'cancelled' && (
                      <button
                        onClick={() => changeStatus(order.id, 'cancelled')}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
