'use client';

import React from 'react';
import { DEMO_CITIES } from '@/lib/constants';
import type { FamilyRiskAssessment } from '@/types';

interface RoutineConfiguratorProps {
  city: string;
  aqi: number;
  lifestyle: string;
  familyMembers: string;
  liveRisk: FamilyRiskAssessment;
  loading: boolean;
  onCityChange: (city: string) => void;
  onAqiChange: (aqi: number) => void;
  onLifestyleChange: (lifestyle: string) => void;
  onFamilyChange: (family: string) => void;
  onGenerate: () => void;
}

export default function RoutineConfigurator({
  city,
  aqi,
  lifestyle,
  familyMembers,
  liveRisk,
  loading,
  onCityChange,
  onAqiChange,
  onLifestyleChange,
  onFamilyChange,
  onGenerate,
}: RoutineConfiguratorProps) {
  return (
    <section className="glass-card p-6 space-y-6 h-fit" aria-label="Household profile configuration">
      <h2 className="text-lg font-semibold text-white">Configure Household Profile</h2>

      <div>
        <label htmlFor="routine-city" className="block text-sm text-gray-200 mb-2">
          City
        </label>
        <select
          id="routine-city"
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
          className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          {DEMO_CITIES.map((c) => (
            <option key={c.name} value={c.name.toLowerCase()} className="bg-gray-900">
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="routine-aqi" className="block text-sm text-gray-200 mb-2">
          Current AQI: <span className="text-white font-semibold">{aqi}</span>
        </label>
        <input
          id="routine-aqi"
          type="range"
          min="0"
          max="500"
          value={aqi}
          onChange={(e) => onAqiChange(parseInt(e.target.value, 10))}
          className="w-full accent-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>Good (0)</span>
          <span>Hazardous (500)</span>
        </div>
      </div>

      <div>
        <label htmlFor="routine-lifestyle" className="block text-sm text-gray-200 mb-2">
          Primary Lifestyle
        </label>
        <select
          id="routine-lifestyle"
          value={lifestyle}
          onChange={(e) => onLifestyleChange(e.target.value)}
          className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          <option className="bg-gray-900" value="working professional">
            Working Professional (Commuting)
          </option>
          <option className="bg-gray-900" value="work from home">
            Work From Home
          </option>
          <option className="bg-gray-900" value="student">
            Student
          </option>
          <option className="bg-gray-900" value="homemaker">
            Homemaker
          </option>
          <option className="bg-gray-900" value="retired">
            Retired / Senior
          </option>
          <option className="bg-gray-900" value="outdoor worker">
            Outdoor Worker
          </option>
        </select>
      </div>

      <div>
        <label htmlFor="routine-family" className="block text-sm text-gray-200 mb-2">
          Family Members &amp; Sensitivities
        </label>
        <textarea
          id="routine-family"
          value={familyMembers}
          onChange={(e) => onFamilyChange(e.target.value)}
          rows={3}
          className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none"
          placeholder="e.g., 2 adults, 1 child (age 5, asthma), 1 elderly (age 70)"
        />
      </div>

      <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-gray-300">Vulnerability Multiplier</span>
          <span className="text-amber-300 font-semibold">{liveRisk.vulnerabilityScore}×</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-300">Effective Household AQI</span>
          <span className="text-rose-400 font-bold">
            {liveRisk.effectiveAQI} ({liveRisk.riskLabel})
          </span>
        </div>
        <p className="text-xs text-emerald-300 pt-1">{liveRisk.maskRecommendation}</p>
      </div>

      <button
        type="button"
        onClick={onGenerate}
        disabled={loading}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold hover:shadow-lg hover:shadow-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
      >
        {loading ? 'Generating Routine...' : (
          <>
            <span aria-hidden="true">🤖 </span>Generate My Green Routine
          </>
        )}
      </button>
    </section>
  );
}
