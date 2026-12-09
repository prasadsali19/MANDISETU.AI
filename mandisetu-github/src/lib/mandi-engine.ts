import { LOCATIONS, MANDIS } from '@/lib/data';
import { MarketPrice, RankedMandi } from '@/types';

export type CropGrade = 'Grade A' | 'Grade B' | 'FAQ';
export type TransportMode = 'pickup_mini' | 'tractor_trolley' | 'heavy_truck';

export const GRADE_MULTIPLIER: Record<CropGrade, number> = {
  'Grade A': 1.07,
  FAQ: 1.0,
  'Grade B': 0.92,
};

// Base INR per km per trip + per quintal variable cost
export const TRANSPORT_RATES: Record<TransportMode, { label: string; baseTrip: number; perKm: number; perQuintalKm: number }> = {
  pickup_mini: { label: 'Mini Pickup (up to 25 Qtl)', baseTrip: 650, perKm: 18, perQuintalKm: 0.45 },
  tractor_trolley: { label: 'Tractor Trolley (up to 50 Qtl)', baseTrip: 500, perKm: 22, perQuintalKm: 0.35 },
  heavy_truck: { label: '10-Ton Truck (Bulk / Shared)', baseTrip: 1200, perKm: 28, perQuintalKm: 0.25 },
};

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  const straight = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  // Road distance factor ~1.22x straight-line distance in India
  return Math.max(8, Math.round(straight * 1.22));
}

export function estimateTransportCost(distanceKm: number, quantityQuintals: number, mode: TransportMode): number {
  const rate = TRANSPORT_RATES[mode];
  return Math.round(rate.baseTrip + distanceKm * rate.perKm + distanceKm * quantityQuintals * rate.perQuintalKm);
}

export function rankMandisForFarmer(params: {
  prices: MarketPrice[];
  locationId: string;
  quantityQuintals: number;
  grade: CropGrade;
  transportMode: TransportMode;
}): RankedMandi[] {
  const origin = LOCATIONS.find((l) => l.id === params.locationId) ?? LOCATIONS[0];
  const gradeMult = GRADE_MULTIPLIER[params.grade];

  const evaluated = params.prices
    .map((price) => {
      const mandi = MANDIS.find((m) => m.id === price.mandi_id);
      if (!mandi) return null;

      const distanceKm = haversineKm(origin.lat, origin.lng, mandi.lat, mandi.lng);
      const gradeAdjustedPrice = Math.round(price.modal_price * gradeMult);
      const grossRevenue = Math.round(gradeAdjustedPrice * params.quantityQuintals);
      const transportCost = estimateTransportCost(distanceKm, params.quantityQuintals, params.transportMode);
      const loadingCost = Math.round(params.quantityQuintals * 35); // Rs 35/quintal loading+unloading
      const marketFee = Math.round(grossRevenue * (mandi.market_fee_pct / 100));
      const totalExpenses = transportCost + loadingCost + marketFee;
      const netRealization = grossRevenue - totalExpenses;
      const netPerQuintal = Math.round(netRealization / Math.max(1, params.quantityQuintals));

      return {
        mandi,
        price,
        distance_km: distanceKm,
        grade_adjusted_price: gradeAdjustedPrice,
        transport_cost: transportCost,
        loading_cost: loadingCost,
        market_fee: marketFee,
        gross_revenue: grossRevenue,
        total_expenses: totalExpenses,
        net_realization: netRealization,
        net_per_quintal: netPerQuintal,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  if (evaluated.length === 0) return [];

  const maxNet = Math.max(...evaluated.map((e) => e.net_realization));
  const minNet = Math.min(...evaluated.map((e) => e.net_realization));
  const netSpan = Math.max(1, maxNet - minNet);

  const scored: RankedMandi[] = evaluated.map((e) => {
    const netScore = ((e.net_realization - minNet) / netSpan) * 65; // 65% weight on net realization
    const distanceScore = Math.max(0, 20 - (e.distance_km / 450) * 20); // 20% weight on proximity
    const buyerScore = (e.mandi.buyer_activity_score / 100) * 15; // 15% weight on buyer liquidity
    const aiScore = Math.round(netScore + distanceScore + buyerScore);

    const priceDiffPct = e.price.prev_modal_price
      ? (((e.price.modal_price - e.price.prev_modal_price) / e.price.prev_modal_price) * 100).toFixed(1)
      : '0.0';

    const explanation = `Selected for ₹${e.net_realization.toLocaleString('en-IN')} est. net profit (₹${e.net_per_quintal}/qtl after ₹${e.transport_cost.toLocaleString('en-IN')} transport over ${e.distance_km} km & ${e.mandi.market_fee_pct}% mandi fee). Buyer activity score ${e.mandi.buyer_activity_score}/100 with ${Number(priceDiffPct) >= 0 ? '+' : ''}${priceDiffPct}% day-over-day price move.`;

    return {
      ...e,
      ai_score: aiScore,
      rank: 0,
      explanation,
    };
  });

  scored.sort((a, b) => b.net_realization - a.net_realization || b.ai_score - a.ai_score);
  return scored.map((item, idx) => ({ ...item, rank: idx + 1 }));
}
