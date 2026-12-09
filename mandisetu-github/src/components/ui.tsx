'use client';

import React from 'react';
import { clsx } from 'clsx';
import { AlertTriangle, CheckCircle2, Info, Sparkles } from 'lucide-react';

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        'rounded-3xl bg-white/95 border border-emerald-950/8 shadow-[0_8px_30px_-12px_rgba(11,59,41,0.10)] transition-all duration-300',
        className
      )}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  variant = 'emerald',
  className,
}: {
  children: React.ReactNode;
  variant?: 'emerald' | 'amber' | 'red' | 'slate' | 'blue';
  className?: string;
}) {
  const styles = {
    emerald: 'bg-emerald-50 text-emerald-900 border-emerald-200/80',
    amber: 'bg-[#fdf6ea] text-[#8a5718] border-[#ead6b3]',
    red: 'bg-rose-50 text-rose-800 border-rose-200',
    slate: 'bg-[#f4f3ef] text-slate-700 border-[#e4dfd5]',
    blue: 'bg-sky-50 text-sky-900 border-sky-200',
  };
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function SourceBanner({
  isDemo,
  source,
  timestamp,
  extraNote,
}: {
  isDemo: boolean;
  source: string;
  timestamp?: string;
  extraNote?: string;
}) {
  return (
    <div
      className={clsx(
        'flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-xs shadow-2xs',
        isDemo
          ? 'bg-[#fdf8ee] border-[#ebd9b8] text-[#7c5318]'
          : 'bg-emerald-50/85 border-emerald-200 text-emerald-950'
      )}
    >
      <div className="flex items-center gap-2">
        {isDemo ? (
          <Info className="h-3.5 w-3.5 shrink-0 text-amber-700" />
        ) : (
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
        )}
        <span className="font-semibold">{source}</span>
        {extraNote && <span className="opacity-80">• {extraNote}</span>}
      </div>
      {timestamp && (
        <span className="text-[11px] opacity-80">
          Updated: {timestamp.slice(0, 16).replace('T', ' ')}
        </span>
      )}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  badge,
  actions,
}: {
  title: string;
  description: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6 pb-5 border-b border-emerald-950/8">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-950">{title}</h1>
          {badge}
        </div>
        <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function AiBadge({ label = 'AI Grounded Insight' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950 px-3 py-1 text-[11px] font-semibold text-emerald-50 shadow-2xs">
      <Sparkles className="h-3 w-3 text-emerald-300" />
      {label}
    </span>
  );
}

export function WarningCallout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#ebd9b8] bg-[#fdf8ee] p-4 text-sm text-[#6b4614]">
      <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
      <div>
        <div className="font-bold">{title}</div>
        <div className="text-xs opacity-90 mt-0.5 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
