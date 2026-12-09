'use client';

import React, { useEffect, useState } from 'react';
import { CloudRain, Droplets, Info, Sparkles, Sun, Truck, Wind } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CROPS, LOCATIONS } from '@/lib/data';
import { useMandi } from '@/context/MandiContext';
import { AiBadge, Badge, Card, PageHeader, SourceBanner } from '@/components/ui';
import { WeatherData } from '@/types';

interface WeatherApiResp {
  weather: WeatherData;
  advisory: {
    harvestGuidance: string;
    transportGuidance: string;
    marketImpact: string;
    climateNote: string;
  };
}

export default function WeatherPage() {
  const { selectedCropId, setSelectedCropId, selectedLocationId, setSelectedLocationId } = useMandi();
  const [data, setData] = useState<WeatherApiResp | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/weather?locationId=${encodeURIComponent(selectedLocationId)}&cropId=${encodeURIComponent(selectedCropId)}`)
      .then((r) => r.json())
      .then((json) => {
        if (active) setData(json);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedLocationId, selectedCropId]);

  const w = data?.weather;
  const adv = data?.advisory;
  const crop = CROPS.find((c) => c.id === selectedCropId) ?? CROPS[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weather & Climate Intelligence"
        description="Short-term 7-day weather forecast, rainfall transit risks, harvest timing guidance, and AI Climate Advisor."
        badge={<AiBadge label="Agricultural Weather Advisor" />}
      />

      {w && (
        <SourceBanner
          isDemo={!w.is_live}
          source={w.source}
          timestamp={w.fetched_at}
          extraNote="7-day weather forecast is meteorological; long-term climate is not predicted."
        />
      )}

      {/* Selectors */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Farmer Location</label>
            <select
              value={selectedLocationId}
              onChange={(e) => setSelectedLocationId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold"
            >
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Crop for Risk Insights</label>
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
        </div>
      </Card>

      {loading && !w ? (
        <Card className="p-12 text-center text-sm text-slate-500 animate-pulse">Fetching weather conditions...</Card>
      ) : w ? (
        <>
          {/* Current Weather Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-5 bg-gradient-to-br from-emerald-950 to-emerald-800 text-white border-emerald-800">
              <div className="text-xs text-emerald-200 uppercase font-semibold">{w.location}</div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-4xl font-extrabold tabular-nums">{w.current.temp_c}°C</span>
                {w.current.icon_code === 'rain' || w.current.icon_code === 'storm' ? (
                  <CloudRain className="h-9 w-9 text-sky-300" />
                ) : (
                  <Sun className="h-9 w-9 text-amber-300" />
                )}
              </div>
              <div className="mt-2 text-sm font-medium text-emerald-100">{w.current.condition}</div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                <span>Humidity & Rain</span>
                <Droplets className="h-4 w-4 text-sky-600" />
              </div>
              <div className="mt-3 text-2xl font-extrabold text-emerald-950 tabular-nums">{w.current.humidity_pct}%</div>
              <div className="mt-1 text-xs text-slate-600">Current rainfall: {w.current.rain_mm} mm</div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                <span>Wind Speed</span>
                <Wind className="h-4 w-4 text-emerald-700" />
              </div>
              <div className="mt-3 text-2xl font-extrabold text-emerald-950 tabular-nums">{w.current.wind_kmh} km/h</div>
              <div className="mt-1 text-xs text-slate-600">Open-field spraying / curing check</div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                <span>Crop & Transit Risk</span>
                <Truck className="h-4 w-4 text-amber-600" />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={w.transport_risk === 'High' ? 'red' : w.transport_risk === 'Moderate' ? 'amber' : 'emerald'}>
                  Transit: {w.transport_risk}
                </Badge>
                <Badge variant={w.harvest_risk === 'High' ? 'red' : w.harvest_risk === 'Moderate' ? 'amber' : 'emerald'}>
                  Harvest: {w.harvest_risk}
                </Badge>
              </div>
              <div className="mt-2 text-xs text-slate-500">Evaluated for {crop.crop_name}</div>
            </Card>
          </div>

          {/* 7-Day Forecast Chart + Cards */}
          <Card className="p-5">
            <h2 className="text-base font-bold text-emerald-950 mb-1">7-Day Temperature & Rain Probability</h2>
            <p className="text-xs text-slate-500 mb-4">Short-term forecast for planning harvest cutting and mandi truck dispatch</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={w.forecast_7d}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => String(d).slice(5)} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} unit="°C" />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar yAxisId="right" dataKey="rain_probability" name="Rain Probability (%)" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                  <Line yAxisId="left" type="monotone" dataKey="temp_max" name="Max Temp (°C)" stroke="#d97706" strokeWidth={2.5} />
                  <Line yAxisId="left" type="monotone" dataKey="temp_min" name="Min Temp (°C)" stroke="#059669" strokeWidth={2} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {w.forecast_7d.map((day) => (
                <div key={day.date} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center text-xs">
                  <div className="font-bold text-emerald-950">{day.date.slice(5)}</div>
                  <div className="mt-1 text-[11px] text-slate-500 truncate">{day.condition}</div>
                  <div className="mt-1.5 font-extrabold text-emerald-900 tabular-nums">
                    {day.temp_max}° / {day.temp_min}°
                  </div>
                  <div className="mt-1 text-[11px] text-sky-700 font-semibold tabular-nums">
                    {day.rain_probability}% • {day.rain_mm}mm
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* AI Climate Advisor */}
          {adv && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-emerald-700" />
                <h2 className="text-lg font-bold text-emerald-950">AI Climate & Crop Handling Advisor ({crop.crop_name})</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-emerald-50/60 border border-emerald-900/10 p-4">
                  <div className="text-xs font-bold uppercase text-emerald-800">Harvest Timing Suggestion</div>
                  <p className="mt-2 text-xs sm:text-sm text-slate-700 leading-relaxed">{adv.harvestGuidance}</p>
                </div>
                <div className="rounded-2xl bg-sky-50/60 border border-sky-900/10 p-4">
                  <div className="text-xs font-bold uppercase text-sky-900">Transportation Risk Guidance</div>
                  <p className="mt-2 text-xs sm:text-sm text-slate-700 leading-relaxed">{adv.transportGuidance}</p>
                </div>
                <div className="rounded-2xl bg-amber-50/60 border border-amber-900/10 p-4">
                  <div className="text-xs font-bold uppercase text-amber-900">Market & Quality Impact</div>
                  <p className="mt-2 text-xs sm:text-sm text-slate-700 leading-relaxed">{adv.marketImpact}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <Info className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>{adv.climateNote}</span>
              </div>
            </Card>
          )}
        </>
      ) : null}
    </div>
  );
}
