'use client';

import React, { useState, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import BreathExposureCalculator from '@/components/impact/BreathExposureCalculator';
import ActionLogPanel from '@/components/impact/ActionLogPanel';
import { getImpactComparison } from '@/lib/impact-calculator';
import { formatNumber } from '@/lib/utils';
import { useApp } from '@/context/AppContext';

const BASELINE_ACTIONS = [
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
  const [exposureParams, setExposureParams] = useState({
    outdoorMinutes: 60,
    indoorMinutes: 900,
    outdoorAQI: 250,
    indoorAQI: 80,
  });

  const allActions = useMemo(() => [...impactActions, ...BASELINE_ACTIONS], [impactActions]);
  const totalPM25 = useMemo(() => allActions.reduce((acc, a) => acc + a.pm25Impact, 0), [allActions]);
  const totalCO2 = useMemo(() => allActions.reduce((acc, a) => acc + a.co2Impact, 0), [allActions]);
  const totalPoints = useMemo(() => allActions.reduce((acc, a) => acc + a.points, 0), [allActions]);
  const comparisons = useMemo(() => getImpactComparison(totalPM25, totalCO2), [totalPM25, totalCO2]);

  function handleAddQuickAction(actionText: string) {
    addImpactAction({
      id: `${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      action: actionText,
      category: 'routine',
      pm25Impact: 25,
      co2Impact: 1.2,
      points: 15,
    });
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <main id="main-content" className="pt-20 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">
            <span aria-hidden="true">📊 </span>Impact Dashboard
          </h1>
          <p className="text-gray-300">
            Quantify your daily PM2.5 lung exposure, track carbon savings, and visualize the community ripple effect.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <div className="glass-card p-6 text-center">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center mb-3">
              <span className="text-3xl font-black text-white">{totalPoints}</span>
            </div>
            <p className="text-lg font-bold text-white">Karma Points</p>
            <p className="text-xs text-gray-400">
              <span aria-hidden="true">🔥 </span>
              {allActions.length} verified actions
            </p>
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
            <h2 className="text-lg font-semibold mb-4">
              <span aria-hidden="true">🔄 </span>Your Impact Translated
            </h2>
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
          <BreathExposureCalculator
            {...exposureParams}
            onChange={(field, value) => setExposureParams((prev) => ({ ...prev, [field]: value }))}
          />
          <ActionLogPanel actions={allActions} onAddAction={handleAddQuickAction} />
        </div>

        <section className="mt-8 glass-card p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-3">
            <span aria-hidden="true">🌊 </span>The Community Ripple Effect
          </h2>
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
