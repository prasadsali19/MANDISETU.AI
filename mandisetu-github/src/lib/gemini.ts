import { Language } from '@/types';

interface GeminiCallParams {
  systemInstruction: string;
  userPrompt: string;
  language: Language;
  temperature?: number;
}

export interface GeminiResult {
  text: string;
  usedLiveGemini: boolean;
  model: string;
}

const LANG_LABEL: Record<Language, string> = {
  en: 'English',
  mr: 'Marathi (मराठी)',
  hi: 'Hindi (हिन्दी)',
};

export async function generateGroundedGeminiResponse(params: GeminiCallParams): Promise<GeminiResult | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const model = 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const strictSystem = `${params.systemInstruction}

STRICT GROUNDING & ACCURACY RULES:
1. Respond clearly in ${LANG_LABEL[params.language]} using simple, practical language an Indian farmer can easily understand.
2. ONLY quote prices, mandi names, distances, forecast percentages, and weather metrics explicitly provided in the CONTEXT below.
3. NEVER invent market prices, weather data, MSP rates, or government schemes not present in the context.
4. Clearly label forecasts as estimates, not guaranteed prices, and distinguish demo vs live sources when mentioned.`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: strictSystem }] },
        contents: [{ role: 'user', parts: [{ text: params.userPrompt }] }],
        generationConfig: {
          temperature: params.temperature ?? 0.3,
          maxOutputTokens: 900,
        },
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    return {
      text: String(text).trim(),
      usedLiveGemini: true,
      model,
    };
  } catch {
    return null;
  }
}
