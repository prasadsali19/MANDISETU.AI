import {
  BuyerListing,
  CropInfo,
  FarmerGroup,
  HistoricalPricePoint,
  LocationInfo,
  MandiInfo,
  MarketPrice,
  OrderRecord,
  PriceAlert,
} from '@/types';

export const REFERENCE_DATA_TIMESTAMP = '2026-12-09T09:30:00+05:30';

export const CROPS: CropInfo[] = [
  {
    id: 'onion',
    crop_name: 'Onion',
    crop_name_mr: 'कांदा',
    crop_name_hi: 'प्याज',
    crop_category: 'Vegetable',
    unit: 'Quintal',
    shelf_life_days: 25,
    moisture_sensitive: true,
    default_quantity_quintals: 40,
  },
  {
    id: 'tomato',
    crop_name: 'Tomato',
    crop_name_mr: 'टोमॅटो',
    crop_name_hi: 'टमाटर',
    crop_category: 'Vegetable',
    unit: 'Quintal',
    shelf_life_days: 5,
    moisture_sensitive: true,
    default_quantity_quintals: 25,
  },
  {
    id: 'wheat',
    crop_name: 'Wheat',
    crop_name_mr: 'गहू',
    crop_name_hi: 'गेहूं',
    crop_category: 'Grain',
    unit: 'Quintal',
    shelf_life_days: 180,
    moisture_sensitive: true,
    default_quantity_quintals: 50,
  },
  {
    id: 'soybean',
    crop_name: 'Soybean',
    crop_name_mr: 'सोयाबीन',
    crop_name_hi: 'सोयाबीन',
    crop_category: 'Oilseed',
    unit: 'Quintal',
    shelf_life_days: 150,
    moisture_sensitive: true,
    default_quantity_quintals: 35,
  },
  {
    id: 'cotton',
    crop_name: 'Cotton',
    crop_name_mr: 'कापूस',
    crop_name_hi: 'कपास',
    crop_category: 'Cash Crop',
    unit: 'Quintal',
    shelf_life_days: 120,
    moisture_sensitive: true,
    default_quantity_quintals: 30,
  },
  {
    id: 'tur',
    crop_name: 'Tur (Pigeon Pea)',
    crop_name_mr: 'तूर डाळ',
    crop_name_hi: 'अरहर (तूर)',
    crop_category: 'Pulse',
    unit: 'Quintal',
    shelf_life_days: 200,
    moisture_sensitive: false,
    default_quantity_quintals: 20,
  },
  {
    id: 'pomegranate',
    crop_name: 'Pomegranate',
    crop_name_mr: 'डाळिंब',
    crop_name_hi: 'अनार',
    crop_category: 'Fruit',
    unit: 'Quintal',
    shelf_life_days: 12,
    moisture_sensitive: true,
    default_quantity_quintals: 15,
  },
  {
    id: 'turmeric',
    crop_name: 'Turmeric (Limited Data)',
    crop_name_mr: 'हळद (मर्यादित डेटा)',
    crop_name_hi: 'हल्दी (सीमित डेटा)',
    crop_category: 'Spice',
    unit: 'Quintal',
    shelf_life_days: 240,
    moisture_sensitive: false,
    default_quantity_quintals: 15,
  },
];

export const LOCATIONS: LocationInfo[] = [
  { id: 'nashik', name: 'Nashik, Maharashtra', district: 'Nashik', state: 'Maharashtra', lat: 19.9975, lng: 73.7898 },
  { id: 'pune', name: 'Pune, Maharashtra', district: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  { id: 'ahmednagar', name: 'Ahilyanagar (Ahmednagar), MH', district: 'Ahilyanagar', state: 'Maharashtra', lat: 19.0948, lng: 74.748 },
  { id: 'solapur', name: 'Solapur, Maharashtra', district: 'Solapur', state: 'Maharashtra', lat: 17.6599, lng: 75.9064 },
  { id: 'kolhapur', name: 'Kolhapur, Maharashtra', district: 'Kolhapur', state: 'Maharashtra', lat: 16.705, lng: 74.2433 },
  { id: 'nagpur', name: 'Nagpur, Maharashtra', district: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lng: 79.0882 },
  { id: 'latur', name: 'Latur, Maharashtra', district: 'Latur', state: 'Maharashtra', lat: 18.4088, lng: 76.5604 },
  { id: 'indore', name: 'Indore, Madhya Pradesh', district: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577 },
];

export const MANDIS: MandiInfo[] = [
  {
    id: 'lasalgaon',
    name: 'Lasalgaon APMC',
    location: 'Lasalgaon, Nashik',
    district: 'Nashik',
    state: 'Maharashtra',
    lat: 20.1419,
    lng: 74.2368,
    buyer_activity_score: 96,
    market_fee_pct: 1.5,
    facilities: ['E-Auction', 'Cold Storage', 'Electronic Weighbridge', 'Grading Line'],
  },
  {
    id: 'pimpalgaon',
    name: 'Pimpalgaon Baswant APMC',
    location: 'Pimpalgaon, Nashik',
    district: 'Nashik',
    state: 'Maharashtra',
    lat: 20.1683,
    lng: 73.9896,
    buyer_activity_score: 91,
    market_fee_pct: 1.5,
    facilities: ['E-Auction', 'Export Shed', 'Moisture Testing'],
  },
  {
    id: 'pune_gultekdi',
    name: 'Pune Market Yard (Gultekdi)',
    location: 'Gultekdi, Pune',
    district: 'Pune',
    state: 'Maharashtra',
    lat: 18.4912,
    lng: 73.8732,
    buyer_activity_score: 94,
    market_fee_pct: 2.0,
    facilities: ['e-NAM Enabled', 'Cold Chain', 'Direct Retail Buyers', '24x7 Unloading'],
  },
  {
    id: 'vashi_mumbai',
    name: 'Vashi APMC (Navi Mumbai)',
    location: 'Vashi, Navi Mumbai',
    district: 'Thane',
    state: 'Maharashtra',
    lat: 19.076,
    lng: 73.012,
    buyer_activity_score: 98,
    market_fee_pct: 2.25,
    facilities: ['Export Terminal', 'Cold Storage', 'Bulk Container Yard', 'e-NAM Enabled'],
  },
  {
    id: 'solapur_apmc',
    name: 'Solapur Siddheshwar APMC',
    location: 'Solapur, Maharashtra',
    district: 'Solapur',
    state: 'Maharashtra',
    lat: 17.674,
    lng: 75.915,
    buyer_activity_score: 85,
    market_fee_pct: 1.5,
    facilities: ['e-NAM Enabled', 'Sorting Shed', 'Weighbridge'],
  },
  {
    id: 'latur_apmc',
    name: 'Latur Krishi Upaj Mandi',
    location: 'Latur, Maharashtra',
    district: 'Latur',
    state: 'Maharashtra',
    lat: 18.404,
    lng: 76.578,
    buyer_activity_score: 89,
    market_fee_pct: 1.5,
    facilities: ['Dal Mill Cluster', 'e-NAM Enabled', 'Assaying Lab'],
  },
  {
    id: 'nagpur_kalamna',
    name: 'Kalamna APMC Nagpur',
    location: 'Kalamna, Nagpur',
    district: 'Nagpur',
    state: 'Maharashtra',
    lat: 21.175,
    lng: 79.138,
    buyer_activity_score: 87,
    market_fee_pct: 1.75,
    facilities: ['Grain Silos', 'e-NAM Enabled', 'Cotton Ginning Link'],
  },
  {
    id: 'indore_devi',
    name: 'Devi Ahilyabai Holkar Mandi',
    location: 'Indore, Madhya Pradesh',
    district: 'Indore',
    state: 'Madhya Pradesh',
    lat: 22.705,
    lng: 75.862,
    buyer_activity_score: 92,
    market_fee_pct: 1.7,
    facilities: ['e-NAM Enabled', 'Soybean Processing Hub', 'Electronic Weighbridge'],
  },
];

// Realistic modal prices (INR per Quintal) across crops and mandis
const BASE_PRICES: Record<string, Record<string, { min: number; max: number; modal: number; prev: number; arrival: number }>> = {
  onion: {
    lasalgaon: { min: 1950, max: 2780, modal: 2480, prev: 2390, arrival: 1420 },
    pimpalgaon: { min: 1900, max: 2720, modal: 2430, prev: 2370, arrival: 1180 },
    pune_gultekdi: { min: 2100, max: 2950, modal: 2620, prev: 2540, arrival: 890 },
    vashi_mumbai: { min: 2250, max: 3150, modal: 2840, prev: 2760, arrival: 1050 },
    solapur_apmc: { min: 1750, max: 2550, modal: 2240, prev: 2210, arrival: 760 },
    latur_apmc: { min: 1780, max: 2480, modal: 2190, prev: 2180, arrival: 420 },
    nagpur_kalamna: { min: 1900, max: 2680, modal: 2350, prev: 2300, arrival: 540 },
    indore_devi: { min: 1850, max: 2600, modal: 2290, prev: 2250, arrival: 910 },
  },
  tomato: {
    lasalgaon: { min: 1400, max: 2100, modal: 1820, prev: 1750, arrival: 310 },
    pimpalgaon: { min: 1650, max: 2450, modal: 2140, prev: 1990, arrival: 620 },
    pune_gultekdi: { min: 1850, max: 2750, modal: 2380, prev: 2210, arrival: 740 },
    vashi_mumbai: { min: 2050, max: 2950, modal: 2590, prev: 2440, arrival: 690 },
    solapur_apmc: { min: 1350, max: 1980, modal: 1720, prev: 1680, arrival: 280 },
    latur_apmc: { min: 1300, max: 1900, modal: 1650, prev: 1620, arrival: 210 },
    nagpur_kalamna: { min: 1500, max: 2250, modal: 1940, prev: 1860, arrival: 410 },
    indore_devi: { min: 1450, max: 2150, modal: 1860, prev: 1800, arrival: 450 },
  },
  wheat: {
    lasalgaon: { min: 2420, max: 2850, modal: 2660, prev: 2640, arrival: 480 },
    pimpalgaon: { min: 2400, max: 2820, modal: 2620, prev: 2610, arrival: 320 },
    pune_gultekdi: { min: 2550, max: 3050, modal: 2820, prev: 2790, arrival: 510 },
    vashi_mumbai: { min: 2650, max: 3200, modal: 2940, prev: 2910, arrival: 640 },
    solapur_apmc: { min: 2450, max: 2890, modal: 2690, prev: 2680, arrival: 430 },
    latur_apmc: { min: 2480, max: 2920, modal: 2720, prev: 2690, arrival: 570 },
    nagpur_kalamna: { min: 2520, max: 2980, modal: 2780, prev: 2740, arrival: 820 },
    indore_devi: { min: 2580, max: 3120, modal: 2890, prev: 2830, arrival: 1340 },
  },
  soybean: {
    lasalgaon: { min: 4150, max: 4680, modal: 4480, prev: 4450, arrival: 390 },
    pimpalgaon: { min: 4100, max: 4620, modal: 4420, prev: 4400, arrival: 260 },
    pune_gultekdi: { min: 4220, max: 4750, modal: 4540, prev: 4510, arrival: 210 },
    vashi_mumbai: { min: 4300, max: 4820, modal: 4610, prev: 4590, arrival: 180 },
    solapur_apmc: { min: 4200, max: 4740, modal: 4520, prev: 4470, arrival: 590 },
    latur_apmc: { min: 4380, max: 4920, modal: 4710, prev: 4630, arrival: 1480 },
    nagpur_kalamna: { min: 4280, max: 4840, modal: 4620, prev: 4580, arrival: 1120 },
    indore_devi: { min: 4350, max: 4950, modal: 4740, prev: 4660, arrival: 1950 },
  },
  cotton: {
    lasalgaon: { min: 6650, max: 7350, modal: 7050, prev: 7080, arrival: 240 },
    pimpalgaon: { min: 6600, max: 7280, modal: 6990, prev: 7020, arrival: 190 },
    pune_gultekdi: { min: 6700, max: 7380, modal: 7100, prev: 7110, arrival: 120 },
    vashi_mumbai: { min: 6800, max: 7450, modal: 7180, prev: 7190, arrival: 95 },
    solapur_apmc: { min: 6750, max: 7420, modal: 7140, prev: 7170, arrival: 410 },
    latur_apmc: { min: 6820, max: 7520, modal: 7240, prev: 7290, arrival: 680 },
    nagpur_kalamna: { min: 6950, max: 7680, modal: 7390, prev: 7440, arrival: 1290 },
    indore_devi: { min: 6850, max: 7560, modal: 7280, prev: 7320, arrival: 960 },
  },
  tur: {
    lasalgaon: { min: 8600, max: 9450, modal: 9120, prev: 9050, arrival: 140 },
    pimpalgaon: { min: 8550, max: 9380, modal: 9060, prev: 9000, arrival: 110 },
    pune_gultekdi: { min: 8800, max: 9700, modal: 9320, prev: 9240, arrival: 190 },
    vashi_mumbai: { min: 8950, max: 9880, modal: 9480, prev: 9400, arrival: 230 },
    solapur_apmc: { min: 8900, max: 9850, modal: 9440, prev: 9320, arrival: 620 },
    latur_apmc: { min: 9100, max: 10150, modal: 9720, prev: 9560, arrival: 1180 },
    nagpur_kalamna: { min: 8950, max: 9920, modal: 9540, prev: 9410, arrival: 890 },
    indore_devi: { min: 8850, max: 9780, modal: 9380, prev: 9290, arrival: 510 },
  },
  pomegranate: {
    lasalgaon: { min: 5200, max: 8900, modal: 7200, prev: 7050, arrival: 190 },
    pimpalgaon: { min: 5400, max: 9200, modal: 7450, prev: 7300, arrival: 240 },
    pune_gultekdi: { min: 5800, max: 9800, modal: 7950, prev: 7750, arrival: 380 },
    vashi_mumbai: { min: 6200, max: 10600, modal: 8450, prev: 8200, arrival: 460 },
    solapur_apmc: { min: 5500, max: 9500, modal: 7680, prev: 7480, arrival: 520 },
    latur_apmc: { min: 5100, max: 8600, modal: 6950, prev: 6900, arrival: 130 },
    nagpur_kalamna: { min: 5300, max: 8900, modal: 7180, prev: 7100, arrival: 160 },
    indore_devi: { min: 5400, max: 9100, modal: 7350, prev: 7250, arrival: 175 },
  },
  turmeric: {
    lasalgaon: { min: 12100, max: 13600, modal: 12900, prev: 12850, arrival: 45 },
    pune_gultekdi: { min: 12400, max: 13900, modal: 13200, prev: 13150, arrival: 60 },
    solapur_apmc: { min: 12200, max: 13750, modal: 13050, prev: 13000, arrival: 85 },
  },
};

export function getDemoMarketPrices(cropId?: string): MarketPrice[] {
  const results: MarketPrice[] = [];
  const cropIds = cropId ? [cropId] : Object.keys(BASE_PRICES);
  const dateStr = '2026-12-09';

  for (const cid of cropIds) {
    const mandiMap = BASE_PRICES[cid];
    if (!mandiMap) continue;
    for (const [mid, p] of Object.entries(mandiMap)) {
      const mandi = MANDIS.find((m) => m.id === mid);
      if (!mandi) continue;
      results.push({
        id: `${cid}-${mid}-${dateStr}`,
        crop_id: cid,
        mandi_id: mid,
        mandi_name: mandi.name,
        location: mandi.location,
        min_price: p.min,
        max_price: p.max,
        modal_price: p.modal,
        prev_modal_price: p.prev,
        unit: 'INR/Quintal',
        date: dateStr,
        source: 'Demo Mode — AGMARKNET Reference Snapshot',
        is_demo: true,
        arrival_tonnes: p.arrival,
      });
    }
  }
  return results;
}

// Deterministic historical generator anchored to real modal price so charts + math are reproducible
export function getHistoricalSeries(cropId: string, mandiId: string): HistoricalPricePoint[] {
  const base = BASE_PRICES[cropId]?.[mandiId];
  if (!base) return [];

  // Turmeric intentionally has only 5 data points to demonstrate insufficient-data forecast safeguard
  const totalDays = cropId === 'turmeric' ? 5 : 28;
  const endDate = new Date('2026-12-09T00:00:00Z');
  const points: HistoricalPricePoint[] = [];

  // Trend slope per crop
  const slopeMap: Record<string, number> = {
    onion: 13.5, // increasing
    tomato: 16.0, // increasing
    wheat: 4.5, // mild increase / stable
    soybean: 10.5, // increasing
    cotton: -9.5, // mild decreasing
    tur: 18.0, // increasing
    pomegranate: 14.0,
    turmeric: 8.0,
  };
  const dailySlope = slopeMap[cropId] ?? 5;
  const seed = cropId.charCodeAt(0) + mandiId.charCodeAt(0);

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(endDate);
    d.setUTCDate(endDate.getUTCDate() - i);
    const dateStr = d.toISOString().slice(0, 10);

    // Deterministic gentle oscillation + trend leading cleanly to today's base.modal
    const wave = Math.sin((i + seed) * 0.65) * (base.modal * 0.022) + Math.cos((i + seed) * 0.3) * (base.modal * 0.012);
    const modal = i === 0 ? base.modal : Math.round(base.modal - i * dailySlope + wave);
    const spread = Math.round((base.max - base.min) * 0.48);

    points.push({
      date: dateStr,
      min_price: Math.max(400, modal - spread),
      max_price: modal + spread,
      modal_price: Math.max(500, modal),
    });
  }

  return points;
}

export const INITIAL_BUYERS: BuyerListing[] = [
  {
    id: 'buyer-1',
    buyer_name: 'Sahyadri Agro Exports (Demo)',
    organization: 'Sahyadri Export Cluster',
    buyer_type: 'Exporter',
    location: 'Nashik, Maharashtra',
    crop_required: 'Onion',
    crop_id: 'onion',
    quantity_required: 250,
    offered_price: 2680,
    verification_status: 'demo_listing',
    is_demo: true,
    payment_terms: 'RTGS within 24 hrs of weighbridge slip',
    min_grade: 'Grade A',
  },
  {
    id: 'buyer-2',
    buyer_name: 'Deccan Fresh Mart Pvt Ltd (Demo)',
    organization: 'Deccan Retail Procurement',
    buyer_type: 'Retail Chain',
    location: 'Pune, Maharashtra',
    crop_required: 'Tomato',
    crop_id: 'tomato',
    quantity_required: 120,
    offered_price: 2450,
    verification_status: 'demo_listing',
    is_demo: true,
    payment_terms: 'UPI / NEFT same-day settlement',
    min_grade: 'Grade A',
  },
  {
    id: 'buyer-3',
    buyer_name: 'Marathwada Soya Crushers (Demo)',
    organization: 'Oilseed Processing Unit',
    buyer_type: 'Food Processor',
    location: 'Latur, Maharashtra',
    crop_required: 'Soybean',
    crop_id: 'soybean',
    quantity_required: 400,
    offered_price: 4820,
    verification_status: 'demo_listing',
    is_demo: true,
    payment_terms: 'Bank transfer in 48 hrs post moisture check',
    min_grade: 'FAQ',
  },
  {
    id: 'buyer-4',
    buyer_name: 'Kaveri Pulse Mills (Demo)',
    organization: 'Latur Dal Mill Association',
    buyer_type: 'Food Processor',
    location: 'Latur, Maharashtra',
    crop_required: 'Tur (Pigeon Pea)',
    crop_id: 'tur',
    quantity_required: 180,
    offered_price: 9850,
    verification_status: 'demo_listing',
    is_demo: true,
    payment_terms: '50% advance at loading, 50% on delivery',
    min_grade: 'Grade A',
  },
  {
    id: 'buyer-5',
    buyer_name: 'Vidarbha Cotspin Traders (Demo)',
    organization: 'Textile Procurement Desk',
    buyer_type: 'Wholesaler',
    location: 'Nagpur, Maharashtra',
    crop_required: 'Cotton',
    crop_id: 'cotton',
    quantity_required: 300,
    offered_price: 7460,
    verification_status: 'demo_listing',
    is_demo: true,
    payment_terms: 'NEFT within 24 hrs',
    min_grade: 'Grade B',
  },
  {
    id: 'buyer-6',
    buyer_name: 'Malwa Grain Depot (Demo)',
    organization: 'MP Flour & Grain Corp',
    buyer_type: 'Food Processor',
    location: 'Indore, Madhya Pradesh',
    crop_required: 'Wheat',
    crop_id: 'wheat',
    quantity_required: 500,
    offered_price: 2960,
    verification_status: 'demo_listing',
    is_demo: true,
    payment_terms: 'Immediate bank settlement on lab QC',
    min_grade: 'Grade A',
  },
  {
    id: 'buyer-7',
    buyer_name: 'Solapur Fresh Exports (Demo)',
    organization: 'Horticulture Export House',
    buyer_type: 'Exporter',
    location: 'Solapur, Maharashtra',
    crop_required: 'Pomegranate',
    crop_id: 'pomegranate',
    quantity_required: 80,
    offered_price: 8600,
    verification_status: 'demo_listing',
    is_demo: true,
    payment_terms: 'Farm-gate pickup + 24 hr RTGS',
    min_grade: 'Grade A',
  },
];

export const INITIAL_FARMER_GROUPS: FarmerGroup[] = [
  {
    id: 'grp-1',
    group_name: 'Niphad Kanda Utpadak Sangh',
    crop_id: 'onion',
    crop_name: 'Onion',
    location: 'Nashik, Maharashtra',
    total_quantity: 185,
    target_quantity: 250,
    status: 'open_for_bids',
    created_at: '2026-12-06T10:00:00+05:30',
    members: [
      { id: 'm1', farmer_name: 'Ramesh Patil', village: 'Niphad', quantity_quintals: 55, joined_at: '2026-12-06' },
      { id: 'm2', farmer_name: 'Sunita Shinde', village: 'Ozar', quantity_quintals: 70, joined_at: '2026-12-07' },
      { id: 'm3', farmer_name: 'Vikas Jadhav', village: 'Pimpalgaon', quantity_quintals: 60, joined_at: '2026-12-08' },
    ],
    buyer_offers: [
      {
        id: 'off-1',
        buyer_name: 'Sahyadri Agro Exports (Demo)',
        offered_price: 2740,
        min_quantity_required: 150,
        pickup_included: true,
        valid_until: '2026-12-12',
        is_demo: true,
      },
      {
        id: 'off-2',
        buyer_name: 'Navi Mumbai Bulk Traders (Demo)',
        offered_price: 2810,
        min_quantity_required: 220,
        pickup_included: false,
        valid_until: '2026-12-11',
        is_demo: true,
      },
    ],
  },
  {
    id: 'grp-2',
    group_name: 'Baramati Tomato Growers Collective',
    crop_id: 'tomato',
    crop_name: 'Tomato',
    location: 'Pune, Maharashtra',
    total_quantity: 110,
    target_quantity: 120,
    status: 'open_for_bids',
    created_at: '2026-12-07T08:30:00+05:30',
    members: [
      { id: 'm4', farmer_name: 'Amol Pawar', village: 'Baramati', quantity_quintals: 45, joined_at: '2026-12-07' },
      { id: 'm5', farmer_name: 'Kavita More', village: 'Indapur', quantity_quintals: 65, joined_at: '2026-12-08' },
    ],
    buyer_offers: [
      {
        id: 'off-3',
        buyer_name: 'Deccan Fresh Mart Pvt Ltd (Demo)',
        offered_price: 2520,
        min_quantity_required: 100,
        pickup_included: true,
        valid_until: '2026-12-10',
        is_demo: true,
      },
    ],
  },
  {
    id: 'grp-3',
    group_name: 'Latur Soybean FPO Pool',
    crop_id: 'soybean',
    crop_name: 'Soybean',
    location: 'Latur, Maharashtra',
    total_quantity: 320,
    target_quantity: 400,
    status: 'forming',
    created_at: '2026-12-08T11:15:00+05:30',
    members: [
      { id: 'm6', farmer_name: 'Ganesh Deshmukh', village: 'Ausa', quantity_quintals: 140, joined_at: '2026-12-08' },
      { id: 'm7', farmer_name: 'Meena Kulkarni', village: 'Udgir', quantity_quintals: 180, joined_at: '2026-12-08' },
    ],
    buyer_offers: [
      {
        id: 'off-4',
        buyer_name: 'Marathwada Soya Crushers (Demo)',
        offered_price: 4860,
        min_quantity_required: 300,
        pickup_included: true,
        valid_until: '2026-12-14',
        is_demo: true,
      },
    ],
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ORD-2026-1041',
    buyer_id: 'buyer-1',
    buyer_name: 'Sahyadri Agro Exports (Demo)',
    farmer_id: 'farmer-demo',
    crop_id: 'onion',
    crop_name: 'Onion',
    mandi_or_location: 'Lasalgaon / Farm-Gate Pickup',
    quantity: 35,
    price_per_quintal: 2680,
    gross_revenue: 93800,
    estimated_expenses: 4200,
    net_realization: 89600,
    status: 'confirmed',
    order_type: 'direct_buyer',
    notes: 'Grade A red onion lot; moisture below 12%',
    created_at: '2026-12-07T14:20:00+05:30',
  },
  {
    id: 'ORD-2026-1038',
    buyer_id: 'buyer-3',
    buyer_name: 'Marathwada Soya Crushers (Demo)',
    farmer_id: 'farmer-demo',
    crop_id: 'soybean',
    crop_name: 'Soybean',
    mandi_or_location: 'Latur Krishi Upaj Mandi',
    quantity: 25,
    price_per_quintal: 4710,
    gross_revenue: 117750,
    estimated_expenses: 6850,
    net_realization: 110900,
    status: 'completed',
    order_type: 'mandi_slot',
    notes: 'Settled via e-NAM weighbridge slip #4491',
    created_at: '2026-12-03T11:05:00+05:30',
  },
];

export const INITIAL_ALERTS: PriceAlert[] = [
  {
    id: 'alt-1',
    farmer_id: 'farmer-demo',
    crop_id: 'onion',
    crop_name: 'Onion',
    mandi_id: 'lasalgaon',
    mandi_name: 'Lasalgaon APMC',
    target_price: 2450,
    condition: 'above',
    is_active: true,
    created_at: '2026-12-06T09:00:00+05:30',
  },
  {
    id: 'alt-2',
    farmer_id: 'farmer-demo',
    crop_id: 'tomato',
    crop_name: 'Tomato',
    mandi_id: 'pune_gultekdi',
    mandi_name: 'Pune Market Yard (Gultekdi)',
    target_price: 2500,
    condition: 'above',
    is_active: true,
    created_at: '2026-12-07T16:30:00+05:30',
  },
  {
    id: 'alt-3',
    farmer_id: 'farmer-demo',
    crop_id: 'cotton',
    crop_name: 'Cotton',
    mandi_id: 'nagpur_kalamna',
    mandi_name: 'Kalamna APMC Nagpur',
    target_price: 7500,
    condition: 'above',
    is_active: true,
    created_at: '2026-12-08T08:15:00+05:30',
  },
];
