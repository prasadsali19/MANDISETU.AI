'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  CROPS,
  getDemoMarketPrices,
  INITIAL_ALERTS,
  INITIAL_BUYERS,
  INITIAL_FARMER_GROUPS,
  INITIAL_ORDERS,
  LOCATIONS,
  REFERENCE_DATA_TIMESTAMP,
} from '@/lib/data';
import { TRANSLATIONS } from '@/lib/translations';
import {
  BuyerListing,
  FarmerGroup,
  FarmerProfile,
  Language,
  MarketPrice,
  OrderRecord,
  PriceAlert,
  WeatherData,
} from '@/types';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'warning';
}

interface MandiContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (typeof TRANSLATIONS)['en'];
  farmer: FarmerProfile;
  updateFarmer: (patch: Partial<FarmerProfile>) => void;
  selectedCropId: string;
  setSelectedCropId: (id: string) => void;
  selectedLocationId: string;
  setSelectedLocationId: (id: string) => void;
  quantityQuintals: number;
  setQuantityQuintals: (qty: number) => void;
  prices: MarketPrice[];
  pricesSource: string;
  pricesIsDemo: boolean;
  pricesLoading: boolean;
  pricesUpdatedAt: string;
  refreshPrices: () => Promise<void>;
  weather: WeatherData | null;
  weatherLoading: boolean;
  buyers: BuyerListing[];
  groups: FarmerGroup[];
  orders: OrderRecord[];
  alerts: PriceAlert[];
  triggeredAlertsCount: number;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  addOrder: (order: Omit<OrderRecord, 'id' | 'created_at'>) => OrderRecord;
  updateOrderStatus: (orderId: string, status: OrderRecord['status']) => void;
  addAlert: (alert: Omit<PriceAlert, 'id' | 'created_at' | 'farmer_id'>) => void;
  toggleAlert: (alertId: string) => void;
  deleteAlert: (alertId: string) => void;
  createGroup: (input: { group_name: string; crop_id: string; location: string; target_quantity: number; initial_qty: number }) => void;
  joinGroup: (groupId: string, farmerName: string, village: string, qty: number) => void;
  acceptGroupOffer: (groupId: string, offerId: string) => void;
  resetDemoState: () => void;
}

const MandiContext = createContext<MandiContextValue | null>(null);

const STORAGE_KEY = 'mandisetu_state_v1';

const DEFAULT_FARMER: FarmerProfile = {
  id: 'farmer-demo',
  name: 'Rajesh Kulkarni',
  location: 'nashik',
  preferred_language: 'en',
  farm_size_acres: 6.5,
  primary_crop: 'onion',
};

export function MandiProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [farmer, setFarmer] = useState<FarmerProfile>(DEFAULT_FARMER);
  const [selectedCropId, setSelectedCropId] = useState<string>('onion');
  const [selectedLocationId, setSelectedLocationIdState] = useState<string>('nashik');
  const [quantityQuintals, setQuantityQuintals] = useState<number>(40);

  const [prices, setPrices] = useState<MarketPrice[]>(() => getDemoMarketPrices('onion'));
  const [pricesSource, setPricesSource] = useState<string>('Demo Mode — AGMARKNET Reference Snapshot');
  const [pricesIsDemo, setPricesIsDemo] = useState<boolean>(true);
  const [pricesLoading, setPricesLoading] = useState<boolean>(false);
  const [pricesUpdatedAt, setPricesUpdatedAt] = useState<string>(REFERENCE_DATA_TIMESTAMP);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);

  const [buyers] = useState<BuyerListing[]>(INITIAL_BUYERS);
  const [groups, setGroups] = useState<FarmerGroup[]>(INITIAL_FARMER_GROUPS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [alerts, setAlerts] = useState<PriceAlert[]>(INITIAL_ALERTS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const hasHydratedRef = useRef(false);

  // Hydrate persisted state cleanly on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.language) setLanguageState(parsed.language);
        if (parsed.farmer) {
          const validLoc = LOCATIONS.some((l) => l.id === parsed.farmer.location)
            ? parsed.farmer.location
            : 'nashik';
          const validCrop = CROPS.some((c) => c.id === parsed.farmer.primary_crop)
            ? parsed.farmer.primary_crop
            : 'onion';
          setFarmer({ ...DEFAULT_FARMER, ...parsed.farmer, location: validLoc, primary_crop: validCrop });
        }
        if (parsed.selectedCropId && CROPS.some((c) => c.id === parsed.selectedCropId)) {
          setSelectedCropId(parsed.selectedCropId);
        }
        if (parsed.selectedLocationId && LOCATIONS.some((l) => l.id === parsed.selectedLocationId)) {
          setSelectedLocationIdState(parsed.selectedLocationId);
        }
        if (parsed.quantityQuintals) setQuantityQuintals(parsed.quantityQuintals);
        if (Array.isArray(parsed.groups)) setGroups(parsed.groups);
        if (Array.isArray(parsed.orders)) setOrders(parsed.orders);
        if (Array.isArray(parsed.alerts)) setAlerts(parsed.alerts);
      }
    } catch {
      // Ignore storage errors
    } finally {
      hasHydratedRef.current = true;
    }
  }, []);

  // Persist user changes only after hydration completes
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          language,
          farmer,
          selectedCropId,
          selectedLocationId,
          quantityQuintals,
          groups,
          orders,
          alerts,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [language, farmer, selectedCropId, selectedLocationId, quantityQuintals, groups, orders, alerts]);

  const setSelectedLocationId = useCallback((id: string) => {
    const validId = LOCATIONS.some((l) => l.id === id) ? id : LOCATIONS[0].id;
    setSelectedLocationIdState(validId);
    setFarmer((prev) => ({ ...prev, location: validId }));
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    setFarmer((prev) => ({ ...prev, preferred_language: lang }));
  }, []);

  const updateFarmer = useCallback((patch: Partial<FarmerProfile>) => {
    setFarmer((prev) => {
      const next = { ...prev, ...patch };
      if (patch.location && LOCATIONS.some((l) => l.id === patch.location)) {
        setSelectedLocationIdState(patch.location);
      }
      return next;
    });
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshPrices = useCallback(async () => {
    setPricesLoading(true);
    try {
      const res = await fetch(`/api/market-prices?cropId=${encodeURIComponent(selectedCropId)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (Array.isArray(data.prices)) {
        setPrices(data.prices);
        setPricesSource(data.source ?? 'Demo Mode — AGMARKNET Reference Snapshot');
        setPricesIsDemo(Boolean(data.is_demo));
        setPricesUpdatedAt(data.updated_at ?? new Date().toISOString());
      }
    } catch {
      setPrices(getDemoMarketPrices(selectedCropId));
      setPricesIsDemo(true);
      setPricesUpdatedAt(new Date().toISOString());
    } finally {
      setPricesLoading(false);
    }
  }, [selectedCropId]);

  // Fetch market prices when selectedCropId changes
  useEffect(() => {
    void refreshPrices();
  }, [refreshPrices]);

  // Fetch weather when location or crop changes
  useEffect(() => {
    let active = true;
    setWeatherLoading(true);
    fetch(`/api/weather?locationId=${encodeURIComponent(selectedLocationId)}&cropId=${encodeURIComponent(selectedCropId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data.weather) setWeather(data.weather);
      })
      .catch(() => {
        // Keep previous weather on transient error
      })
      .finally(() => {
        if (active) setWeatherLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedLocationId, selectedCropId]);

  const addOrder = useCallback(
    (input: Omit<OrderRecord, 'id' | 'created_at'>): OrderRecord => {
      const created: OrderRecord = {
        ...input,
        id: `ORD-2026-${Math.floor(1100 + Math.random() * 8899)}`,
        created_at: new Date().toISOString(),
      };
      setOrders((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateOrderStatus = useCallback((orderId: string, status: OrderRecord['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  }, []);

  const addAlert = useCallback(
    (input: Omit<PriceAlert, 'id' | 'created_at' | 'farmer_id'>) => {
      const item: PriceAlert = {
        ...input,
        id: `alt-${Date.now()}`,
        farmer_id: farmer.id,
        created_at: new Date().toISOString(),
      };
      setAlerts((prev) => [item, ...prev]);
    },
    [farmer.id]
  );

  const toggleAlert = useCallback((alertId: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, is_active: !a.is_active } : a)));
  }, []);

  const deleteAlert = useCallback((alertId: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  }, []);

  const createGroup = useCallback(
    (input: { group_name: string; crop_id: string; location: string; target_quantity: number; initial_qty: number }) => {
      const crop = CROPS.find((c) => c.id === input.crop_id) ?? CROPS[0];
      const basePrice = getDemoMarketPrices(crop.id)[0]?.modal_price ?? 2500;
      const newGroup: FarmerGroup = {
        id: `grp-${Date.now()}`,
        group_name: input.group_name,
        crop_id: crop.id,
        crop_name: crop.crop_name,
        location: input.location,
        total_quantity: input.initial_qty,
        target_quantity: input.target_quantity,
        status: input.initial_qty >= input.target_quantity * 0.6 ? 'open_for_bids' : 'forming',
        created_at: new Date().toISOString(),
        members: [
          {
            id: `m-${Date.now()}`,
            farmer_name: farmer.name,
            village: LOCATIONS.find((l) => l.id === selectedLocationId)?.district ?? 'Nashik',
            quantity_quintals: input.initial_qty,
            joined_at: new Date().toISOString().slice(0, 10),
          },
        ],
        buyer_offers: [
          {
            id: `off-${Date.now()}`,
            buyer_name: 'Maharashtra FPO Bulk Desk (Demo)',
            offered_price: Math.round(basePrice * 1.08),
            min_quantity_required: Math.round(input.target_quantity * 0.75),
            pickup_included: true,
            valid_until: '2026-12-15',
            is_demo: true,
          },
        ],
      };
      setGroups((prev) => [newGroup, ...prev]);
    },
    [farmer.name, selectedLocationId]
  );

  const joinGroup = useCallback((groupId: string, farmerName: string, village: string, qty: number) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const newTotal = g.total_quantity + qty;
        return {
          ...g,
          total_quantity: newTotal,
          status: g.status === 'forming' && newTotal >= g.target_quantity * 0.6 ? 'open_for_bids' : g.status,
          members: [
            ...g.members,
            {
              id: `m-${Date.now()}`,
              farmer_name: farmerName,
              village,
              quantity_quintals: qty,
              joined_at: new Date().toISOString().slice(0, 10),
            },
          ],
        };
      })
    );
  }, []);

  const acceptGroupOffer = useCallback(
    (groupId: string, offerId: string) => {
      const grp = groups.find((g) => g.id === groupId);
      const offer = grp?.buyer_offers.find((o) => o.id === offerId);
      if (!grp || !offer) return;

      setGroups((prev) =>
        prev.map((g) => (g.id === groupId ? { ...g, status: 'offer_accepted', selected_offer_id: offerId } : g))
      );

      const gross = Math.round(grp.total_quantity * offer.offered_price);
      const expenses = offer.pickup_included ? Math.round(gross * 0.015) : Math.round(gross * 0.045);
      addOrder({
        buyer_id: offer.id,
        buyer_name: offer.buyer_name,
        farmer_id: farmer.id,
        crop_id: grp.crop_id,
        crop_name: grp.crop_name,
        mandi_or_location: `${grp.group_name} (${grp.location})`,
        quantity: grp.total_quantity,
        price_per_quintal: offer.offered_price,
        gross_revenue: gross,
        estimated_expenses: expenses,
        net_realization: gross - expenses,
        status: 'confirmed',
        order_type: 'collective_group',
        notes: `Collective pool (${grp.members.length} farmers). Pickup included: ${offer.pickup_included ? 'Yes' : 'No'}`,
      });
    },
    [groups, addOrder, farmer.id]
  );

  const resetDemoState = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setLanguageState('en');
    setFarmer(DEFAULT_FARMER);
    setSelectedCropId('onion');
    setSelectedLocationId('nashik');
    setQuantityQuintals(40);
    setGroups(INITIAL_FARMER_GROUPS);
    setOrders(INITIAL_ORDERS);
    setAlerts(INITIAL_ALERTS);
    pushToast({ title: 'Demo data reset', description: 'Restored initial hackathon demonstration records.', variant: 'info' });
  }, [pushToast, setSelectedLocationId]);

  // Evaluate how many active price alerts are currently triggered against reference prices
  const triggeredAlertsCount = useMemo(() => {
    const allPrices = getDemoMarketPrices();
    return alerts.filter((a) => {
      if (!a.is_active) return false;
      const match = allPrices.find((p) => p.crop_id === a.crop_id && p.mandi_id === a.mandi_id);
      if (!match) return false;
      return a.condition === 'above' ? match.modal_price >= a.target_price : match.modal_price <= a.target_price;
    }).length;
  }, [alerts]);

  const value: MandiContextValue = {
    language,
    setLanguage,
    t: TRANSLATIONS[language],
    farmer,
    updateFarmer,
    selectedCropId,
    setSelectedCropId,
    selectedLocationId,
    setSelectedLocationId,
    quantityQuintals,
    setQuantityQuintals,
    prices,
    pricesSource,
    pricesIsDemo,
    pricesLoading,
    pricesUpdatedAt,
    refreshPrices,
    weather,
    weatherLoading,
    buyers,
    groups,
    orders,
    alerts,
    triggeredAlertsCount,
    toasts,
    pushToast,
    dismissToast,
    addOrder,
    updateOrderStatus,
    addAlert,
    toggleAlert,
    deleteAlert,
    createGroup,
    joinGroup,
    acceptGroupOffer,
    resetDemoState,
  };

  return <MandiContext.Provider value={value}>{children}</MandiContext.Provider>;
}

export function useMandi() {
  const ctx = useContext(MandiContext);
  if (!ctx) {
    throw new Error('useMandi must be used inside MandiProvider');
  }
  return ctx;
}
