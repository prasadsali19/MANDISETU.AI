import { NextRequest, NextResponse } from 'next/server';
import { CROPS, getHistoricalSeries, MANDIS } from '@/lib/data';
import { buildStatisticalForecast } from '@/lib/forecasting';
import { generateGroundedGeminiResponse } from '@/lib/gemini';
import { Language } from '@/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cropId = searchParams.get('cropId') ?? 'onion';
  const mandiId = searchParams.get('mandiId') ?? 'lasalgaon';
  const lang = (searchParams.get('lang') as Language) || 'en';

  const crop = CROPS.find((c) => c.id === cropId) ?? CROPS[0];
  const mandi = MANDIS.find((m) => m.id === mandiId) ?? MANDIS[0];
  const history = getHistoricalSeries(crop.id, mandi.id);
  const forecast = buildStatisticalForecast(crop.id, mandi.id, history);

  if (!forecast.sufficientData) {
    return NextResponse.json({
      crop,
      mandi,
      forecast,
      aiExplanation:
        lang === 'mr'
          ? `विश्वसनीय अंदाजासाठी पुरेसा डेटा उपलब्ध नाही (केवळ ${forecast.dataPointsCount} दिवसांची नोंद आहे; किमान ${forecast.minRequiredPoints} दिवसांचा डेटा आवश्यक आहे).`
          : lang === 'hi'
            ? `विश्वसनीय पूर्वानुमान के लिए पर्याप्त डेटा उपलब्ध नहीं है (केवल ${forecast.dataPointsCount} दिनों का रिकॉर्ड है; न्यूनतम ${forecast.minRequiredPoints} दिन आवश्यक हैं)।`
            : `Insufficient data for reliable prediction: only ${forecast.dataPointsCount} historical trading days available for ${crop.crop_name} at ${mandi.name} (minimum ${forecast.minRequiredPoints} required).`,
      usedLiveGemini: false,
    });
  }

  const latestModal = history[history.length - 1].modal_price;
  const est7 = forecast.points7d[forecast.points7d.length - 1]?.estimated ?? latestModal;

  const geminiRes = await generateGroundedGeminiResponse({
    language: lang,
    systemInstruction:
      'You are an agricultural market analyst explaining a statistical crop price forecast to an Indian farmer. Explain why the trend looks the way it does, what the confidence level means, and remind them it is an estimate.',
    userPrompt: `CONTEXT:
Crop: ${crop.crop_name}
Mandi: ${mandi.name} (${mandi.location})
Latest Modal Price: ₹${latestModal}/quintal
Historical Observations: ${forecast.dataPointsCount} days
Statistical Trend: ${forecast.trend}
7-Day Estimated Price: ₹${est7}/quintal (${forecast.pctChange7d >= 0 ? '+' : ''}${forecast.pctChange7d}%)
${forecast.pctChange15d !== null ? `15-Day Estimated Change: ${forecast.pctChange15d >= 0 ? '+' : ''}${forecast.pctChange15d}%` : ''}
Confidence Level: ${forecast.confidence} (${forecast.confidenceScore}/100)
Best Estimated Selling Window: ${forecast.bestSellingWindow}
Method: ${forecast.methodology}

Write a concise 3-4 sentence explanation for the farmer.`,
  });

  const fallbackText =
    lang === 'mr'
      ? `${mandi.name} येथे ${crop.crop_name_mr} चा सध्याचा दर ₹${latestModal}/क्विंटल आहे. मागील ${forecast.dataPointsCount} दिवसांच्या आकडेवारीनुसार पुढील ७ दिवसांत भाव ${forecast.pctChange7d >= 0 ? `+${forecast.pctChange7d}%` : `${forecast.pctChange7d}%`} (${forecast.trend}) राहण्याचा अंदाज आहे (अंदाजित दर ₹${est7}/क्विंटल, विश्वासार्हता: ${forecast.confidence}). हा केवळ सांख्यिकीय अंदाज आहे, हमी भाव नाही.`
      : lang === 'hi'
        ? `${mandi.name} में ${crop.crop_name_hi} का वर्तमान मॉडल भाव ₹${latestModal}/क्विंटल है। पिछले ${forecast.dataPointsCount} दिनों के आंकड़ों के आधार पर अगले 7 दिनों में ${forecast.pctChange7d >= 0 ? `+${forecast.pctChange7d}%` : `${forecast.pctChange7d}%`} (${forecast.trend}) का अनुमान है (अनुमानित ₹${est7}/क्विंटल, विश्वास स्तर: ${forecast.confidence})। यह केवल अनुमान है, गारंटीड मूल्य नहीं।`
        : `Based on ${forecast.dataPointsCount} trading days at ${mandi.name}, ${crop.crop_name} shows a ${forecast.trend.toLowerCase()} statistical trend (${forecast.pctChange7d >= 0 ? '+' : ''}${forecast.pctChange7d}% over 7 days toward ~₹${est7}/qtl from ₹${latestModal}/qtl today). Confidence is ${forecast.confidence} (${forecast.confidenceScore}/100) based on recent price volatility. Recommended window: ${forecast.bestSellingWindow}. Note: This is a statistical estimate, not a guaranteed price.`;

  return NextResponse.json({
    crop,
    mandi,
    forecast,
    aiExplanation: geminiRes?.text ?? fallbackText,
    usedLiveGemini: geminiRes?.usedLiveGemini ?? false,
  });
}
