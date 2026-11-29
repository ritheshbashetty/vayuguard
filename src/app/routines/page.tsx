'use client';

import React, { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import FormattedText from '@/components/shared/FormattedText';
import { DEMO_CITIES, SUSTAINABLE_ALTERNATIVES } from '@/lib/constants';
import { assessFamilyRisk } from '@/lib/decision-engine';

export default function RoutinesPage() {
  const [city, setCity] = useState('delhi');
  const [aqi, setAqi] = useState(250);
  const [lifestyle, setLifestyle] = useState('working professional');
  const [familyMembers, setFamilyMembers] = useState('2 adults, 1 child (age 8), 1 elderly (age 65)');
  const [routine, setRoutine] = useState('');
  const [engineSource, setEngineSource] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAlternatives, setShowAlternatives] = useState(true);

  const liveRisk = assessFamilyRisk(
    aqi,
    familyMembers.split(',').map((s) => s.trim()).filter(Boolean)
  );

  async function generateRoutine() {
    setLoading(true);
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'routine',
          prompt: '',
          context: {
            aqi,
            city,
            lifestyle,
            familyMembers: familyMembers.split(',').map((s) => s.trim()).filter(Boolean),
          },
        }),
      });
      const json = await res.json();
      setRoutine(json.response || json.error || 'Unable to generate routine.');
      setEngineSource(json.source || '');
    } catch {
      setRoutine('Unable to reach service right now.');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <main id="main-content" className="pt-20 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">🔄 Green Routine Builder</h1>
          <p className="text-gray-300">
            Generate an hour-by-hour low-emission daily routine calibrated to your local AQI, household vulnerability, and lifestyle.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Configuration Panel */}
          <section className="glass-card p-6 space-y-6 h-fit" aria-label="Household profile configuration">
            <h2 className="text-lg font-semibold text-white">Configure Household Profile</h2>

            <div>
              <label htmlFor="routine-city" className="block text-sm text-gray-300 mb-2">
                City
              </label>
              <select
                id="routine-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-400"
              >
                {DEMO_CITIES.map((c) => (
                  <option key={c.name} value={c.name.toLowerCase()} className="bg-gray-900">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="routine-aqi" className="block text-sm text-gray-300 mb-2">
                Current AQI: <span className="text-white font-semibold">{aqi}</span>
              </label>
              <input
                id="routine-aqi"
                type="range"
                min="0"
                max="500"
                value={aqi}
                onChange={(e) => setAqi(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-500"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Good (0)</span>
                <span>Hazardous (500)</span>
              </div>
            </div>

            <div>
              <label htmlFor="routine-lifestyle" className="block text-sm text-gray-300 mb-2">
                Primary Lifestyle
              </label>
              <select
                id="routine-lifestyle"
                value={lifestyle}
                onChange={(e) => setLifestyle(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-400"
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
              <label htmlFor="routine-family" className="block text-sm text-gray-300 mb-2">
                Family Members &amp; Sensitivities
              </label>
              <textarea
                id="routine-family"
                value={familyMembers}
                onChange={(e) => setFamilyMembers(e.target.value)}
                rows={3}
                className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-400 resize-none"
                placeholder="e.g., 2 adults, 1 child (age 5, asthma), 1 elderly (age 70)"
              />
            </div>

            {/* Live Vulnerability Preview */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Vulnerability Multiplier</span>
                <span className="text-amber-300 font-semibold">{liveRisk.vulnerabilityScore}×</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Effective Household AQI</span>
                <span className="text-rose-400 font-bold">{liveRisk.effectiveAQI} ({liveRisk.riskLabel})</span>
              </div>
              <p className="text-xs text-emerald-300 pt-1">{liveRisk.maskRecommendation}</p>
            </div>

            <button
              type="button"
              onClick={generateRoutine}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold hover:shadow-lg hover:shadow-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Generating Routine...' : '🤖 Generate My Green Routine'}
            </button>
          </section>

          {/* Routine Output & Sustainable Swaps */}
          <div className="lg:col-span-2 space-y-6">
            {routine ? (
              <section className="glass-card p-6" aria-live="polite">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-white">Your Personalized Green Routine</h2>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 text-xs">
                    {engineSource === 'gemini' ? 'Google Gemini AI' : 'VāyuGuard Risk Engine'}
                  </span>
                </div>
                <FormattedText text={routine} />
              </section>
            ) : (
              <section className="glass-card p-12 text-center">
                <span aria-hidden="true" className="text-6xl block mb-4">
                  🌿
                </span>
                <h2 className="text-xl font-semibold text-white mb-2">Build Your Green Routine</h2>
                <p className="text-gray-300 text-sm max-w-md mx-auto">
                  Adjust your city, AQI, and family sensitivities on the left, then click Generate to receive an hour-by-hour protection &amp; low-emission schedule.
                </p>
              </section>
            )}

            <section className="glass-card p-6">
              <button
                type="button"
                aria-expanded={showAlternatives}
                onClick={() => setShowAlternatives(!showAlternatives)}
                className="w-full flex items-center justify-between text-left"
              >
                <h2 className="text-lg font-semibold text-white">♻️ Quick Swap Guide — Direct Impact of Daily Choices</h2>
                <span aria-hidden="true" className="text-gray-400">
                  {showAlternatives ? '▲' : '▼'}
                </span>
              </button>

              {showAlternatives && (
                <div className="mt-4 grid md:grid-cols-2 gap-3">
                  {SUSTAINABLE_ALTERNATIVES.map((alt, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <span className="text-red-400 text-xs line-through">{alt.current}</span>
                        <span aria-hidden="true" className="text-gray-500 text-xs">
                          →
                        </span>
                        <span className="text-emerald-300 text-sm font-medium">{alt.alternative}</span>
                      </div>
                      <div className="flex space-x-4 text-xs text-gray-400">
                        <span>CO₂: -{alt.co2Reduction} kg/day</span>
                        <span>PM2.5: -{alt.pm25Reduction}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
