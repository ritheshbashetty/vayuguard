export interface AQIData {
  aqi: number;
  city: string;
  station: string;
  dominentPol: string;
  time: string;
  iaqi: {
    pm25?: { v: number };
    pm10?: { v: number };
    o3?: { v: number };
    no2?: { v: number };
    so2?: { v: number };
    co?: { v: number };
    t?: { v: number };
    h?: { v: number };
    w?: { v: number };
  };
  forecast?: {
    daily: {
      pm25?: Array<{ avg: number; day: string; max: number; min: number }>;
      pm10?: Array<{ avg: number; day: string; max: number; min: number }>;
      o3?: Array<{ avg: number; day: string; max: number; min: number }>;
    };
  };
}

export type AQILevel =
  | 'good'
  | 'moderate'
  | 'unhealthy-sg'
  | 'unhealthy'
  | 'very-unhealthy'
  | 'hazardous';

export interface AQIThreshold {
  min: number;
  max: number;
  level: AQILevel;
  label: string;
  color: string;
  bgColor: string;
  emoji: string;
  healthAdvice: string;
}

export type ActionCategory = 'routine' | 'indoor' | 'transport' | 'energy' | 'food' | 'community';

export interface ActionRecommendation {
  title: string;
  description: string;
  category: ActionCategory;
  pm25Reduction: number;
  co2Reduction: number;
  healthBenefit: string;
  costSaving: number;
  difficulty: 'easy' | 'medium' | 'hard';
  timeToImplement: string;
  impactExplanation: string;
}

export interface FamilyRiskAssessment {
  vulnerabilityScore: number;
  riskLabel: 'Standard' | 'Elevated' | 'High Sensitivity' | 'Critical Protection';
  effectiveAQI: number;
  vulnerableGroups: string[];
  maskRecommendation: string;
  outdoorWindow: string;
}

export type RoomKind = 'bedroom' | 'living' | 'kitchen' | 'bathroom' | 'office';

export interface IndoorHack {
  id: string;
  title: string;
  description: string;
  roomType: readonly RoomKind[];
  effectiveness: number;
  cost: 'free' | 'low' | 'medium' | 'high';
  materials: readonly string[];
  steps: readonly string[];
  scienceBehind: string;
  pm25ReductionPercent: number;
}

export interface ImpactMetrics {
  totalPM25Avoided: number;
  totalCO2Saved: number;
  treesEquivalent: number;
  healthDaysGained: number;
  moneySaved: number;
  karmaPoints: number;
  streak: number;
  communityRank: number;
}

export interface ImpactAction {
  id: string;
  date: string;
  action: string;
  category: ActionCategory;
  pm25Impact: number;
  co2Impact: number;
  points: number;
}

export interface CommunityReport {
  id: string;
  userName: string;
  city: string;
  area: string;
  reportedAQI: number;
  pollutionSource: string;
  description: string;
  timestamp: string;
  upvotes: number;
  verified: boolean;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  participants: number;
  endDate: string;
  reward: string;
}
