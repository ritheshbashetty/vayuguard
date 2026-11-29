'use client';

import React, { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import FormattedText from '@/components/shared/FormattedText';
import { INDOOR_HACKS } from '@/lib/constants';

export default function IndoorPage() {
  const [selectedRoom, setSelectedRoom] = useState('all');
  const [expandedHack, setExpandedHack] = useState<string | null>('1');
  const [aiAdvice, setAiAdvice] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [roomAQI, setRoomAQI] = useState(180);
  const [budget, setBudget] = useState('low');

  const rooms = [
    { id: 'all', name: 'All Rooms', icon: '🏠' },
    { id: 'bedroom', name: 'Bedroom', icon: '🛏️' },
    { id: 'living', name: 'Living Room', icon: '🛋️' },
    { id: 'kitchen', name: 'Kitchen', icon: '🍳' },
    { id: 'office', name: 'Home Office', icon: '💻' },
  ];

  const filteredHacks =
    selectedRoom === 'all'
      ? INDOOR_HACKS
      : INDOOR_HACKS.filter((h) => (h.roomType as readonly string[]).includes(selectedRoom));

  async function getAIAdvice() {
    setAiLoading(true);
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'indoor',
          prompt: '',
          context: {
            roomType: selectedRoom === 'all' ? 'entire home' : selectedRoom,
            aqi: roomAQI,
            budget,
            existingSetup: 'basic ventilation, no air purifier',
          },
        }),
      });
      const json = await res.json();
      setAiAdvice(json.response || json.error || 'Unable to generate advice.');
    } catch {
      setAiAdvice('Unable to reach service right now.');
    }
    setAiLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <main id="main-content" className="pt-20 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">🏡 Indoor Air Quality Lab</h1>
          <p className="text-gray-300">
            Science-backed DIY air purification hacks with room-by-room PM2.5 reduction ratings and step-by-step instructions.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 mb-8" role="group" aria-label="Filter hacks by room">
          {rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => setSelectedRoom(room.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                selectedRoom === room.id
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-transparent'
              }`}
            >
              <span aria-hidden="true" className="mr-1.5">
                {room.icon}
              </span>
              {room.name}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {filteredHacks.map((hack) => {
              const isExpanded = expandedHack === hack.id;
              return (
                <article key={hack.id} className="glass-card overflow-hidden transition-all duration-300">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedHack(isExpanded ? null : hack.id)}
                    className="w-full p-6 text-left"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h2 className="text-lg font-semibold text-white">{hack.title}</h2>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs ${
                              hack.cost === 'free'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : hack.cost === 'low'
                                  ? 'bg-blue-500/15 text-blue-300'
                                  : 'bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {hack.cost === 'free' ? '🆓 Free' : hack.cost === 'low' ? '💰 Low Cost' : '💰💰 Medium'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300">{hack.description}</p>
                      </div>
                      <div className="flex flex-col items-end ml-4">
                        <div className="text-right mb-2">
                          <span className="text-2xl font-bold text-emerald-400">{hack.pm25ReductionPercent}%</span>
                          <p className="text-xs text-gray-400">PM2.5 Reduction</p>
                        </div>
                        <span aria-hidden="true" className="text-gray-400">
                          {isExpanded ? '▲' : '▼'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
                          style={{ width: `${hack.effectiveness}%` }}
                        />
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-6 pb-6 space-y-4 border-t border-white/10 pt-4">
                      {hack.materials.length > 0 && (
                        <div>
                          <h3 className="text-sm font-semibold text-white mb-2">🛠️ Materials Needed</h3>
                          <div className="flex flex-wrap gap-2">
                            {hack.materials.map((mat, i) => (
                              <span key={i} className="px-3 py-1 rounded-lg bg-white/5 text-xs text-gray-200">
                                {mat}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div>
                        <h3 className="text-sm font-semibold text-white mb-2">📋 Implementation Steps</h3>
                        <ol className="space-y-2">
                          {hack.steps.map((step, i) => (
                            <li key={i} className="flex items-start space-x-3 text-sm text-gray-200">
                              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-xs font-bold">
                                {i + 1}
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                        <h3 className="text-sm font-semibold text-emerald-400 mb-1">🔬 The Science Behind It</h3>
                        <p className="text-sm text-gray-200">{hack.scienceBehind}</p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <aside className="space-y-6">
            <div className="glass-card p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">🤖 Get AI Room Advice</h2>

              <div>
                <label htmlFor="indoor-aqi-range" className="text-sm text-gray-300 mb-1 block">
                  Outdoor AQI: {roomAQI}
                </label>
                <input
                  id="indoor-aqi-range"
                  type="range"
                  min="0"
                  max="500"
                  value={roomAQI}
                  onChange={(e) => setRoomAQI(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="indoor-budget" className="text-sm text-gray-300 mb-1 block">
                  Budget
                </label>
                <select
                  id="indoor-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-white text-sm"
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
                onClick={getAIAdvice}
                disabled={aiLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold disabled:opacity-50 transition-all"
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
              <h3 className="text-lg font-semibold mb-4">📊 Indoor Air Facts</h3>
              <div className="space-y-3 text-sm">
                {[
                  { fact: 'Indoor air can be 2–5× more polluted than outdoor air during cooking spikes.', icon: '😱' },
                  { fact: 'Families spend ~90% of winter days indoors.', icon: '🏠' },
                  { fact: 'Gas cooking can spike PM2.5 to 200–400 µg/m³ without pre-exhaust.', icon: '🍳' },
                  { fact: 'Strategic cross-ventilation drops indoor pollutants up to 60%.', icon: '💨' },
                  { fact: 'Snake Plants release oxygen at night, ideal for bedrooms.', icon: '🌱' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start space-x-2 p-2.5 rounded-lg bg-white/5">
                    <span aria-hidden="true">{item.icon}</span>
                    <span className="text-gray-200">{item.fact}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
