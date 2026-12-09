import { NextRequest, NextResponse } from 'next/server';
import { CROPS, getDemoMarketPrices, MANDIS, REFERENCE_DATA_TIMESTAMP } from '@/lib/data';
import { MarketPrice } from '@/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cropId = searchParams.get('cropId') ?? 'onion';
  const crop = CROPS.find((c) => c.id === cropId) ?? CROPS[0];

  const dataGovKey = process.env.DATA_GOV_API_KEY;

  if (dataGovKey) {
    try {
      const commodityParam = encodeURIComponent(crop.crop_name.split(' ')[0]);
      const url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${encodeURIComponent(
        dataGovKey
      )}&format=json&limit=25&filters[commodity]=${commodityParam}`;

      const res = await fetch(url, { signal: AbortSignal.timeout(5000), cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        const records = Array.isArray(json.records) ? json.records : [];
        if (records.length > 0) {
          const livePrices: MarketPrice[] = records.slice(0, 8).map((r: Record<string, string>, idx: number) => {
            const modal = Number(r.modal_price) || 2400;
            const matchedMandi = MANDIS[idx % MANDIS.length];
            return {
              id: `agm-${crop.id}-${idx}`,
              crop_id: crop.id,
              mandi_id: matchedMandi.id,
              mandi_name: r.market ? `${r.market} APMC` : matchedMandi.name,
              location: `${r.district ?? ''}, ${r.state ?? ''}`.replace(/^,\s*/, ''),
              min_price: Number(r.min_price) || Math.round(modal * 0.85),
              max_price: Number(r.max_price) || Math.round(modal * 1.12),
              modal_price: modal,
              prev_modal_price: Math.round(modal * 0.98),
              unit: 'INR/Quintal',
              date: r.arrival_date ?? new Date().toISOString().slice(0, 10),
              source: 'AGMARKNET / data.gov.in Live API',
              is_demo: false,
              arrival_tonnes: 450,
            };
          });
          return NextResponse.json({
            crop,
            prices: livePrices,
            is_demo: false,
            source: 'AGMARKNET / data.gov.in Live API',
            updated_at: new Date().toISOString(),
          });
        }
      }
    } catch {
      // Fall through cleanly to Demo Mode
    }
  }

  const demoPrices = getDemoMarketPrices(crop.id);
  return NextResponse.json({
    crop,
    prices: demoPrices,
    is_demo: true,
    source: 'Demo Mode — AGMARKNET Reference Snapshot',
    updated_at: REFERENCE_DATA_TIMESTAMP,
  });
}
