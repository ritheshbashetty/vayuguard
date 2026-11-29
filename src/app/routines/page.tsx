'use client';

import React, { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import FormattedText from '@/components/shared/FormattedText';
import RoutineConfigurator from '@/components/routines/RoutineConfigurator';
import SustainableAlternativesExplorer from '@/components/routines/SustainableAlternativesExplorer';
import QuickSwapGuide from '@/components/routines/QuickSwapGuide';
import { assessFamilyRisk } from '@/lib/decision-engine';
import { useApp } from '@/context/AppContext';

export default function RoutinesPage() {
  const { selectedCity, aqiData } = useApp();
  const [city, setCity] = useState(selectedCity || 'delhi');
  const [aqi, setAqi] = useState(aqiData?.aqi ?? 250);
  const [lifestyle, setLifestyle] = useState('working professional');
  const [familyMembers, setFamilyMembers] = useState('2 adults, 1 child (age 8), 1 elderly (age 65)');
  const [routine, setRoutine] = useState('');
  const [engineSource, setEngineSource] = useState('');
  const [loading, setLoading] = useState(false);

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
          <h1 className="text-3xl font-bold gradient-text mb-2">
            <span aria-hidden="true">🔄 </span>Green Routine Builder
          </h1>
          <p className="text-gray-300">
            Generate an hour-by-hour low-emission daily routine calibrated to your local AQI, household vulnerability, and lifestyle.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <RoutineConfigurator
            city={city}
            aqi={aqi}
            lifestyle={lifestyle}
            familyMembers={familyMembers}
            liveRisk={liveRisk}
            loading={loading}
            onCityChange={setCity}
            onAqiChange={setAqi}
            onLifestyleChange={setLifestyle}
            onFamilyChange={setFamilyMembers}
            onGenerate={generateRoutine}
          />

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

            <SustainableAlternativesExplorer city={city} aqi={aqi} />
            <QuickSwapGuide />
          </div>
        </div>
      </main>
    </div>
  );
}
