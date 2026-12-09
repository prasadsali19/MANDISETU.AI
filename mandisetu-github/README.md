# MANDISETU — AI Agriculture & Market Intelligence Platform

> Built for **PromptWars × HackAegis**  
> *"Smarter Markets. Better Profits. Empowered Farmers."*

MANDISETU is an interactive full-stack agricultural market intelligence platform built with **Next.js (App Router), TypeScript, Tailwind CSS, Recharts, Lucide Icons, Google Gemini API, Open-Meteo / OpenWeather, AGMARKNET API support, and Supabase SQL schema**.

---

## Core Capabilities & 13 Pages

1. **Landing Page (`/`)** — Hero value proposition, live net-realization comparison preview, workflow overview, and module entry points.
2. **Farmer Dashboard (`/dashboard`)** — 6 KPI cards (Current Crop Price, Best Mandi, Expected Net Earnings, 7-Day Market Trend, Weather Risk, AI Market Insights) + Recharts price & mandi comparisons.
3. **Find Best Mandi (`/find-mandi`)** — Ranks regional APMCs by transport-adjusted **Estimated Net Realization**, includes a 12-column comparison table, search/filter/sort, Recharts comparison, and an interactive regional corridor map.
4. **AI Market Advisor (`/advisor`)** — Executive sell-now vs. hold strategic brief grounded in retrieved mandi spread, statistical trend, and weather risk.
5. **Market Price Forecast (`/forecast`)** — Moving-average & OLS linear-trend 7-day / 15-day statistical forecasts with confidence bands, plus strict insufficient-data guardrails (e.g., *Turmeric (Limited Data)* refuses to fabricate predictions).
6. **Weather Intelligence (`/weather`)** — Live 7-day meteorological forecast (OpenWeatherMap or Open-Meteo), harvest & transit risk scoring, and crop-specific AI Climate Advisor.
7. **Net Realization Calculator (`/calculator`)** — Transparent profit formula (`Gross Revenue − (Transport + Loading + Packaging + Market Fees + Storage + Other)`) with expense breakdown chart.
8. **Buyer Marketplace (`/marketplace`)** — Searchable buyer directory with explicit **Demo Sample Listing** attribution and interactive sell-inquiry submission.
9. **Collective Selling (`/collective`)** — Create or join village farmer groups, pool quintals, compare bulk buyer offers, and accept collective contracts.
10. **My Orders (`/orders`)** — End-to-end tracking for direct buyer inquiries, collective pools, and planned mandi slots.
11. **Price Alerts (`/alerts`)** — Target price watchers evaluated against market rates, plus market & weather risk notifications.
12. **Mandi AI Chatbot (`/chat`)** — Multilingual assistant (**English, मराठी, हिन्दी**) grounded strictly in retrieved market & weather data with embedded rich data cards.
13. **Settings (`/settings`)** — Farmer profile preferences, language defaults, and server-side integration diagnostics.

---

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables (Optional for Demo Mode)
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Supported server-side environment variables:
- `GEMINI_API_KEY` — Enables live Google Gemini 2.0 Flash responses for `/api/chat`, `/api/forecast`, and `/api/advisor`. Without it, MANDISETU runs a grounded Demo AI mode using exact retrieved data.
- `OPENWEATHER_API_KEY` — Optional OpenWeatherMap key. Without it, `/api/weather` uses the live **Open-Meteo** API (or an offline demo snapshot if network is unavailable).
- `DATA_GOV_API_KEY` — Optional `data.gov.in` AGMARKNET key for live mandi arrivals/prices. Without it, `/api/market-prices` uses a clearly labeled AGMARKNET Reference Demo Snapshot.
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — Optional Supabase PostgreSQL persistence (schema provided in `supabase/schema.sql`).

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 4. Production Build
```bash
npm run build
npm start
```
