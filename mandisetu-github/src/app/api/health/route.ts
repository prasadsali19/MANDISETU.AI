import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    integrations: {
      gemini: Boolean(process.env.GEMINI_API_KEY),
      openweather: Boolean(process.env.OPENWEATHER_API_KEY),
      open_meteo_fallback: true,
      agmarknet: Boolean(process.env.DATA_GOV_API_KEY),
      supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    },
    timestamp: new Date().toISOString(),
  });
}
