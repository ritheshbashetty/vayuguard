'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import AirParticles from '@/components/shared/AirParticles';
import AQIGaugeCard from '@/components/dashboard/AQIGaugeCard';
import PollutantBreakdown from '@/components/dashboard/PollutantBreakdown';
import HouseholdRiskBar from '@/components/dashboard/HouseholdRiskBar';
import AIChatPanel, { type DashboardChatMessage } from '@/components/dashboard/AIChatPanel';
import ForecastPanel from '@/components/dashboard/ForecastPanel';
import RecommendationsPanel from '@/components/dashboard/RecommendationsPanel';
import { getAQILevel, getTimeOfDay } from '@/lib/utils';
import { HEALTH_TIPS_BY_AQI, DEMO_CITIES } from '@/lib/constants';
import type { ActionRecommendation, AQILevel, FamilyRiskAssessment } from '@/types';
import { useApp } from '@/context/AppContext';
import { useGeolocation } from '@/hooks/useGeolocation';

export default function DashboardPage() {
  const { aqiData, setAQIData, selectedCity, setSelectedCity, addImpactAction } = useApp();
  const geo = useGeolocation();

  const [customCityInput, setCustomCityInput] = useState('');
  const [familyInput, setFamilyInput] = useState('2 adults, 1 child (age 8, mild asthma)');
  const familyInputRef = useRef(familyInput);

  const [loading, setLoading] = useState(true);
  const [chatMessages, setChatMessages] = useState<DashboardChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<ActionRecommendation[]>([]);
  const [riskAssessment, setRiskAssessment] = useState<FamilyRiskAssessment | null>(null);
  const [recsLoading, setRecsLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loggedTitles, setLoggedTitles] = useState<Record<string, boolean>>({});

  useEffect(() => {
    familyInputRef.current = familyInput;
  }, [familyInput]);

  const fetchRecommendations = useCallback(async (aqi: number, cityName: string, familyStr: string) => {
    setRecsLoading(true);
    try {
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aqi,
          city: cityName,
          familyMembers: familyStr.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      const json = await res.json();
      setRecommendations(json.recommendations || []);
      setRiskAssessment(json.riskAssessment || null);
    } catch {
      setRecommendations([]);
    }
    setRecsLoading(false);
  }, []);

  const loadTelemetry = useCallback(
    async (cityName: string, coords?: { lat: number; lng: number }) => {
      try {
        const url = coords
          ? `/api/aqi?lat=${coords.lat}&lng=${coords.lng}`
          : `/api/aqi?city=${encodeURIComponent(cityName)}`;
        const res = await fetch(url);
        const json = await res.json();
        setAQIData(json.data);
        setIsDemoMode(Boolean(json.demo));
        if (json.data) {
          await fetchRecommendations(json.data.aqi, json.data.city || cityName, familyInputRef.current);
        }
      } catch {
        setAQIData(null);
      }
      setLoading(false);
    },
    [fetchRecommendations, setAQIData]
  );

  useEffect(() => {
    let active = true;
    const url = `/api/aqi?city=${encodeURIComponent(selectedCity)}`;
    fetch(url)
      .then((res) => res.json())
      .then(async (json) => {
        if (!active) return;
        setAQIData(json.data);
        setIsDemoMode(Boolean(json.demo));
        if (json.data) {
          await fetchRecommendations(json.data.aqi, json.data.city || selectedCity, familyInputRef.current);
        }
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) {
          setAQIData(null);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [selectedCity, fetchRecommendations, setAQIData]);

  function handleSelectCity(cityName: string) {
    setLoading(true);
    setSelectedCity(cityName);
  }

  function handleCustomCitySubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = customCityInput.trim();
    if (!cleaned) return;
    setLoading(true);
    setSelectedCity(cleaned.toLowerCase());
    setCustomCityInput('');
  }

  function handleUseMyLocation() {
    if (geo.latitude !== null && geo.longitude !== null) {
      setLoading(true);
      void loadTelemetry(geo.city || selectedCity, { lat: geo.latitude, lng: geo.longitude });
    }
  }

  async function handleChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMsg = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'chat',
          prompt: userMsg,
          context: {
            aqi: aqiData?.aqi ?? 180,
            city: aqiData?.city || selectedCity,
            timeOfDay: getTimeOfDay(),
          },
        }),
      });
      const json = await res.json();
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: json.response || json.error || 'Unable to get a response.',
          source: json.source,
        },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, the AI service is temporarily unavailable.' },
      ]);
    }
    setChatLoading(false);
  }

  function handleLogAction(rec: ActionRecommendation) {
    addImpactAction({
      id: `${Date.now()}-${rec.title}`,
      date: new Date().toISOString().split('T')[0],
      action: rec.title,
      category: rec.category || 'routine',
      pm25Impact: Number(rec.pm25Reduction) || 20,
      co2Impact: Number(rec.co2Reduction) || 0.5,
      points: 15,
    });
    setLoggedTitles((prev) => ({ ...prev, [rec.title]: true }));
  }

  const aqiLevel = aqiData ? getAQILevel(aqiData.aqi) : null;
  const healthTips = aqiLevel ? HEALTH_TIPS_BY_AQI[aqiLevel.level as AQILevel] || [] : [];

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <main id="main-content" className="relative pt-20 pb-12">
        {aqiData && <AirParticles aqi={aqiData.aqi} />}

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold gradient-text">Air Quality Command Center</h1>
              <p className="text-sm text-gray-300">
                Real-time pollution telemetry, family vulnerability scoring, and personalized AI action plans.
              </p>
            </div>

            <form onSubmit={handleCustomCitySubmit} className="flex flex-wrap items-center gap-2">
              <label htmlFor="city-search" className="sr-only">
                Search any city
              </label>
              <input
                id="city-search"
                type="text"
                value={customCityInput}
                onChange={(e) => setCustomCityInput(e.target.value)}
                placeholder="Search any city (e.g. Lahore, London)"
                className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                Check City
              </button>
              {geo.latitude !== null && geo.longitude !== null && (
                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/10 text-gray-200 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <span aria-hidden="true">📍 </span>Use GPS
                </button>
              )}
            </form>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-6" role="group" aria-label="Quick city selection">
            <span className="text-gray-300 text-sm mr-1">Cities:</span>
            {DEMO_CITIES.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => handleSelectCity(c.name.toLowerCase())}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  selectedCity === c.name.toLowerCase()
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-white/5 text-gray-200 hover:bg-white/10 border border-transparent'
                }`}
              >
                {c.name}
              </button>
            ))}
            {isDemoMode ? (
              <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs">
                Offline/Demo Telemetry
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs">
                ● Live Telemetry
              </span>
            )}
          </div>

          <HouseholdRiskBar
            familyInput={familyInput}
            riskAssessment={riskAssessment}
            onFamilyChange={setFamilyInput}
            onRecalculate={() => aqiData && fetchRecommendations(aqiData.aqi, aqiData.city, familyInput)}
          />

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="space-y-6">
              <AQIGaugeCard
                aqiData={aqiData}
                aqiLevel={aqiLevel}
                riskAssessment={riskAssessment}
                loading={loading}
              />

              {aqiData && <PollutantBreakdown aqiData={aqiData} />}

              {healthTips.length > 0 && (
                <section className="glass-card p-6">
                  <h2 className="text-lg font-semibold mb-4" style={{ color: aqiLevel?.color }}>
                    <span aria-hidden="true">{aqiLevel?.emoji} </span>Health Advisory
                  </h2>
                  <ul className="space-y-2">
                    {healthTips.map((tip, i) => (
                      <li key={i} className="flex items-start space-x-2 text-sm text-gray-200">
                        <span aria-hidden="true" className="text-emerald-400 mt-0.5">
                          •
                        </span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <div className="space-y-6">
              <AIChatPanel
                cityLabel={aqiData?.city || selectedCity}
                messages={chatMessages}
                chatInput={chatInput}
                loading={chatLoading}
                onInputChange={setChatInput}
                onSubmit={handleChat}
              />
              {aqiData?.forecast?.daily?.pm25 && <ForecastPanel days={aqiData.forecast.daily.pm25} />}
            </div>

            <div className="space-y-6">
              <RecommendationsPanel
                cityLabel={aqiData?.city || selectedCity}
                recommendations={recommendations}
                loading={recsLoading}
                loggedTitles={loggedTitles}
                onLogAction={handleLogAction}
              />

              <section className="glass-card p-6">
                <h2 className="text-lg font-semibold mb-4">
                  <span aria-hidden="true">⚡ </span>Explore Modules
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Green Routine', icon: '🔄', href: '/routines' },
                    { label: 'Indoor Lab', icon: '🏡', href: '/indoor' },
                    { label: 'Impact Tracker', icon: '📊', href: '/impact' },
                    { label: 'Community', icon: '👥', href: '/community' },
                  ].map((action) => (
                    <Link
                      key={action.label}
                      href={action.href}
                      className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-emerald-500/30 transition-all text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      <span aria-hidden="true" className="text-2xl block mb-1">
                        {action.icon}
                      </span>
                      <span className="text-xs text-gray-200">{action.label}</span>
                    </Link>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
