'use client';

import React, { createContext, useContext, useState, useCallback, useSyncExternalStore, ReactNode } from 'react';
import type { AQIData, ImpactAction, ImpactMetrics } from '@/types';
import { calculateTotalImpact } from '@/lib/impact-calculator';

const STORAGE_KEY = 'vayuguard_impact_actions_v1';
const STORAGE_EVENT = 'vayuguard-impact-updated';
const EMPTY_ACTIONS: ImpactAction[] = [];

interface AppContextType {
  aqiData: AQIData | null;
  setAQIData: (data: AQIData | null) => void;
  impactActions: ImpactAction[];
  impactMetrics: ImpactMetrics;
  addImpactAction: (action: ImpactAction) => void;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
}

function isValidImpactAction(item: unknown): item is ImpactAction {
  if (!item || typeof item !== 'object') return false;
  const record = item as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.date === 'string' &&
    typeof record.action === 'string' &&
    typeof record.pm25Impact === 'number' &&
    typeof record.co2Impact === 'number' &&
    typeof record.points === 'number'
  );
}

let cachedRaw: string | null = null;
let cachedParsed: ImpactAction[] = EMPTY_ACTIONS;

function readStoredActions(): ImpactAction[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_ACTIONS;
      return cachedParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? parsed.filter(isValidImpactAction).slice(0, 100) : EMPTY_ACTIONS;
    return cachedParsed;
  } catch {
    return EMPTY_ACTIONS;
  }
}

function subscribeActions(callback: () => void): () => void {
  const onStorage = () => callback();
  window.addEventListener('storage', onStorage);
  window.addEventListener(STORAGE_EVENT, onStorage);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(STORAGE_EVENT, onStorage);
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [aqiData, setAQIData] = useState<AQIData | null>(null);
  const [selectedCity, setSelectedCity] = useState<string>('delhi');
  const impactActions = useSyncExternalStore(subscribeActions, readStoredActions, () => EMPTY_ACTIONS);
  const impactMetrics = React.useMemo(() => calculateTotalImpact(impactActions), [impactActions]);

  const addImpactAction = useCallback((action: ImpactAction) => {
    const updated = [action, ...readStoredActions()].slice(0, 100);
    try {
      const serialized = JSON.stringify(updated);
      cachedRaw = serialized;
      cachedParsed = updated;
      window.localStorage.setItem(STORAGE_KEY, serialized);
      window.dispatchEvent(new Event(STORAGE_EVENT));
    } catch {
      // Ignore unavailable storage
    }
  }, []);

  return (
    <AppContext.Provider
      value={{
        aqiData,
        setAQIData,
        impactActions,
        impactMetrics,
        addImpactAction,
        selectedCity,
        setSelectedCity,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
