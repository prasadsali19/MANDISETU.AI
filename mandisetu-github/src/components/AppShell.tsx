'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import {
  Bell,
  Bot,
  Calculator,
  CloudSun,
  Compass,
  Globe,
  Home,
  LayoutDashboard,
  Menu,
  PackageCheck,
  Settings,
  ShoppingBag,
  Sparkles,
  Sprout,
  TrendingUp,
  Users,
  X,
  CheckCircle2,
  Info,
  AlertTriangle,
} from 'lucide-react';
import { CROPS, LOCATIONS } from '@/lib/data';
import { useMandi } from '@/context/MandiContext';
import { Language } from '@/types';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    language,
    setLanguage,
    t,
    selectedCropId,
    setSelectedCropId,
    selectedLocationId,
    setSelectedLocationId,
    triggeredAlertsCount,
    pricesIsDemo,
    weather,
    toasts,
    dismissToast,
  } = useMandi();

  const [mobileOpen, setMobileOpen] = useState(false);

  // Landing page renders its own full-bleed aerial header/layout
  if (pathname === '/') {
    return (
      <>
        {children}
        <ToastStack toasts={toasts} dismissToast={dismissToast} />
      </>
    );
  }

  const navItems = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { href: '/find-mandi', label: t.nav.findMandi, icon: Compass },
    { href: '/advisor', label: t.nav.advisor, icon: Sparkles },
    { href: '/forecast', label: t.nav.forecast, icon: TrendingUp },
    { href: '/weather', label: t.nav.weather, icon: CloudSun },
    { href: '/calculator', label: t.nav.calculator, icon: Calculator },
    { href: '/marketplace', label: t.nav.marketplace, icon: ShoppingBag },
    { href: '/collective', label: t.nav.collective, icon: Users },
    { href: '/orders', label: t.nav.orders, icon: PackageCheck },
    { href: '/alerts', label: t.nav.alerts, icon: Bell, badge: triggeredAlertsCount },
    { href: '/chat', label: t.nav.chat, icon: Bot, highlight: true },
    { href: '/settings', label: t.nav.settings, icon: Settings },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-emerald-950 text-emerald-50 border-r border-emerald-900/50">
      <div className="flex items-center justify-between px-5 py-5 border-b border-emerald-900/60">
        <Link href="/" className="flex items-center gap-2.5 group" onClick={() => setMobileOpen(false)}>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500 text-emerald-950 shadow-sm group-hover:scale-105 transition-transform">
            <Sprout className="h-5 w-5 stroke-[2.4]" />
          </div>
          <div>
            <div className="text-base font-extrabold tracking-tight text-white">MANDISETU</div>
            <div className="text-[10px] font-semibold text-emerald-300/85 uppercase tracking-widest">Agri Intelligence</div>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-xl p-1.5 text-emerald-200 hover:bg-emerald-900"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-semibold text-emerald-300/80 hover:bg-emerald-900/70 hover:text-white transition-colors mb-2"
        >
          <Home className="h-4 w-4" />
          <span>{t.nav.home}</span>
        </Link>

        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={clsx(
                'flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all',
                active
                  ? 'bg-white text-emerald-950 font-bold shadow-sm'
                  : item.highlight
                    ? 'bg-emerald-900/80 text-emerald-100 border border-emerald-700/50 hover:bg-emerald-800'
                    : 'text-emerald-100/80 hover:bg-emerald-900/60 hover:text-white'
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className={clsx('h-4 w-4 shrink-0', active ? 'text-emerald-700' : 'text-emerald-400')} />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={clsx(
                    'rounded-full px-2 py-0.5 text-[11px] font-bold',
                    active ? 'bg-emerald-950 text-emerald-200' : 'bg-amber-400 text-emerald-950'
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-emerald-900/60">
        <div className="rounded-2xl bg-emerald-900/60 p-3.5 text-xs border border-emerald-800/70">
          <div className="flex items-center justify-between text-emerald-300 font-medium">
            <span>Data Mode</span>
            <span className={clsx('h-2 w-2 rounded-full', pricesIsDemo ? 'bg-amber-400' : 'bg-emerald-400')} />
          </div>
          <div className="mt-1 text-white font-semibold">
            {pricesIsDemo ? t.demoBadge : 'Live AGMARKNET'}
          </div>
          <div className="mt-1 text-[11px] text-emerald-300/75">
            Weather: {weather?.is_live ? t.liveWeather : 'Demo Snapshot'}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f7f8f5]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-emerald-950/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Floating Pill Top Navbar */}
        <header className="sticky top-0 z-30 px-4 sm:px-6 lg:px-8 pt-3 pb-1">
          <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-950/10 bg-white/90 backdrop-blur-md px-4 py-2.5 shadow-[0_8px_24px_-12px_rgba(11,59,41,0.12)]">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden rounded-xl border border-emerald-900/15 p-2 text-emerald-900 hover:bg-emerald-50"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Quick Crop & Location Context Selectors */}
              <div className="hidden sm:flex items-center gap-2">
                <select
                  value={selectedCropId}
                  onChange={(e) => setSelectedCropId(e.target.value)}
                  aria-label="Global Crop Selector"
                  className="rounded-xl border border-emerald-900/12 bg-[#f5f8f5] px-3 py-1.5 text-xs font-semibold text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {CROPS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {language === 'mr' ? c.crop_name_mr : language === 'hi' ? c.crop_name_hi : c.crop_name}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedLocationId}
                  onChange={(e) => setSelectedLocationId(e.target.value)}
                  aria-label="Global Location Selector"
                  className="rounded-xl border border-emerald-900/12 bg-[#f5f8f5] px-3 py-1.5 text-xs font-semibold text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {LOCATIONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Language Switcher */}
              <div className="flex items-center rounded-full border border-emerald-900/12 bg-[#f5f8f5] p-0.5">
                <Globe className="h-3.5 w-3.5 text-emerald-800 ml-2 mr-1 hidden sm:block" />
                {(
                  [
                    { code: 'en', label: 'EN' },
                    { code: 'mr', label: 'मराठी' },
                    { code: 'hi', label: 'हिन्दी' },
                  ] as { code: Language; label: string }[]
                ).map((item) => (
                  <button
                    key={item.code}
                    onClick={() => setLanguage(item.code)}
                    className={clsx(
                      'rounded-full px-2.5 py-1 text-xs font-semibold transition-colors',
                      language === item.code
                        ? 'bg-emerald-900 text-white'
                        : 'text-slate-600 hover:bg-white hover:text-emerald-950'
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <Link
                href="/alerts"
                className="relative rounded-full border border-emerald-900/12 bg-[#f5f8f5] p-2 text-emerald-900 hover:bg-emerald-50 transition-colors"
                aria-label="Price Alerts"
              >
                <Bell className="h-4 w-4" />
                {triggeredAlertsCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                    {triggeredAlertsCount}
                  </span>
                )}
              </Link>

              <Link
                href="/chat"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800 transition-colors"
              >
                <Bot className="h-4 w-4" />
                <span className="hidden sm:inline">Mandi AI</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      <ToastStack toasts={toasts} dismissToast={dismissToast} />
    </div>
  );
}

function ToastStack({
  toasts,
  dismissToast,
}: {
  toasts: { id: string; title: string; description?: string; variant?: 'success' | 'info' | 'warning' }[];
  dismissToast: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-emerald-950/15 bg-white/95 backdrop-blur-md p-3.5 shadow-xl"
        >
          {toast.variant === 'warning' ? (
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          ) : toast.variant === 'info' ? (
            <Info className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold text-emerald-950">{toast.title}</div>
            {toast.description && <div className="text-xs text-slate-600 mt-0.5">{toast.description}</div>}
          </div>
          <button
            onClick={() => dismissToast(toast.id)}
            className="text-slate-400 hover:text-slate-600"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
