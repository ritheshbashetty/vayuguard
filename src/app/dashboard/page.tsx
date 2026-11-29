'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import AirParticles from '@/components/shared/AirParticles';
import FormattedText from '@/components/shared/FormattedText';
import { getAQILevel, getAQIGradient, getAQIColor, getTimeOfDay } from '@/lib/utils';
import { HEALTH_TIPS_BY_AQI, DEMO_CITIES } from '@/lib/constants';
import { AQIData, AQILevel } from '@/types';
import { useApp } from '@/context/AppContext';
import { useGeolocation } from '@/hooks/useGeolocation';

interface RecommendationItem {
  title: string;
  description: string;
  category: 'routine' | 'indoor' | 'transport' | 'energy' | 'food' | 'community';
  pm25Reduction: number;
  co2Reduction: number;
  healthBenefit: string;
  costSaving: number;
  difficulty: string;
  impactExplanation?: string;
}

interface RiskAssessment {
  vulnerabilityScore: number;
  riskLabel: string;
  effectiveAQI: number;
  vulnerableGroups: string[];
  maskRecommendation: string;
  outdoorWindow: string;
}

export default function DashboardPage() {
  const { selectedCity, setSelectedCity, addImpactAction } = useApp();
  const geo = useGeolocation();

  const [customCityInput, setCustomCityInput] = useState('');
  const [familyInput, setFamilyInput] = useState('2 adults, 1 child (age 8, mild asthma)');
  const [aqiData, setAqiData] = useState<AQIData | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatMessages, setChatMessages] = useState<Array<{ role: string; content: string; source?: string }>>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [riskAssessment, setRiskAssessment] = useState<RiskAssessment | null>(null);
  const [recsLoading, setRecsLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loggedTitles, setLoggedTitles] = useState<Record<string, boolean>>({});
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fetchRecommendations = useCallback(
    async (aqi: number, cityName: string, familyStr: string) => {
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
    },
    []
  );

  const fetchAQI = useCallback(
    async (cityName: string, coords?: { lat: number; lng: number }) => {
      setLoading(true);
      try {
        const url = coords
          ? `/api/aqi?lat=${coords.lat}&lng=${coords.lng}`
          : `/api/aqi?city=${encodeURIComponent(cityName)}`;
        const res = await fetch(url);
        const json = await res.json();
        setAqiData(json.data);
        setIsDemoMode(Boolean(json.demo));
        if (json.data) {
          await fetchRecommendations(json.data.aqi, json.data.city || cityName, familyInput);
        }
      } catch {
        setAqiData(null);
      }
      setLoading(false);
    },
    [familyInput, fetchRecommendations]
  );

  useEffect(() => {
    fetchAQI(selectedCity);
  }, [selectedCity, fetchAQI]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  function handleCustomCitySubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = customCityInput.trim();
    if (!cleaned) return;
    setSelectedCity(cleaned.toLowerCase());
    setCustomCityInput('');
  }

  function handleUseMyLocation() {
    if (geo.latitude !== null && geo.longitude !== null) {
      fetchAQI(geo.city || selectedCity, { lat: geo.latitude, lng: geo.longitude });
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

  function handleLogAction(rec: RecommendationItem) {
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
              <p className="text-sm text-gray-400">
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
                className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium transition-colors"
              >
                Check City
              </button>
              {geo.latitude !== null && geo.longitude !== null && (
                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/10 text-gray-200 text-sm transition-colors"
                >
                  📍 Use GPS
                </button>
              )}
            </form>
          </div>

          {/* City Quick Selector */}
          <div className="flex flex-wrap items-center gap-2 mb-6" role="group" aria-label="Quick city selection">
            <span className="text-gray-400 text-sm mr-1">Cities:</span>
            {DEMO_CITIES.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setSelectedCity(c.name.toLowerCase())}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  selectedCity === c.name.toLowerCase()
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-transparent'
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

          {/* Household Context Strip */}
          <div className="glass-card p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1">
              <label htmlFor="family-context" className="block text-xs uppercase tracking-wider text-gray-400 mb-1">
                Household Context (adjusts sensitivity &amp; recommendations)
              </label>
              <div className="flex gap-2">
                <input
                  id="family-context"
                  type="text"
                  value={familyInput}
                  onChange={(e) => setFamilyInput(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
                <button
                  type="button"
                  onClick={() => aqiData && fetchRecommendations(aqiData.aqi, aqiData.city, familyInput)}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30 transition-colors"
                >
                  Recalculate Risk
                </button>
              </div>
            </div>
            {riskAssessment && (
              <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-white/10 pt-3 md:pt-0 md:pl-4">
                <div>
                  <p className="text-xs text-gray-400">Family Risk Rating</p>
                  <p className="text-sm font-bold text-amber-300">
                    {riskAssessment.riskLabel} ({riskAssessment.vulnerabilityScore}×)
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Effective AQI</p>
                  <p className="text-lg font-black text-rose-400">{riskAssessment.effectiveAQI}</p>
                </div>
              </div>
            )}
          </div>

          {/* Main Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column — AQI Display + Pollutants + Health Tips */}
            <div className="space-y-6">
              <section className="glass-card p-8 text-center relative overflow-hidden" aria-live="polite">
                {loading ? (
                  <div className="animate-pulse space-y-4">
                    <div className="w-32 h-32 rounded-full bg-white/10 mx-auto" />
                    <div className="h-6 bg-white/10 rounded w-32 mx-auto" />
                  </div>
                ) : aqiData ? (
                  <>
                    <div className="relative mx-auto w-40 h-40 mb-6">
                      <div
                        className={`w-full h-full rounded-full bg-gradient-to-br ${getAQIGradient(aqiData.aqi)} flex items-center justify-center shadow-2xl`}
                      >
                        <div className="bg-[#0a0a0a] rounded-full w-28 h-28 flex flex-col items-center justify-center">
                          <span className="text-4xl font-black" style={{ color: getAQIColor(aqiData.aqi) }}>
                            {aqiData.aqi}
                          </span>
                          <span className="text-xs text-gray-400 mt-1">AQI</span>
                        </div>
                      </div>
                      <div
                        aria-hidden="true"
                        className="pulse-ring motion-reduce:hidden"
                        style={{ border: `2px solid ${getAQIColor(aqiData.aqi)}40` }}
                      />
                    </div>
                    <h2 className="text-xl font-bold text-white">{aqiData.city}</h2>
                    <p className="text-sm font-medium mt-1" style={{ color: aqiLevel?.color }}>
                      <span aria-hidden="true">{aqiLevel?.emoji} </span>
                      {aqiLevel?.label}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      PM2.5: {aqiData.iaqi.pm25?.v?.toFixed(1) || 'N/A'} µg/m³ • Updated:{' '}
                      {new Date(aqiData.time).toLocaleTimeString()}
                    </p>
                    {riskAssessment && (
                      <p className="text-xs text-emerald-300 mt-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2">
                        😷 {riskAssessment.maskRecommendation}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-gray-400">Unable to fetch AQI data</p>
                )}
              </section>

              {aqiData && (
                <section className="glass-card p-6">
                  <h3 className="text-lg font-semibold mb-4">Pollutant Breakdown</h3>
                  <div className="space-y-3">
                    {[
                      { name: 'PM2.5', value: aqiData.iaqi.pm25?.v, unit: 'µg/m³', limit: 15 },
                      { name: 'PM10', value: aqiData.iaqi.pm10?.v, unit: 'µg/m³', limit: 45 },
                      { name: 'NO₂', value: aqiData.iaqi.no2?.v, unit: 'ppb', limit: 25 },
                      { name: 'O₃', value: aqiData.iaqi.o3?.v, unit: 'ppb', limit: 60 },
                      { name: 'CO', value: aqiData.iaqi.co?.v, unit: 'ppm', limit: 10 },
                    ]
                      .filter((p) => p.value != null)
                      .map((pollutant) => (
                        <div key={pollutant.name}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-300">{pollutant.name}</span>
                            <span className={pollutant.value! > pollutant.limit ? 'text-red-400' : 'text-emerald-400'}>
                              {pollutant.value?.toFixed(1)} {pollutant.unit}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-700 ${
                                pollutant.value! > pollutant.limit * 2
                                  ? 'bg-red-500'
                                  : pollutant.value! > pollutant.limit
                                    ? 'bg-orange-500'
                                    : 'bg-emerald-500'
                              }`}
                              style={{ width: `${Math.min((pollutant.value! / (pollutant.limit * 3)) * 100, 100)}%` }}
                            />
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">
                            WHO 24h limit: {pollutant.limit} {pollutant.unit}
                          </p>
                        </div>
                      ))}
                  </div>
                </section>
              )}

              {healthTips.length > 0 && (
                <section className="glass-card p-6">
                  <h3 className="text-lg font-semibold mb-4" style={{ color: aqiLevel?.color }}>
                    {aqiLevel?.emoji} Health Advisory
                  </h3>
                  <ul className="space-y-2">
                    {healthTips.map((tip, i) => (
                      <li key={i} className="flex items-start space-x-2 text-sm text-gray-300">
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

            {/* Center Column — AI Chat + Forecast */}
            <div className="space-y-6">
              <section className="glass-card flex flex-col" style={{ height: '600px' }} aria-label="VāyuGuard AI Chat">
                <div className="p-4 border-b border-white/10 flex items-center space-x-2">
                  <div
                    aria-hidden="true"
                    className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-sm"
                  >
                    🤖
                  </div>
                  <div>
                    <h2 className="font-semibold text-white text-sm">VāyuGuard AI Assistant</h2>
                    <p className="text-xs text-gray-400">Context-aware of {aqiData?.city || selectedCity} AQI</p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4" aria-live="polite">
                  {chatMessages.length === 0 && (
                    <div className="text-center py-8 space-y-4">
                      <p aria-hidden="true" className="text-3xl">
                        🛡️
                      </p>
                      <p className="text-gray-300 text-sm">
                        Ask anything about protecting your kids, indoor air hacks, or low-emission swaps!
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {[
                          'How can I protect my kids from smog?',
                          'Best indoor plants for air purification?',
                          'Should I exercise outdoors today?',
                          'How to reduce my household emissions?',
                        ].map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => setChatInput(suggestion)}
                            className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10 hover:text-white transition-all"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm ${
                          msg.role === 'user'
                            ? 'bg-emerald-500/20 text-emerald-100 border border-emerald-500/25'
                            : 'bg-white/5 text-gray-200 border border-white/10'
                        }`}
                      >
                        {msg.role === 'assistant' ? (
                          <>
                            <FormattedText text={msg.content} />
                            {msg.source && (
                              <p className="text-[10px] text-gray-500 mt-2">
                                Engine: {msg.source === 'gemini' ? 'Google Gemini AI' : 'VāyuGuard Risk Engine'}
                              </p>
                            )}
                          </>
                        ) : (
                          <p>{msg.content}</p>
                        )}
                      </div>
                    </div>
                  ))}

                  {chatLoading && (
                    <div className="flex justify-start" role="status" aria-label="AI is generating response">
                      <div className="bg-white/5 rounded-2xl px-4 py-3 border border-white/10">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <form onSubmit={handleChat} className="p-4 border-t border-white/10">
                  <div className="flex space-x-2">
                    <label htmlFor="ai-chat-input" className="sr-only">
                      Ask VāyuGuard AI
                    </label>
                    <input
                      id="ai-chat-input"
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask about smog safety, indoor air, or routines..."
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-emerald-500/50"
                      disabled={chatLoading}
                    />
                    <button
                      type="submit"
                      disabled={chatLoading || !chatInput.trim()}
                      className="px-4 py-3 rounded-xl bg-emerald-500 text-white font-medium text-sm hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      Send
                    </button>
                  </div>
                </form>
              </section>

              {aqiData?.forecast?.daily?.pm25 && (
                <section className="glass-card p-6">
                  <h3 className="text-lg font-semibold mb-4">📅 7-Day PM2.5 Forecast</h3>
                  <div className="space-y-2">
                    {aqiData.forecast.daily.pm25.slice(0, 7).map((day, i) => {
                      const level = getAQILevel(day.avg);
                      return (
                        <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                          <span className="text-sm text-gray-300 w-28">
                            {new Date(day.day).toLocaleDateString('en', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                          <div className="flex-1 mx-3">
                            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${Math.min((day.avg / 400) * 100, 100)}%`,
                                  backgroundColor: level.color,
                                }}
                              />
                            </div>
                          </div>
                          <div className="flex items-center space-x-2 w-20 justify-end">
                            <span className="text-sm font-medium" style={{ color: level.color }}>
                              {day.avg}
                            </span>
                            <span aria-hidden="true" className="text-xs">
                              {level.emoji}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            {/* Right Column — Quantified Recommendations */}
            <div className="space-y-6">
              <section className="glass-card p-6">
                <h2 className="text-lg font-semibold mb-1">🎯 High-Impact Actions</h2>
                <p className="text-xs text-gray-400 mb-4">
                  Tailored for {aqiData?.city || selectedCity} · Click &ldquo;Log Action&rdquo; to credit your Impact tracker
                </p>

                {recsLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="animate-pulse space-y-2 p-4 bg-white/5 rounded-xl">
                        <div className="h-4 bg-white/10 rounded w-3/4" />
                        <div className="h-3 bg-white/10 rounded w-full" />
                        <div className="h-3 bg-white/10 rounded w-1/2" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recommendations.slice(0, 6).map((rec, i) => {
                      const isLogged = Boolean(loggedTitles[rec.title]);
                      return (
                        <article
                          key={i}
                          className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                        >
                          <div className="flex items-start justify-between mb-2 gap-2">
                            <h3 className="text-sm font-semibold text-white">{rec.title}</h3>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs flex-shrink-0 ${
                                rec.difficulty === 'easy'
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : rec.difficulty === 'medium'
                                    ? 'bg-amber-500/15 text-amber-300'
                                    : 'bg-red-500/15 text-red-300'
                              }`}
                            >
                              {rec.difficulty}
                            </span>
                          </div>
                          <p className="text-xs text-gray-300 mb-3">{rec.description}</p>
                          <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                            <div className="flex items-center space-x-1">
                              <span aria-hidden="true" className="text-cyan-400">
                                💨
                              </span>
                              <span className="text-gray-300">
                                PM2.5: -{typeof rec.pm25Reduction === 'number' ? rec.pm25Reduction.toFixed(0) : rec.pm25Reduction} µg
                              </span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <span aria-hidden="true" className="text-green-400">
                                🌱
                              </span>
                              <span className="text-gray-300">
                                CO₂: -{typeof rec.co2Reduction === 'number' ? rec.co2Reduction.toFixed(1) : rec.co2Reduction} kg/mo
                              </span>
                            </div>
                          </div>
                          {rec.impactExplanation && (
                            <p className="text-xs text-emerald-300/90 mt-2 border-t border-white/10 pt-2">
                              💡 {rec.impactExplanation}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={() => handleLogAction(rec)}
                            disabled={isLogged}
                            className={`mt-3 w-full py-1.5 rounded-lg text-xs font-semibold transition-all ${
                              isLogged
                                ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                                : 'bg-white/10 hover:bg-emerald-500 text-white'
                            }`}
                          >
                            {isLogged ? '✓ Logged to Impact (+15 Karma)' : '+ Log This Action'}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="glass-card p-6">
                <h3 className="text-lg font-semibold mb-4">⚡ Explore Modules</h3>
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
                      className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-emerald-500/30 transition-all text-center"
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
