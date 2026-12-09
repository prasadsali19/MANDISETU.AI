'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, RotateCcw, Save, ShieldCheck, XCircle } from 'lucide-react';
import { CROPS, LOCATIONS } from '@/lib/data';
import { useMandi } from '@/context/MandiContext';
import { Badge, Card, PageHeader } from '@/components/ui';
import { Language } from '@/types';

interface HealthStatus {
  integrations: {
    gemini: boolean;
    openweather: boolean;
    open_meteo_fallback: boolean;
    agmarknet: boolean;
    supabase: boolean;
  };
}

export default function SettingsPage() {
  const {
    farmer,
    updateFarmer,
    language,
    setLanguage,
    selectedLocationId,
    setSelectedLocationId,
    setSelectedCropId,
    resetDemoState,
    pushToast,
  } = useMandi();

  const [name, setName] = useState(farmer.name);
  const [locationId, setLocationId] = useState(() =>
    LOCATIONS.some((l) => l.id === farmer.location) ? farmer.location : selectedLocationId
  );
  const [farmSize, setFarmSize] = useState(farmer.farm_size_acres);
  const [primaryCrop, setPrimaryCrop] = useState(() =>
    CROPS.some((c) => c.id === farmer.primary_crop) ? farmer.primary_crop : CROPS[0].id
  );
  const [health, setHealth] = useState<HealthStatus | null>(null);

  // Keep form inputs synced whenever farmer profile hydrates or resets
  useEffect(() => {
    setName(farmer.name);
    setLocationId(LOCATIONS.some((l) => l.id === farmer.location) ? farmer.location : 'nashik');
    setFarmSize(farmer.farm_size_acres);
    setPrimaryCrop(CROPS.some((c) => c.id === farmer.primary_crop) ? farmer.primary_crop : 'onion');
  }, [farmer]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => null);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const validLoc = LOCATIONS.some((l) => l.id === locationId) ? locationId : LOCATIONS[0].id;
    const validCrop = CROPS.some((c) => c.id === primaryCrop) ? primaryCrop : CROPS[0].id;
    const locName = LOCATIONS.find((l) => l.id === validLoc)?.name ?? validLoc;

    updateFarmer({
      name: name.trim() || 'Farmer',
      location: validLoc,
      farm_size_acres: Math.max(0.5, farmSize),
      primary_crop: validCrop,
    });
    setSelectedLocationId(validLoc);
    setSelectedCropId(validCrop);
    pushToast({
      title: 'Profile Settings Saved',
      description: `Saved home location (${locName}) and primary crop preferences.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Farmer Settings & System Diagnostics"
        description="Manage your farmer profile, preferred regional language, and inspect live API vs. Demo Mode integration status."
        badge={<Badge variant="emerald"><ShieldCheck className="h-3 w-3" /> Secure Server Env Config</Badge>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-6">
          <h2 className="text-base font-bold text-emerald-950 mb-4">Farmer Profile & Preferences</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Farmer Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Farm Size (Acres)</label>
                <input
                  type="number"
                  step="0.5"
                  min={0.5}
                  value={farmSize}
                  onChange={(e) => setFarmSize(Number(e.target.value) || 1)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Home District / Location</label>
                <select
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold"
                >
                  {LOCATIONS.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Primary Crop</label>
                <select
                  value={primaryCrop}
                  onChange={(e) => setPrimaryCrop(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold"
                >
                  {CROPS.map((c) => (
                    <option key={c.id} value={c.id}>{c.crop_name}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Preferred Language</label>
                <div className="flex gap-2">
                  {(
                    [
                      { code: 'en', label: 'English' },
                      { code: 'mr', label: 'Marathi (मराठी)' },
                      { code: 'hi', label: 'Hindi (हिन्दी)' },
                    ] as { code: Language; label: string }[]
                  ).map((l) => (
                    <button
                      type="button"
                      key={l.code}
                      onClick={() => setLanguage(l.code)}
                      className={`flex-1 rounded-xl border py-2 text-xs font-semibold ${
                        language === l.code
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={resetDemoState}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <Save className="h-3.5 w-3.5" /> Save Settings
              </button>
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-emerald-700" />
            <h2 className="text-base font-bold text-emerald-950">API & Integration Status</h2>
          </div>
          <p className="text-xs text-slate-600">
            API keys are stored strictly in server-side environment variables and never exposed to browser code.
          </p>

          <div className="space-y-2.5 text-xs">
            {[
              {
                name: 'Google Gemini API (GEMINI_API_KEY)',
                active: health?.integrations.gemini,
                fallback: 'Grounded Demo AI Active',
              },
              {
                name: 'OpenWeatherMap (OPENWEATHER_API_KEY)',
                active: health?.integrations.openweather,
                fallback: 'Open-Meteo Live Weather Active',
              },
              {
                name: 'AGMARKNET / data.gov.in (DATA_GOV_API_KEY)',
                active: health?.integrations.agmarknet,
                fallback: 'AGMARKNET Reference Demo Mode',
              },
              {
                name: 'Supabase PostgreSQL',
                active: health?.integrations.supabase,
                fallback: 'Local Browser Persistence Active',
              },
            ].map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5"
              >
                <div>
                  <div className="font-semibold text-slate-800">{item.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {item.active ? 'Connected (Live)' : item.fallback}
                  </div>
                </div>
                {item.active ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-amber-500 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
