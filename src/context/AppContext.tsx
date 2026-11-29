'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { AQIData, UserProfile, ImpactAction, ImpactMetrics, ChatMessage } from '@/types';
import { calculateTotalImpact } from '@/lib/impact-calculator';

const STORAGE_KEY = 'vayuguard_impact_actions_v1';

interface AppState {
  aqiData: AQIData | null;
  userProfile: UserProfile | null;
  impactActions: ImpactAction[];
  impactMetrics: ImpactMetrics;
  chatMessages: ChatMessage[];
  selectedCity: string;
  isLoading: boolean;
  isDemoMode: boolean;
}

interface AppContextType extends AppState {
  setAQIData: (data: AQIData | null) => void;
  setUserProfile: (profile: UserProfile | null) => void;
  addImpactAction: (action: ImpactAction) => void;
  addChatMessage: (message: ChatMessage) => void;
  setSelectedCity: (city: string) => void;
  setIsLoading: (loading: boolean) => void;
  setIsDemoMode: (demo: boolean) => void;
}

const defaultMetrics: ImpactMetrics = {
  totalPM25Avoided: 0,
  totalCO2Saved: 0,
  treesEquivalent: 0,
  healthDaysGained: 0,
  moneySaved: 0,
  karmaPoints: 0,
  streak: 0,
  communityRank: 100,
};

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

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    aqiData: null,
    userProfile: null,
    impactActions: [],
    impactMetrics: defaultMetrics,
    chatMessages: [],
    selectedCity: 'delhi',
    isLoading: false,
    isDemoMode: true,
  });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(isValidImpactAction).slice(0, 100);
        if (valid.length > 0) {
          setState((prev) => ({
            ...prev,
            impactActions: valid,
            impactMetrics: calculateTotalImpact(valid),
          }));
        }
      }
    } catch {
      // Ignore unavailable or corrupted localStorage
    }
  }, []);

  const setAQIData = useCallback((data: AQIData | null) => {
    setState((prev) => ({ ...prev, aqiData: data }));
  }, []);

  const setUserProfile = useCallback((profile: UserProfile | null) => {
    setState((prev) => ({ ...prev, userProfile: profile }));
  }, []);

  const addImpactAction = useCallback((action: ImpactAction) => {
    setState((prev) => {
      const newActions = [action, ...prev.impactActions].slice(0, 100);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(newActions));
      } catch {
        // Ignore storage quota errors
      }
      return {
        ...prev,
        impactActions: newActions,
        impactMetrics: calculateTotalImpact(newActions),
      };
    });
  }, []);

  const addChatMessage = useCallback((message: ChatMessage) => {
    setState((prev) => ({ ...prev, chatMessages: [...prev.chatMessages, message] }));
  }, []);

  const setSelectedCity = useCallback((city: string) => {
    setState((prev) => ({ ...prev, selectedCity: city }));
  }, []);

  const setIsLoading = useCallback((loading: boolean) => {
    setState((prev) => ({ ...prev, isLoading: loading }));
  }, []);

  const setIsDemoMode = useCallback((demo: boolean) => {
    setState((prev) => ({ ...prev, isDemoMode: demo }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        ...state,
        setAQIData,
        setUserProfile,
        addImpactAction,
        addChatMessage,
        setSelectedCity,
        setIsLoading,
        setIsDemoMode,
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
