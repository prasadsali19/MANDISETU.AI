import { LOCATIONS } from '@/lib/data';
import { WeatherData, WeatherDay } from '@/types';

function mapWmoCode(code: number): { condition: string; icon: WeatherDay['icon_code'] } {
  if (code === 0) return { condition: 'Clear Sky', icon: 'sun' };
  if (code <= 3) return { condition: 'Partly Cloudy', icon: 'partly_cloudy' };
  if (code <= 48) return { condition: 'Overcast / Mist', icon: 'cloud' };
  if (code <= 67 || (code >= 80 && code <= 82)) return { condition: 'Rain Showers', icon: 'rain' };
  if (code >= 95) return { condition: 'Thunderstorm', icon: 'storm' };
  return { condition: 'Cloudy', icon: 'cloud' };
}

function assessRisks(forecast: WeatherDay[]): {
  transport_risk: 'Low' | 'Moderate' | 'High';
  harvest_risk: 'Low' | 'Moderate' | 'High';
} {
  const next3 = forecast.slice(0, 3);
  const maxRainMm = Math.max(...next3.map((d) => d.rain_mm), 0);
  const maxRainProb = Math.max(...next3.map((d) => d.rain_probability), 0);
  const maxWind = Math.max(...next3.map((d) => d.wind_kmh), 0);

  let transport_risk: 'Low' | 'Moderate' | 'High' = 'Low';
  if (maxRainMm >= 15 || maxRainProb >= 70 || maxWind >= 40) transport_risk = 'High';
  else if (maxRainMm >= 4 || maxRainProb >= 40) transport_risk = 'Moderate';

  let harvest_risk: 'Low' | 'Moderate' | 'High' = 'Low';
  if (maxRainMm >= 10 || maxRainProb >= 65) harvest_risk = 'High';
  else if (maxRainMm >= 2 || maxRainProb >= 35) harvest_risk = 'Moderate';

  return { transport_risk, harvest_risk };
}

export async function getWeatherForLocation(locationId: string): Promise<WeatherData> {
  const loc = LOCATIONS.find((l) => l.id === locationId) ?? LOCATIONS[0];

  // 1. Try OpenWeatherMap if API key is configured
  const owmKey = process.env.OPENWEATHER_API_KEY;
  if (owmKey) {
    try {
      const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${loc.lat}&lon=${loc.lng}&units=metric&appid=${encodeURIComponent(owmKey)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(4500), cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        const list = Array.isArray(json.list) ? json.list : [];
        if (list.length > 0) {
          const dayMap = new Map<string, typeof list>();
          for (const item of list) {
            const d = String(item.dt_txt).slice(0, 10);
            if (!dayMap.has(d)) dayMap.set(d, []);
            dayMap.get(d)!.push(item);
          }

          const forecast_7d: WeatherDay[] = Array.from(dayMap.entries())
            .slice(0, 7)
            .map(([date, items]) => {
              const temps = items.map((x: { main: { temp: number } }) => x.main.temp);
              const rainMm = items.reduce((s: number, x: { rain?: { '3h'?: number } }) => s + (x.rain?.['3h'] ?? 0), 0);
              const pop = Math.round(Math.max(...items.map((x: { pop?: number }) => (x.pop ?? 0) * 100)));
              const wind = Math.round(Math.max(...items.map((x: { wind?: { speed?: number } }) => (x.wind?.speed ?? 0) * 3.6)));
              const hum = Math.round(
                items.reduce((s: number, x: { main: { humidity: number } }) => s + x.main.humidity, 0) / items.length
              );
              const cond = items[0]?.weather?.[0]?.main ?? 'Clear';
              const icon_code: WeatherDay['icon_code'] =
                rainMm > 10 ? 'storm' : rainMm > 0.5 ? 'rain' : cond === 'Clouds' ? 'cloud' : 'sun';
              return {
                date,
                temp_max: Math.round(Math.max(...temps)),
                temp_min: Math.round(Math.min(...temps)),
                rain_mm: Number(rainMm.toFixed(1)),
                rain_probability: pop,
                wind_kmh: wind,
                humidity_pct: hum,
                condition: cond,
                icon_code,
              };
            });

          const first = list[0];
          const risks = assessRisks(forecast_7d);
          return {
            location: loc.name,
            lat: loc.lat,
            lng: loc.lng,
            source: 'OpenWeatherMap Live Forecast API',
            is_live: true,
            fetched_at: new Date().toISOString(),
            current: {
              temp_c: Math.round(first.main.temp),
              humidity_pct: Math.round(first.main.humidity),
              wind_kmh: Math.round((first.wind?.speed ?? 0) * 3.6),
              rain_mm: Number((first.rain?.['3h'] ?? 0).toFixed(1)),
              condition: first.weather?.[0]?.description ?? 'Clear',
              icon_code: forecast_7d[0]?.icon_code ?? 'sun',
            },
            forecast_7d,
            ...risks,
          };
        }
      }
    } catch {
      // Fall through to Open-Meteo
    }
  }

  // 2. Try Open-Meteo live free weather API (no key required)
  try {
    const omUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lng}` +
      `&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,weather_code` +
      `&timezone=Asia%2FKolkata`;
    const res = await fetch(omUrl, { signal: AbortSignal.timeout(4500), cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const daily = data.daily;
      const cur = data.current;
      if (daily?.time && cur) {
        const forecast_7d: WeatherDay[] = daily.time.slice(0, 7).map((date: string, i: number) => {
          const mapped = mapWmoCode(daily.weather_code?.[i] ?? 1);
          return {
            date,
            temp_max: Math.round(daily.temperature_2m_max[i]),
            temp_min: Math.round(daily.temperature_2m_min[i]),
            rain_mm: Number((daily.precipitation_sum[i] ?? 0).toFixed(1)),
            rain_probability: Math.round(daily.precipitation_probability_max?.[i] ?? 0),
            wind_kmh: Math.round(daily.wind_speed_10m_max?.[i] ?? 12),
            humidity_pct: Math.round(cur.relative_humidity_2m ?? 52),
            condition: mapped.condition,
            icon_code: mapped.icon,
          };
        });
        const curMapped = mapWmoCode(cur.weather_code ?? 1);
        const risks = assessRisks(forecast_7d);
        return {
          location: loc.name,
          lat: loc.lat,
          lng: loc.lng,
          source: 'Open-Meteo Live Meteorological API',
          is_live: true,
          fetched_at: new Date().toISOString(),
          current: {
            temp_c: Math.round(cur.temperature_2m),
            humidity_pct: Math.round(cur.relative_humidity_2m),
            wind_kmh: Math.round(cur.wind_speed_10m),
            rain_mm: Number((cur.precipitation ?? 0).toFixed(1)),
            condition: curMapped.condition,
            icon_code: curMapped.icon,
          },
          forecast_7d,
          ...risks,
        };
      }
    }
  } catch {
    // Fall through to clearly labeled demo snapshot
  }

  // 3. Clearly labeled Demo Fallback (when offline / API unreachable)
  const baseTemp = loc.id === 'nagpur' ? 30 : loc.id === 'pune' ? 27 : 28;
  const demoDays: WeatherDay[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date('2026-12-09T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + i);
    const rainProb = i === 3 ? 55 : i === 4 ? 40 : 12;
    const rainMm = i === 3 ? 6.4 : i === 4 ? 2.1 : 0;
    return {
      date: d.toISOString().slice(0, 10),
      temp_max: baseTemp + (i % 3),
      temp_min: baseTemp - 11 + (i % 2),
      rain_mm: rainMm,
      rain_probability: rainProb,
      wind_kmh: 11 + i * 2,
      humidity_pct: 48 + (i === 3 ? 22 : i * 2),
      condition: rainMm > 3 ? 'Light Rain Expected' : i % 2 === 0 ? 'Clear & Sunny' : 'Partly Cloudy',
      icon_code: rainMm > 3 ? 'rain' : i % 2 === 0 ? 'sun' : 'partly_cloudy',
    };
  });

  const risks = assessRisks(demoDays);
  return {
    location: loc.name,
    lat: loc.lat,
    lng: loc.lng,
    source: 'Demo Mode — Offline Weather Snapshot (Connect internet or OPENWEATHER_API_KEY for live feed)',
    is_live: false,
    fetched_at: '2026-12-09T09:30:00+05:30',
    current: {
      temp_c: baseTemp,
      humidity_pct: 48,
      wind_kmh: 12,
      rain_mm: 0,
      condition: 'Clear & Sunny',
      icon_code: 'sun',
    },
    forecast_7d: demoDays,
    ...risks,
  };
}
