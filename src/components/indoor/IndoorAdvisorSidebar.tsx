'use client';

import React from 'react';
import FormattedText from '@/components/shared/FormattedText';

interface IndoorAdvisorSidebarProps {
  roomAQI: number;
  budget: string;
  aiLoading: boolean;
  aiAdvice: string;
  onAQIChange: (aqi: number) => void;
  onBudgetChange: (budget: string) => void;
  onGenerate: () => void;
}

const INDOOR_FACTS = [
  { fact: 'Indoor air can be 2–5× more polluted than outdoor air during cooking spikes.', icon: '😱' },
  { fact: 'Families spend ~90% of winter days indoors.', icon: '🏠' },
  { fact: 'Gas cooking can spike PM2.5 to 200–400 µg/m³ without pre-exhaust.', icon: '🍳' },
  { fact: 'Strategic cross-ventilation drops indoor pollutants up to 60%.', icon: '💨' },
  { fact: 'Snake Plants release oxygen at night, ideal for bedrooms.', icon: '🌱' },
];

export default function IndoorAdvisorSidebar({
  roomAQI,
  budget,
  aiLoading,
  aiAdvice,
  onAQIChange,
  onBudgetChange,
  onGenerate,
}: IndoorAdvisorSidebarProps) {
  return (
    <aside className="space-y-6">
      <div className="glass-card p-6 space-y-4">
        <h2 className="text-lg font-semibold text-white">
          <span aria-hidden="true">🤖 </span>Get AI Room Advice
        </h2>

        <div>
          <label htmlFor="indoor-aqi-range" className="text-sm text-gray-200 mb-1 block">
            Outdoor AQI: {roomAQI}
          </label>
          <input
            id="indoor-aqi-range"
            type="range"
            min="0"
            max="500"
            value={roomAQI}
            onChange={(e) => onAQIChange(parseInt(e.target.value, 10))}
            className="w-full accent-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
          />
        </div>

        <div>
          <label htmlFor="indoor-budget" className="text-sm text-gray-200 mb-1 block">
            Budget
          </label>
          <select
            id="indoor-budget"
            value={budget}
            onChange={(e) => onBudgetChange(e.target.value)}
            className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <option className="bg-gray-900" value="free">
              Free only
            </option>
            <option className="bg-gray-900" value="low">
              Low (under ₹2,000 / $25)
            </option>
            <option className="bg-gray-900" value="medium">
              Medium (under ₹10,000 / $120)
            </option>
            <option className="bg-gray-900" value="high">
              Any budget
            </option>
          </select>
        </div>

        <button
          type="button"
          onClick={onGenerate}
          disabled={aiLoading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold disabled:opacity-50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          {aiLoading ? 'Analyzing Room...' : 'Get Personalized Advice'}
        </button>
      </div>

      {aiAdvice && (
        <div className="glass-card p-6" aria-live="polite">
          <h3 className="text-sm font-semibold text-emerald-400 mb-3">Tailored Room Plan</h3>
          <FormattedText text={aiAdvice} />
        </div>
      )}

      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold mb-4">
          <span aria-hidden="true">📊 </span>Indoor Air Facts
        </h2>
        <div className="space-y-3 text-sm">
          {INDOOR_FACTS.map((item, i) => (
            <div key={i} className="flex items-start space-x-2 p-2.5 rounded-lg bg-white/5">
              <span aria-hidden="true">{item.icon}</span>
              <span className="text-gray-200">{item.fact}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
