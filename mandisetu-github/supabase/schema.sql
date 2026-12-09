-- MANDISETU Database Schema (PostgreSQL / Supabase)
-- Designed for farmer market intelligence, buyer marketplace, collective selling, and alerts

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS farmers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'mr', 'hi')),
  farm_size_acres NUMERIC(8,2) DEFAULT 4.5,
  primary_crop TEXT DEFAULT 'Onion',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS crops (
  id TEXT PRIMARY KEY,
  crop_name TEXT NOT NULL,
  crop_category TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT 'Quintal',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS market_prices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  crop_id TEXT NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
  mandi_name TEXT NOT NULL,
  location TEXT NOT NULL,
  min_price NUMERIC(10,2) NOT NULL,
  max_price NUMERIC(10,2) NOT NULL,
  modal_price NUMERIC(10,2) NOT NULL,
  unit TEXT NOT NULL DEFAULT 'INR/Quintal',
  date DATE NOT NULL,
  source TEXT NOT NULL DEFAULT 'AGMARKNET Reference',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_market_prices_crop_date ON market_prices(crop_id, date DESC);

CREATE TABLE IF NOT EXISTS buyers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  buyer_name TEXT NOT NULL,
  location TEXT NOT NULL,
  crop_required TEXT NOT NULL,
  quantity_required NUMERIC(10,2) NOT NULL,
  offered_price NUMERIC(10,2) NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'demo_listing' CHECK (verification_status IN ('demo_listing', 'pending_kyc', 'verified')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS farmer_groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_name TEXT NOT NULL,
  crop_name TEXT NOT NULL,
  location TEXT NOT NULL,
  total_quantity NUMERIC(10,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'forming' CHECK (status IN ('forming', 'open_for_bids', 'offer_accepted', 'dispatched', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  buyer_id UUID REFERENCES buyers(id) ON DELETE SET NULL,
  farmer_id UUID REFERENCES farmers(id) ON DELETE CASCADE,
  crop_id TEXT REFERENCES crops(id) ON DELETE SET NULL,
  quantity NUMERIC(10,2) NOT NULL,
  price_per_quintal NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_inquiry' CHECK (status IN ('pending_inquiry', 'confirmed', 'in_transit', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS price_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farmer_id UUID REFERENCES farmers(id) ON DELETE CASCADE,
  crop_id TEXT NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
  mandi_id TEXT NOT NULL,
  target_price NUMERIC(10,2) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
