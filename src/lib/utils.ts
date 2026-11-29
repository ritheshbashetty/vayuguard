import type { AQILevel, AQIThreshold } from '@/types';

export const AQI_THRESHOLDS: AQIThreshold[] = [
  {
    min: 0, max: 50, level: 'good', label: 'Good', color: '#00e400',
    bgColor: 'bg-green-500', emoji: '😊',
    healthAdvice: 'Air quality is satisfactory. Enjoy outdoor activities!'
  },
  {
    min: 51, max: 100, level: 'moderate', label: 'Moderate', color: '#ffff00',
    bgColor: 'bg-yellow-400', emoji: '😐',
    healthAdvice: 'Acceptable quality. Sensitive groups should limit prolonged outdoor exertion.'
  },
  {
    min: 101, max: 150, level: 'unhealthy-sg', label: 'Unhealthy for Sensitive Groups', color: '#ff7e00',
    bgColor: 'bg-orange-500', emoji: '😷',
    healthAdvice: 'Children, elderly, and those with respiratory conditions should reduce outdoor time.'
  },
  {
    min: 151, max: 200, level: 'unhealthy', label: 'Unhealthy', color: '#ff0000',
    bgColor: 'bg-red-500', emoji: '🚨',
    healthAdvice: 'Everyone may experience health effects. Limit outdoor activity.'
  },
  {
    min: 201, max: 300, level: 'very-unhealthy', label: 'Very Unhealthy', color: '#8f3f97',
    bgColor: 'bg-purple-600', emoji: '⚠️',
    healthAdvice: 'Health alert! Everyone should avoid outdoor exertion.'
  },
  {
    min: 301, max: 500, level: 'hazardous', label: 'Hazardous', color: '#7e0023',
    bgColor: 'bg-red-900', emoji: '☠️',
    healthAdvice: 'Emergency conditions. Stay indoors with air purification!'
  },
];

export function getAQILevel(aqi: number): AQIThreshold {
  return AQI_THRESHOLDS.find(t => aqi >= t.min && aqi <= t.max) || AQI_THRESHOLDS[5];
}

export function getAQIColor(aqi: number): string {
  return getAQILevel(aqi).color;
}

export function getAQIGradient(aqi: number): string {
  if (aqi <= 50) return 'from-green-400 to-emerald-600';
  if (aqi <= 100) return 'from-yellow-300 to-amber-500';
  if (aqi <= 150) return 'from-orange-400 to-orange-600';
  if (aqi <= 200) return 'from-red-400 to-red-600';
  if (aqi <= 300) return 'from-purple-500 to-purple-800';
  return 'from-red-800 to-red-950';
}

export function calculateBreathExposure(
  outdoorMinutes: number,
  indoorMinutes: number,
  outdoorAQI: number,
  indoorAQI: number
): number {
  const breathingRate = 15; // liters per minute
  const outdoorPM25 = aqiToPM25(outdoorAQI);
  const indoorPM25 = aqiToPM25(indoorAQI);
  return (outdoorMinutes * outdoorPM25 + indoorMinutes * indoorPM25) * breathingRate / 1000;
}

export function aqiToPM25(aqi: number): number {
  if (aqi <= 50) return aqi * 12.0 / 50;
  if (aqi <= 100) return 12.1 + (aqi - 51) * (35.4 - 12.1) / 49;
  if (aqi <= 150) return 35.5 + (aqi - 101) * (55.4 - 35.5) / 49;
  if (aqi <= 200) return 55.5 + (aqi - 151) * (150.4 - 55.5) / 49;
  if (aqi <= 300) return 150.5 + (aqi - 201) * (250.4 - 150.5) / 99;
  return 250.5 + (aqi - 301) * (500.4 - 250.5) / 199;
}

export function pm25ToAQI(pm25: number): number {
  if (pm25 <= 12.0) return pm25 * 50 / 12.0;
  if (pm25 <= 35.4) return 51 + (pm25 - 12.1) * 49 / (35.4 - 12.1);
  if (pm25 <= 55.4) return 101 + (pm25 - 35.5) * 49 / (55.4 - 35.5);
  if (pm25 <= 150.4) return 151 + (pm25 - 55.5) * 49 / (150.4 - 55.5);
  if (pm25 <= 250.4) return 201 + (pm25 - 150.5) * 99 / (250.4 - 150.5);
  return 301 + (pm25 - 250.5) * 199 / (500.4 - 250.5);
}

export function calculateKarmaPoints(actions: number, streak: number, pm25Saved: number): number {
  const basePoints = actions * 10;
  const streakBonus = streak * 5;
  const impactBonus = Math.floor(pm25Saved * 2);
  return basePoints + streakBonus + impactBonus;
}

export function formatNumber(num: number, decimals = 1): string {
  if (num >= 1000000) return (num / 1000000).toFixed(decimals) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(decimals) + 'K';
  return num.toFixed(decimals);
}

export function getTimeOfDay(): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = new Date().getHours();
  if (hour < 6) return 'night';
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
