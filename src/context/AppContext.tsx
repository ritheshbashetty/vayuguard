'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { AQIData, UserProfile, ImpactAction, ImpactMetrics, ChatMessage } from '@/types';
import { calculateTotalImpact } from '@/lib/impact-calculator';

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

  const setAQIData = useCallback((data: AQIData | null) => {
    setState(prev => ({ ...prev, aqiData: data }));
  }, []);

  const setUserProfile = useCallback((profile: UserProfile | null) => {
    setState(prev => ({ ...prev, userProfile: profile }));
  }, []);

  const addImpactAction = useCallback((action: ImpactAction) => {
    setState(prev => {
      const newActions = [...prev.impactActions, action];
      return {
        ...prev,
        impactActions: newActions,
        impactMetrics: calculateTotalImpact(newActions),
      };
    });
  }, []);

  const addChatMessage = useCallback((message: ChatMessage) => {
    setState(prev => ({ ...prev, chatMessages: [...prev.chatMessages, message] }));
  }, []);

  const setSelectedCity = useCallback((city: string) => {
    setState(prev => ({ ...prev, selectedCity: city }));
  }, []);

  const setIsLoading = useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, isLoading: loading }));
  }, []);

  const setIsDemoMode = useCallback((demo: boolean) => {
    setState(prev => ({ ...prev, isDemoMode: demo }));
  }, []);

  return (
    <AppContext.Provider value={{
      ...state,
      setAQIData,
      setUserProfile,
      addImpactAction,
      addChatMessage,
      setSelectedCity,
      setIsLoading,
      setIsDemoMode,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
