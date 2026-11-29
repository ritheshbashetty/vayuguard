'use client';

import React, { useState, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import { getImpactComparison } from '@/lib/impact-calculator';
import { calculateBreathExposure, formatNumber } from '@/lib/utils';
import { useApp } from '@/context/AppContext';

const baselineActions = [
  {
    id: '1',
    date: '2026-11-26',
    action: 'Used public transit instead of car',
    category: 'transport' as const,
    pm25Impact: 15,
    co2Impact: 2.4,
    points: 20,
  },
  {
    id: '2',
    date: '2026-11-27',
    action: 'Wet mopped instead of dry sweeping',
    category: 'routine' as const,
    pm25Impact: 35,
    co2Impact: 0,
    points: 10,
  },
  {
    id: '3',
    date: '2026-11-27',
    action: 'Cooked with induction + pre-exhaust',
    category: 'indoor' as const,
    pm25Impact: 50,
    co2Impact: 0.5,
    points: 15,
  },
  {
    id: '4',
    date: '2026-11-28',
    action: 'Indoor yoga instead of outdoor smog jog',
    category: 'routine' as const,
    pm25Impact: 45,
    co2Impact: 0,
    points: 10,
  },
  {
    id: '5',
    date: '2026-11-29',
    action: 'Added 3 Snake Plants to bedroom',
    category: 'indoor' as const,
    pm25Impact: 25,
    co2Impact: 0.1,
    points: 20,
  },
];

export default function ImpactPage() {
  const { impactActions, addImpactAction } = useApp();
  const [outdoorMinutes, setOutdoorMinutes] = useState(60);
  const [indoorMinutes, setIndoorMinutes] = useState(900);
  const [outdoorAQI, setOutdoorAQI] = useState(250);
  const [indoorAQI, setIndoorAQI] = useState(80);
  const [customActionText, setCustomActionText] = useState('');

  const allActions = useMemo(() => [...impactActions, ...baselineActions], [impactActions]);

  const totalPM25 = useMemo(() => allActions.reduce((acc, a) => acc + a.pm25Impact, 0), [allActions]);
  const totalCO2 = useMemo(() => allActions.reduce((acc, a) => acc + a.co2Impact, 0), [allActions]);
  const totalPoints = useMemo(() => allActions.reduce((acc, a) => acc + a.points, 0), [allActions]);
  const comparisons = useMemo(() => getImpactComparison(totalPM25, totalCO2), [totalPM25, totalCO2]);

  const breathExposure = useMemo(
    () => calculateBreathExposure(outdoorMinutes, indoorMinutes, outdoorAQI, indoorAQI),
    [outdoorMinutes, indoorMinutes, outdoorAQI, indoorAQI]
  );

  const optimizedExposure = useMemo(
    () =>
      calculateBreathExposure(
        Math.max(15, outdoorMinutes * 0.3),
        indoorMinutes,
        outdoorAQI,
        Math.max(20, indoorAQI * 0.4)
      ),
    [outdoorMinutes, indoorMinutes, outdoorAQI, indoorAQI]
  );

  const reductionPercent =
    breathExposure > 0 ? (((breathExposure - optimizedExposure) / breathExposure) * 100).toFixed(0) : '0';

  function handleAddQuickAction(e: React.FormEvent) {
    e.preventDefault();
    if (!customActionText.trim()) return;
    addImpactAction({
      id: `${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      action: customActionText.trim(),
      category: 'routine',
      pm25Impact: 25,
      co2Impact: 1.2,
      points: 15,
    });
    setCustomActionText('');
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <main id="main-content" className="pt-20 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">📊 Impact Dashboard</h1>
          <p className="text-gray-300">
            Quantify your daily PM2.5 lung exposure, track carbon savings, and visualize the community ripple effect.
          </p>
        </div>

        {/* Summary Metrics */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <div className="glass-card p-6 text-center">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center mb-3">
              <span className="text-3xl font-black text-white">{totalPoints}</span>
            </div>
            <p className="text-lg font-bold text-white">Karma Points</p>
            <p className="text-xs text-gray-400">🔥 {allActions.length} verified actions</p>
          </div>

          {[
            { value: totalPM25.toFixed(0), unit: 'µg', label: 'PM2.5 Exposure Avoided', icon: '💨', color: 'text-cyan-400' },
            { value: totalCO2.toFixed(1), unit: 'kg', label: 'CO₂ Saved', icon: '🌱', color: 'text-emerald-400' },
            {
              value: (totalCO2 / (22 / 365)).toFixed(1),
              unit: '',
              label: 'Tree-Days Equivalent',
              icon: '🌳',
              color: 'text-green-400',
            },
          ].map((stat, i) => (
            <div key={i} className="glass-card p-6 text-center">
              <span aria-hidden="true" className="text-3xl block mb-1">
                {stat.icon}
              </span>
              <p className={`text-3xl font-bold ${stat.color}`}>
                {stat.value}
                <span className="text-lg">{stat.unit}</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {comparisons.length > 0 && (
          <section className="glass-card p-6 mb-8">
            <h2 className="text-lg font-semibold mb-4">🔄 Your Impact Translated</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {comparisons.map((comp, i) => (
                <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10 text-sm text-gray-200">
                  {comp}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Breath Exposure Calculator */}
          <section className="glass-card p-6">
            <h2 className="text-xl font-bold text-white mb-2">🫁 Breath Exposure Calculator</h2>
            <p className="text-sm text-gray-300 mb-6">
              Calculate daily PM2.5 inhaled by your lungs (~15 L/min breathing rate) and compare against VāyuGuard habits.
            </p>

            <div className="space-y-4">
              <div>
                <label htmlFor="exp-out-min" className="text-sm text-gray-300">
                  Outdoor time: {outdoorMinutes} min/day
                </label>
                <input
                  id="exp-out-min"
                  type="range"
                  min="0"
                  max="480"
                  value={outdoorMinutes}
                  onChange={(e) => setOutdoorMinutes(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-500"
                />
              </div>
              <div>
                <label htmlFor="exp-in-min" className="text-sm text-gray-300">
                  Indoor time: {indoorMinutes} min/day
                </label>
                <input
                  id="exp-in-min"
                  type="range"
                  min="0"
                  max="1440"
                  value={indoorMinutes}
                  onChange={(e) => setIndoorMinutes(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-500"
                />
              </div>
              <div>
                <label htmlFor="exp-out-aqi" className="text-sm text-gray-300">
                  Outdoor AQI: {outdoorAQI}
                </label>
                <input
                  id="exp-out-aqi"
                  type="range"
                  min="0"
                  max="500"
                  value={outdoorAQI}
                  onChange={(e) => setOutdoorAQI(parseInt(e.target.value, 10))}
                  className="w-full accent-orange-500"
                />
              </div>
              <div>
                <label htmlFor="exp-in-aqi" className="text-sm text-gray-300">
                  Indoor AQI: {indoorAQI}
                </label>
                <input
                  id="exp-in-aqi"
                  type="range"
                  min="0"
                  max="300"
                  value={indoorAQI}
                  onChange={(e) => setIndoorAQI(parseInt(e.target.value, 10))}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
                <p className="text-xs text-gray-400 mb-1">Baseline Exposure</p>
                <p className="text-2xl font-bold text-red-400">{breathExposure.toFixed(1)}</p>
                <p className="text-xs text-gray-400">µg PM2.5 inhaled/day</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                <p className="text-xs text-gray-400 mb-1">With VāyuGuard</p>
                <p className="text-2xl font-bold text-emerald-400">{optimizedExposure.toFixed(1)}</p>
                <p className="text-xs text-gray-400">µg PM2.5 inhaled/day</p>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-center">
              <p className="text-3xl font-black text-emerald-400">{reductionPercent}% less</p>
              <p className="text-sm text-gray-300">PM2.5 inhaled by following routine timing &amp; indoor filtration</p>
            </div>
          </section>

          {/* Action Log */}
          <section className="glass-card p-6">
            <h2 className="text-xl font-bold text-white mb-4">📝 Logged Green Actions</h2>

            <form onSubmit={handleAddQuickAction} className="flex gap-2 mb-4">
              <label htmlFor="quick-action" className="sr-only">
                Log a sustainable action
              </label>
              <input
                id="quick-action"
                type="text"
                value={customActionText}
                onChange={(e) => setCustomActionText(e.target.value)}
                placeholder="Log a swap (e.g. Carpooled to school)"
                className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium transition-colors"
              >
                + Add
              </button>
            </form>

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-2">
              {allActions.map((action) => (
                <div
                  key={action.id}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-start justify-between mb-1">
                    <span className="text-sm font-medium text-white">{action.action}</span>
                    <span className="text-emerald-400 text-xs font-bold">+{action.points} pts</span>
                  </div>
                  <div className="flex items-center space-x-3 text-xs text-gray-400">
                    <span>📅 {action.date}</span>
                    <span>💨 -{action.pm25Impact} µg PM2.5</span>
                    {action.co2Impact > 0 && <span>🌱 -{action.co2Impact} kg CO₂</span>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* City-Wide Ripple Effect */}
        <section className="mt-8 glass-card p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-3">🌊 The Community Ripple Effect</h2>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            If 500,000 households in your metro region adopted your exact routine choices this week:
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-white/5">
              <p className="text-4xl font-black text-cyan-400">{formatNumber(totalPM25 * 500000)}</p>
              <p className="text-sm text-gray-300 mt-1">µg PM2.5 exposure prevented</p>
            </div>
            <div className="p-6 rounded-xl bg-white/5">
              <p className="text-4xl font-black text-emerald-400">{formatNumber(totalCO2 * 500000)}</p>
              <p className="text-sm text-gray-300 mt-1">kg CO₂ saved collectively</p>
            </div>
            <div className="p-6 rounded-xl bg-white/5">
              <p className="text-4xl font-black text-green-400">{formatNumber((totalCO2 * 500000) / (22 / 365))}</p>
              <p className="text-sm text-gray-300 mt-1">tree-days of carbon absorption</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
