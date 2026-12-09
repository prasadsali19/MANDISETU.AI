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
    const message = String(body.message ?? '').trim();
    const language = (body.language as Language) || 'en';
    const cropId = String(body.cropId ?? 'onion');
    const locationId = String(body.locationId ?? 'nashik');
    const quantity = Math.max(1, Number(body.quantity) || 40);

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Detect if user specifically asked about another crop in their prompt
    const lowerMsg = message.toLowerCase();
    const matchedCrop =
      CROPS.find(
        (c) =>
          lowerMsg.includes(c.id) ||
          lowerMsg.includes(c.crop_name.toLowerCase()) ||
          lowerMsg.includes(c.crop_name_mr) ||
          lowerMsg.includes(c.crop_name_hi)
      ) ?? CROPS.find((c) => c.id === cropId) ?? CROPS[0];

    const location = LOCATIONS.find((l) => l.id === locationId) ?? LOCATIONS[0];
    const prices = getDemoMarketPrices(matchedCrop.id);
    const ranked = rankMandisForFarmer({
      prices,
      locationId: location.id,
      quantityQuintals: quantity,
      grade: 'FAQ',
      transportMode: 'pickup_mini',
    });

    const topMandi = ranked[0];
    const runnerUp = ranked[1];
    const history = topMandi ? getHistoricalSeries(matchedCrop.id, topMandi.mandi.id) : [];
    const forecast = topMandi ? buildStatisticalForecast(matchedCrop.id, topMandi.mandi.id, history) : null;
    const weather = await getWeatherForLocation(location.id);

    const contextSummary = `RETRIEVED FARMER CONTEXT (Use ONLY these facts):
- Farmer Location: ${location.name}
- Crop: ${matchedCrop.crop_name} (${matchedCrop.crop_name_mr} / ${matchedCrop.crop_name_hi}), Qty: ${quantity} quintals
- Top Recommended Mandi: ${topMandi?.mandi.name ?? 'N/A'} (${topMandi?.distance_km ?? 0} km away)
  - Modal Price: ₹${topMandi?.price.modal_price ?? 0}/qtl (Range ₹${topMandi?.price.min_price ?? 0}–₹${topMandi?.price.max_price ?? 0})
  - Est. Transport Cost: ₹${topMandi?.transport_cost ?? 0}, Market Fee: ₹${topMandi?.market_fee ?? 0}, Loading: ₹${topMandi?.loading_cost ?? 0}
  - Est. Gross Revenue: ₹${topMandi?.gross_revenue ?? 0}
  - Est. Net Realization: ₹${topMandi?.net_realization ?? 0} (₹${topMandi?.net_per_quintal ?? 0}/qtl)
- 2nd Best Mandi: ${runnerUp?.mandi.name ?? 'N/A'} — Modal ₹${runnerUp?.price.modal_price ?? 0}/qtl, Net ₹${runnerUp?.net_realization ?? 0}, Distance ${runnerUp?.distance_km ?? 0} km
- 3rd Mandi: ${ranked[2]?.mandi.name ?? 'N/A'} — Modal ₹${ranked[2]?.price.modal_price ?? 0}/qtl, Net ₹${ranked[2]?.net_realization ?? 0}
- Statistical 7-Day Forecast at ${topMandi?.mandi.name ?? ''}: ${
      forecast?.sufficientData
        ? `${forecast.trend} (${forecast.pctChange7d >= 0 ? '+' : ''}${forecast.pctChange7d}% est., confidence ${forecast.confidence}, window: ${forecast.bestSellingWindow})`
        : 'Insufficient data for reliable prediction'
    }
- Weather at ${weather.location} (${weather.is_live ? 'Live' : 'Demo Snapshot'}): ${weather.current.temp_c}°C, ${weather.current.condition}, Humidity ${weather.current.humidity_pct}%, Wind ${weather.current.wind_kmh} km/h. Transport Risk: ${weather.transport_risk}, Harvest Risk: ${weather.harvest_risk}. Next 3 days rain max prob: ${Math.max(...weather.forecast_7d.slice(0, 3).map((d) => d.rain_probability), 0)}%.
- Market Price Data Source: Demo Mode (AGMARKNET Reference Snapshot)`;

    const geminiRes = await generateGroundedGeminiResponse({
      language,
      systemInstruction:
        'You are Mandi AI, the trusted multilingual agriculture market assistant of MANDISETU. Answer the farmer directly, warmly, and practically using markdown bullet points. Always show net profit after transport when recommending a mandi.',
      userPrompt: `${contextSummary}\n\nFARMER QUESTION: "${message}"`,
    });

    // Grounded fallback synthesis in the requested language
    let reply = geminiRes?.text ?? '';
    if (!reply && topMandi) {
      if (language === 'mr') {
        reply = `### 🌾 ${matchedCrop.crop_name_mr} विक्री सल्ला (${location.district})\n\nसध्याच्या **AGMARKNET संदर्भ दरांनुसार (Demo Mode)**, तुमच्या **${quantity} क्विंटल** मालासाठी:\n\n- **सर्वोत्तम मंडी:** **${topMandi.mandi.name}** (${topMandi.distance_km} किमी)\n  - आजचा सरासरी भाव: **₹${topMandi.price.modal_price}/क्विंटल**\n  - वाहतूक व मंडी खर्च वजा जाता अंदाजित **निव्वळ नफा: ₹${topMandi.net_realization.toLocaleString('en-IN')}** (₹${topMandi.net_per_quintal}/क्विंटल)\n- **पर्यायी मंडी:** ${runnerUp?.mandi.name} — निव्वळ नफा ₹${runnerUp?.net_realization.toLocaleString('en-IN')}\n- **७-दिवसांचा सांख्यिकीय अंदाज (हमी नाही):** ${
          forecast?.sufficientData
            ? `${forecast.trend} (${forecast.pctChange7d >= 0 ? '+' : ''}${forecast.pctChange7d}%), विश्वासार्हता: ${forecast.confidence}`
            : 'विश्वसनीय अंदाजासाठी अपुरा डेटा'
        }\n- **हवामान व वाहतूक जोखीम:** सध्या ${weather.current.temp_c}°C (${weather.current.condition}). वाहतूक जोखीम **${weather.transport_risk}** आहे.`;
      } else if (language === 'hi') {
        reply = `### 🌾 ${matchedCrop.crop_name_hi} बिक्री सलाह (${location.district})\n\nवर्तमान **AGMARKNET संदर्भ डेटा (Demo Mode)** के अनुसार आपकी **${quantity} क्विंटल** उपज के लिए:\n\n- **सर्वोत्तम मंडी:** **${topMandi.mandi.name}** (${topMandi.distance_km} किमी)\n  - आज का मॉडल भाव: **₹${topMandi.price.modal_price}/क्विंटल**\n  - परिवहन और मंडी शुल्क घटाकर अनुमानित **शुद्ध आय: ₹${topMandi.net_realization.toLocaleString('en-IN')}** (₹${topMandi.net_per_quintal}/क्विंटल)\n- **दूसरा विकल्प:** ${runnerUp?.mandi.name} — शुद्ध आय ₹${runnerUp?.net_realization.toLocaleString('en-IN')}\n- **7-दिन का सांख्यिकीय अनुमान (गारंटी नहीं):** ${
          forecast?.sufficientData
            ? `${forecast.trend} (${forecast.pctChange7d >= 0 ? '+' : ''}${forecast.pctChange7d}%), विश्वास: ${forecast.confidence}`
            : 'पर्याप्त डेटा उपलब्ध नहीं'
        }\n- **मौसम व परिवहन जोखिम:** तापमान ${weather.current.temp_c}°C (${weather.current.condition})। परिवहन जोखिम **${weather.transport_risk}** है।`;
      } else {
        reply = `### 🌾 ${matchedCrop.crop_name} Selling Guidance (${location.district})\n\nBased on retrieved **AGMARKNET reference prices (Demo Mode)** for **${quantity} quintals**:\n\n- **Top Recommended Mandi:** **${topMandi.mandi.name}** (${topMandi.distance_km} km from ${location.district})\n  - Modal Price: **₹${topMandi.price.modal_price}/qtl** (Range: ₹${topMandi.price.min_price}–₹${topMandi.price.max_price})\n  - Estimated Transport + Fee + Loading: **₹${topMandi.total_expenses.toLocaleString('en-IN')}**\n  - **Estimated Net Realization:** **₹${topMandi.net_realization.toLocaleString('en-IN')}** (₹${topMandi.net_per_quintal}/qtl)\n- **Runner-Up Option:** ${runnerUp?.mandi.name} at **₹${runnerUp?.net_realization.toLocaleString('en-IN')}** net (${runnerUp?.distance_km} km)\n- **7-Day Statistical Forecast (Estimate only):** ${
          forecast?.sufficientData
            ? `**${forecast.trend}** (${forecast.pctChange7d >= 0 ? '+' : ''}${forecast.pctChange7d}%), Confidence: ${forecast.confidence}. Window: ${forecast.bestSellingWindow}.`
            : 'Insufficient historical data for reliable prediction.'
        }\n- **Weather & Transit Check:** ${weather.current.temp_c}°C (${weather.current.condition}). Transport risk is **${weather.transport_risk}** and harvest risk is **${weather.harvest_risk}**.`;
      }
    }

    return NextResponse.json({
      reply,
      usedLiveGemini: geminiRes?.usedLiveGemini ?? false,
      sourceNote: geminiRes?.usedLiveGemini ? 'Gemini 2.0 Flash + Grounded Data' : 'Grounded Demo AI (No GEMINI_API_KEY configured)',
      cards: {
        cropName: matchedCrop.crop_name,
        bestMandi: topMandi
          ? {
              name: topMandi.mandi.name,
              distanceKm: topMandi.distance_km,
              modalPrice: topMandi.price.modal_price,
              netRealization: topMandi.net_realization,
              netPerQuintal: topMandi.net_per_quintal,
              expenses: topMandi.total_expenses,
            }
          : null,
        forecast: forecast?.sufficientData
          ? {
              trend: forecast.trend,
              pctChange7d: forecast.pctChange7d,
              confidence: forecast.confidence,
            }
          : null,
        weather: {
          tempC: weather.current.temp_c,
          condition: weather.current.condition,
          transportRisk: weather.transport_risk,
          isLive: weather.is_live,
        },
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to process Mandi AI request' }, { status: 500 });
  }
}
