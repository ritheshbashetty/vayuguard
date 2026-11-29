'use client';

import React, { useState, useMemo } from 'react';
import FormattedText from '@/components/shared/FormattedText';
import { calculateTransportImpact, calculateCookingImpact, co2ToTrees } from '@/lib/impact-calculator';

interface SustainableAlternativesExplorerProps {
  city: string;
  aqi: number;
}

export default function SustainableAlternativesExplorer({
  city,
  aqi,
}: SustainableAlternativesExplorerProps) {
  const [commuteMode, setCommuteMode] = useState<'car' | 'bike' | 'public-transit' | 'walk' | 'wfh'>('public-transit');
  const [commuteKm, setCommuteKm] = useState(12);
  const [cookingFuel, setCookingFuel] = useState<'gas' | 'electric' | 'induction' | 'wood'>('induction');
  const [customActivity, setCustomActivity] = useState('Daily solo petrol car commute');
  const [aiResult, setAiResult] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const transport = useMemo(() => calculateTransportImpact(commuteKm, commuteMode), [commuteKm, commuteMode]);
  const cooking = useMemo(() => calculateCookingImpact(1.5, cookingFuel), [cookingFuel]);

  const totalCO2Day = Number((transport.co2Saved + cooking.co2Saved).toFixed(2));
  const totalPM25Day = Number((transport.pm25Saved + cooking.pm25Saved).toFixed(2));
  const treesDay = Math.max(0, co2ToTrees(totalCO2Day)).toFixed(1);

  async function askAIAlternatives(e: React.FormEvent) {
    e.preventDefault();
    if (!customActivity.trim() || aiLoading) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'alternatives',
          prompt: customActivity.trim(),
          context: { city, aqi },
        }),
      });
      const json = await res.json();
      setAiResult(json.response || json.error || '');
    } catch {
      setAiResult('Unable to fetch alternatives right now.');
    }
    setAiLoading(false);
  }

  return (
    <section className="glass-card p-6 space-y-5" aria-labelledby="alt-explorer-heading">
      <div>
        <h2 id="alt-explorer-heading" className="text-lg font-semibold text-white">
          <span aria-hidden="true">🌱 </span>Sustainable Alternatives &amp; Direct Impact Explorer
        </h2>
        <p className="text-xs text-gray-300 mt-1">
          Compare low-emission commute and clean cooking choices in {city} and see their measurable impact.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="alt-commute-mode" className="block text-xs text-gray-300 mb-1">
            Commute Alternative
          </label>
          <select
            id="alt-commute-mode"
            value={commuteMode}
            onChange={(e) => setCommuteMode(e.target.value as typeof commuteMode)}
            className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <option className="bg-gray-900" value="public-transit">
              Metro / Public Transit (-65% CO₂)
            </option>
            <option className="bg-gray-900" value="bike">
              Cycle / E-Bike (-100% tailpipe)
            </option>
            <option className="bg-gray-900" value="walk">
              Walk (Low-AQI Window)
            </option>
            <option className="bg-gray-900" value="wfh">
              Work From Home (-100% commute)
            </option>
            <option className="bg-gray-900" value="car">
              Solo Petrol Car (Baseline)
            </option>
          </select>
        </div>

        <div>
          <label htmlFor="alt-commute-km" className="block text-xs text-gray-300 mb-1">
            One-Way Distance: {commuteKm} km
          </label>
          <input
            id="alt-commute-km"
            type="range"
            min="2"
            max="40"
            value={commuteKm}
            onChange={(e) => setCommuteKm(parseInt(e.target.value, 10))}
            className="w-full accent-emerald-500 mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
          />
        </div>

        <div>
          <label htmlFor="alt-cooking-fuel" className="block text-xs text-gray-300 mb-1">
            Cooking Fuel Choice
          </label>
          <select
            id="alt-cooking-fuel"
            value={cookingFuel}
            onChange={(e) => setCookingFuel(e.target.value as typeof cookingFuel)}
            className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <option className="bg-gray-900" value="induction">
              Induction (-95% kitchen PM2.5)
            </option>
            <option className="bg-gray-900" value="electric">
              Electric Coil (-80% kitchen PM2.5)
            </option>
            <option className="bg-gray-900" value="gas">
              Gas Burner (Baseline)
            </option>
            <option className="bg-gray-900" value="wood">
              Biomass / Wood (High Emission)
            </option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <p className="text-xl font-bold text-emerald-300">{totalCO2Day >= 0 ? `-${totalCO2Day}` : `+${Math.abs(totalCO2Day)}`} kg</p>
          <p className="text-xs text-gray-300">CO₂ / day vs. baseline</p>
        </div>
        <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
          <p className="text-xl font-bold text-cyan-300">{totalPM25Day >= 0 ? `-${totalPM25Day}` : `+${Math.abs(totalPM25Day)}`} mg</p>
          <p className="text-xs text-gray-300">Direct PM2.5 / day</p>
        </div>
        <div className="p-3 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xl font-bold text-green-300">{treesDay}</p>
          <p className="text-xs text-gray-300">Tree-days offset</p>
        </div>
      </div>

      <form onSubmit={askAIAlternatives} className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-white/10">
        <label htmlFor="ai-alt-input" className="sr-only">
          Activity to replace with sustainable alternative
        </label>
        <input
          id="ai-alt-input"
          type="text"
          value={customActivity}
          onChange={(e) => setCustomActivity(e.target.value)}
          placeholder="Enter habit (e.g. Diesel backup generator, Burning garden leaves)"
          className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
        <button
          type="submit"
          disabled={aiLoading || !customActivity.trim()}
          className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/35 hover:bg-emerald-500/30 text-emerald-300 text-sm font-semibold disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          {aiLoading ? 'Analyzing...' : 'Get AI Alternatives'}
        </button>
      </form>

      {aiResult && (
        <div className="p-4 rounded-xl bg-white/5 border border-white/10" aria-live="polite">
          <FormattedText text={aiResult} />
        </div>
      )}
    </section>
  );
}
