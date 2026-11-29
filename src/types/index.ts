// AQI & Air Quality Types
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

export type AQILevel = 'good' | 'moderate' | 'unhealthy-sg' | 'unhealthy' | 'very-unhealthy' | 'hazardous';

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

// User & Family Types
export interface FamilyMember {
  id: string;
  name: string;
  age: number;
  healthConditions: string[];
  sensitivity: 'low' | 'medium' | 'high' | 'critical';
}

export interface UserProfile {
  id: string;
  name: string;
  city: string;
  coordinates?: { lat: number; lng: number };
  family: FamilyMember[];
  homeType: 'apartment' | 'house' | 'studio';
  homeSize: 'small' | 'medium' | 'large';
  commuteMode: 'car' | 'bike' | 'public-transit' | 'walk' | 'wfh';
  commuteDistance: number;
  hasAirPurifier: boolean;
  hasIndoorPlants: boolean;
  cookingFuel: 'gas' | 'electric' | 'induction' | 'wood';
}

// Routine & Recommendation Types
export interface DailyRoutine {
  id: string;
  time: string;
  activity: string;
  location: 'indoor' | 'outdoor' | 'transit';
  duration: number;
  currentEmission: number;
  suggestedAlternative: string;
  reducedEmission: number;
  impactExplanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Recommendation {
  id: string;
  category: 'routine' | 'indoor' | 'transport' | 'energy' | 'food' | 'community';
  title: string;
  description: string;
  impact: {
    pm25Reduction: number;
    co2Reduction: number;
    healthBenefit: string;
    costSaving: number;
  };
  difficulty: 'easy' | 'medium' | 'hard';
  timeToImplement: string;
  icon: string;
}

// Indoor Air Quality Types
export interface Room {
  id: string;
  name: string;
  type: 'bedroom' | 'living' | 'kitchen' | 'bathroom' | 'office';
  size: number;
  hasVentilation: boolean;
  hasPlants: boolean;
  pollutionSources: string[];
  estimatedAQI: number;
}

export interface IndoorHack {
  id: string;
  title: string;
  description: string;
  roomType: Room['type'][];
  effectiveness: number;
  cost: 'free' | 'low' | 'medium' | 'high';
  materials: string[];
  steps: string[];
  scienceBehind: string;
  pm25ReductionPercent: number;
}

// Impact Types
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
  category: Recommendation['category'];
  pm25Impact: number;
  co2Impact: number;
  points: number;
}

// Community Types
export interface CommunityReport {
  id: string;
  userId: string;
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

// Chat / AI Types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  relatedData?: {
    aqi?: AQIData;
    recommendations?: Recommendation[];
    impact?: ImpactMetrics;
  };
}

export interface ActionRecommendation {
  title: string;
  description: string;
  category: 'routine' | 'indoor' | 'transport' | 'energy' | 'food' | 'community';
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

// Breath Exposure Types
export interface BreathExposure {
  totalPM25Inhaled: number;
  outdoorMinutes: number;
  indoorMinutes: number;
  transitMinutes: number;
  riskLevel: 'low' | 'moderate' | 'high' | 'severe';
  recommendation: string;
}
