import { NextRequest, NextResponse } from 'next/server';
import { CROPS, getDemoMarketPrices, getHistoricalSeries, LOCATIONS } from '@/lib/data';
import { buildStatisticalForecast } from '@/lib/forecasting';
import { generateGroundedGeminiResponse } from '@/lib/gemini';
import { rankMandisForFarmer } from '@/lib/mandi-engine';
import { getWeatherForLocation } from '@/lib/weather';
import { Language } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cropId = String(body.cropId ?? 'onion');
    const locationId = String(body.locationId ?? 'nashik');
    const quantity = Math.max(1, Number(body.quantity) || 40);
    const language = (body.language as Language) || 'en';

    const crop = CROPS.find((c) => c.id === cropId) ?? CROPS[0];
    const location = LOCATIONS.find((l) => l.id === locationId) ?? LOCATIONS[0];
    const prices = getDemoMarketPrices(crop.id);
    const ranked = rankMandisForFarmer({
      prices,
      locationId: location.id,
      quantityQuintals: quantity,
      grade: 'FAQ',
      transportMode: 'pickup_mini',
    });
    const best = ranked[0];
    const worst = ranked[ranked.length - 1];
    const history = best ? getHistoricalSeries(crop.id, best.mandi.id) : [];
    const forecast = best ? buildStatisticalForecast(crop.id, best.mandi.id, history) : null;
    const weather = await getWeatherForLocation(location.id);

    const spreadGain = best && worst ? best.net_realization - worst.net_realization : 0;

    const geminiRes = await generateGroundedGeminiResponse({
      language,
      systemInstruction:
        'You are MANDISETU AI Market Advisor. Produce a structured strategic selling brief with 3 clear sections: 1) Sell Now vs Hold Strategy, 2) Mandi & Logistics Optimization, 3) Weather & Quality Risk Mitigation.',
      userPrompt: `CONTEXT:
Crop: ${crop.crop_name} (shelf life ~${crop.shelf_life_days} days, moisture-sensitive: ${crop.moisture_sensitive})
Location: ${location.name}, Qty: ${quantity} qtl
Best Mandi: ${best?.mandi.name} (Net: ₹${best?.net_realization}, Modal: ₹${best?.price.modal_price}/qtl, Distance: ${best?.distance_km} km)
Lowest Ranked Mandi: ${worst?.mandi.name} (Net: ₹${worst?.net_realization}) — Net Advantage: ₹${spreadGain}
Forecast: ${forecast?.sufficientData ? `${forecast.trend}, 7d ${forecast.pctChange7d}%, window: ${forecast.bestSellingWindow}` : 'Insufficient data'}
Weather: ${weather.current.temp_c}°C, ${weather.current.condition}, Transport Risk: ${weather.transport_risk}, Harvest Risk: ${weather.harvest_risk}`,
    });

    const fallbackBrief = `1. **Sell vs. Hold Strategy**: ${
      forecast?.sufficientData
        ? `7-day statistical trend for ${crop.crop_name} is **${forecast.trend}** (${forecast.pctChange7d >= 0 ? '+' : ''}${forecast.pctChange7d}%). Recommended window: ${forecast.bestSellingWindow}.`
        : `Historical data is limited; avoid speculative holding and benchmark spot mandi arrivals daily.`
    }
2. **Mandi & Logistics Optimization**: Choosing **${best?.mandi.name}** over ${worst?.mandi.name} yields an estimated **₹${spreadGain.toLocaleString('en-IN')}** higher net realization after ₹${best?.transport_cost.toLocaleString('en-IN')} transport cost (${best?.distance_km} km).
3. **Weather & Quality Mitigation**: Current transit risk is **${weather.transport_risk}** and harvest risk is **${weather.harvest_risk}** (${weather.current.temp_c}°C, ${weather.current.condition}). ${
      crop.shelf_life_days <= 14
        ? `${crop.crop_name} has a short ~${crop.shelf_life_days}-day shelf life; prioritize rapid dispatch or cold-chain buyers.`
        : `Grade sorting before dispatch can capture the ~7% Grade A premium.`
    }`;

    return NextResponse.json({
      brief: geminiRes?.text ?? fallbackBrief,
      usedLiveGemini: geminiRes?.usedLiveGemini ?? false,
      metrics: {
        bestMandi: best,
        spreadGain,
        forecast,
        weather,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to generate advisor brief' }, { status: 500 });
  }
}
