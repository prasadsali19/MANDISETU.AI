export type Language = 'en' | 'mr' | 'hi';

export interface FarmerProfile {
  id: string;
  name: string;
  location: string;
  preferred_language: Language;
  farm_size_acres: number;
  primary_crop: string;
}

export interface CropInfo {
  id: string;
  crop_name: string;
  crop_name_mr: string;
  crop_name_hi: string;
  crop_category: 'Vegetable' | 'Grain' | 'Oilseed' | 'Pulse' | 'Cash Crop' | 'Fruit' | 'Spice';
  unit: string;
  shelf_life_days: number;
  moisture_sensitive: boolean;
  default_quantity_quintals: number;
}

export interface LocationInfo {
  id: string;
  name: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
}

export interface MandiInfo {
  id: string;
  name: string;
  location: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
  buyer_activity_score: number; // 1-100
  market_fee_pct: number; // APMC commission/cess %
  facilities: string[];
}

export interface MarketPrice {
  id: string;
  crop_id: string;
  mandi_id: string;
  mandi_name: string;
  location: string;
  min_price: number;
  max_price: number;
  modal_price: number;
  unit: string;
  date: string;
  source: string;
  is_demo: boolean;
  arrival_tonnes: number;
  prev_modal_price: number;
}

export interface HistoricalPricePoint {
  date: string;
  min_price: number;
  max_price: number;
  modal_price: number;
}

export interface ForecastPoint {
  date: string;
  actual?: number;
  estimated?: number;
  lowerBound?: number;
  upperBound?: number;
  movingAvg?: number;
  isForecast: boolean;
}

export interface ForecastResult {
  cropId: string;
  mandiId: string;
  sufficientData: boolean;
  dataPointsCount: number;
  minRequiredPoints: number;
  trend: 'Increasing' | 'Decreasing' | 'Stable' | 'Insufficient Data';
  confidence: 'High' | 'Moderate' | 'Low' | 'N/A';
  confidenceScore: number;
  pctChange7d: number;
  pctChange15d: number | null;
  bestSellingWindow: string;
  methodology: string;
  points7d: ForecastPoint[];
  points15d: ForecastPoint[];
  lastUpdated: string;
}

export interface BuyerListing {
  id: string;
  buyer_name: string;
  organization: string;
  buyer_type: 'Exporter' | 'Food Processor' | 'Retail Chain' | 'FPO Aggregator' | 'Wholesaler';
  location: string;
  crop_required: string;
  crop_id: string;
  quantity_required: number;
  offered_price: number;
  verification_status: 'demo_listing' | 'pending_kyc' | 'verified';
  is_demo: boolean;
  payment_terms: string;
  min_grade: 'Grade A' | 'Grade B' | 'FAQ';
}

export interface GroupMember {
  id: string;
  farmer_name: string;
  village: string;
  quantity_quintals: number;
  joined_at: string;
}

export interface GroupBuyerOffer {
  id: string;
  buyer_name: string;
  offered_price: number;
  min_quantity_required: number;
  pickup_included: boolean;
  valid_until: string;
  is_demo: boolean;
}

export interface FarmerGroup {
  id: string;
  group_name: string;
  crop_id: string;
  crop_name: string;
  location: string;
  total_quantity: number;
  target_quantity: number;
  status: 'forming' | 'open_for_bids' | 'offer_accepted' | 'dispatched' | 'completed';
  members: GroupMember[];
  buyer_offers: GroupBuyerOffer[];
  selected_offer_id?: string;
  created_at: string;
}

export interface OrderRecord {
  id: string;
  buyer_id: string;
  buyer_name: string;
  farmer_id: string;
  crop_id: string;
  crop_name: string;
  mandi_or_location: string;
  quantity: number;
  price_per_quintal: number;
  gross_revenue: number;
  estimated_expenses: number;
  net_realization: number;
  status: 'pending_inquiry' | 'confirmed' | 'in_transit' | 'completed' | 'cancelled';
  order_type: 'direct_buyer' | 'collective_group' | 'mandi_slot';
  notes: string;
  created_at: string;
}

export interface PriceAlert {
  id: string;
  farmer_id: string;
  crop_id: string;
  crop_name: string;
  mandi_id: string;
  mandi_name: string;
  target_price: number;
  condition: 'above' | 'below';
  is_active: boolean;
  created_at: string;
}

export interface WeatherDay {
  date: string;
  temp_max: number;
  temp_min: number;
  rain_mm: number;
  rain_probability: number;
  wind_kmh: number;
  humidity_pct: number;
  condition: string;
  icon_code: 'sun' | 'cloud' | 'rain' | 'storm' | 'partly_cloudy';
}

export interface WeatherData {
  location: string;
  lat: number;
  lng: number;
  source: string;
  is_live: boolean;
  fetched_at: string;
  current: {
    temp_c: number;
    humidity_pct: number;
    wind_kmh: number;
    rain_mm: number;
    condition: string;
    icon_code: 'sun' | 'cloud' | 'rain' | 'storm' | 'partly_cloudy';
  };
  forecast_7d: WeatherDay[];
  transport_risk: 'Low' | 'Moderate' | 'High';
  harvest_risk: 'Low' | 'Moderate' | 'High';
}

export interface RankedMandi {
  mandi: MandiInfo;
  price: MarketPrice;
  distance_km: number;
  grade_adjusted_price: number;
  transport_cost: number;
  loading_cost: number;
  market_fee: number;
  gross_revenue: number;
  total_expenses: number;
  net_realization: number;
  net_per_quintal: number;
  ai_score: number;
  rank: number;
  explanation: string;
}
