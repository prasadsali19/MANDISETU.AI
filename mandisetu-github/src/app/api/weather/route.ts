import { NextRequest, NextResponse } from 'next/server';
import { CROPS } from '@/lib/data';
import { getWeatherForLocation } from '@/lib/weather';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const locationId = searchParams.get('locationId') ?? 'nashik';
  const cropId = searchParams.get('cropId') ?? 'onion';
  const crop = CROPS.find((c) => c.id === cropId) ?? CROPS[0];

  const weather = await getWeatherForLocation(locationId);

  // Grounded crop-specific advisory derived strictly from actual forecast numbers + crop physiology
  const next3Rain = weather.forecast_7d.slice(0, 3).reduce((sum, d) => sum + d.rain_mm, 0);
  const maxRainProb = Math.max(...weather.forecast_7d.slice(0, 3).map((d) => d.rain_probability), 0);

  const harvestGuidance =
    weather.harvest_risk === 'High'
      ? `Rain probability reaches ${maxRainProb}% in the next 72 hours (${next3Rain.toFixed(1)} mm total). Avoid leaving harvested ${crop.crop_name} uncured in open fields; use covered tarpaulin or postpone cutting by 48–72 hours if moisture-sensitive.`
      : weather.harvest_risk === 'Moderate'
        ? `Light showers possible (${maxRainProb}% peak probability). Harvest in early morning dry windows and shift produce to ventilated shade before afternoon.`
        : `Dry conditions expected over the next 72 hours (${next3Rain.toFixed(1)} mm forecast rain). Favorable window for harvesting, curing, and grading ${crop.crop_name}.`;

  const transportGuidance =
    weather.transport_risk === 'High'
      ? `High transit risk due to rain/wind. Use waterproof tarpaulin-lined trucks and avoid open tractor trolleys for trips > 40 km.`
      : weather.transport_risk === 'Moderate'
        ? `Moderate transit risk. Keep breathable waterproof covers ready for ${crop.crop_name} bags during transit.`
        : `Low road/weather transit risk. Ideal conditions for moving produce to higher-net-profit mandis even 100–200 km away.`;

  const marketImpact =
    crop.moisture_sensitive && next3Rain > 5
      ? `Rain across growing belts can temporarily slow mandi arrivals, which sometimes tightens spot supply, while wet lots face quality discounts (5–10%). Prioritize dry, well-cured lots.`
      : `Stable short-term weather supports normal mandi arrivals without distress-selling pressure.`;

  return NextResponse.json({
    weather,
    crop,
    advisory: {
      harvestGuidance,
      transportGuidance,
      marketImpact,
      climateNote:
        'Short-term 7-day weather forecast is sourced from meteorological data. Long-term seasonal climate patterns are not predicted here.',
    },
  });
}
