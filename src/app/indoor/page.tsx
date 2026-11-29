'use client';

import React, { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import HackCard from '@/components/indoor/HackCard';
import IndoorAdvisorSidebar from '@/components/indoor/IndoorAdvisorSidebar';
import IndoorSimulator from '@/components/indoor/IndoorSimulator';
import { INDOOR_HACKS } from '@/lib/constants';
import { useApp } from '@/context/AppContext';

const ROOMS = [
  { id: 'all', name: 'All Rooms', icon: '🏠' },
  { id: 'bedroom', name: 'Bedroom', icon: '🛏️' },
  { id: 'living', name: 'Living Room', icon: '🛋️' },
  { id: 'kitchen', name: 'Kitchen', icon: '🍳' },
  { id: 'office', name: 'Home Office', icon: '💻' },
];

export default function IndoorPage() {
  const { aqiData } = useApp();
  const [selectedRoom, setSelectedRoom] = useState('all');
  const [expandedHack, setExpandedHack] = useState<string | null>('1');
  const [aiAdvice, setAiAdvice] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [roomAQI, setRoomAQI] = useState(aqiData?.aqi ?? 180);
  const [budget, setBudget] = useState('low');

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
          <h1 className="text-3xl font-bold gradient-text mb-2">
            <span aria-hidden="true">🏡 </span>Indoor Air Quality Lab
          </h1>
          <p className="text-gray-300">
            Science-backed DIY air purification hacks with room-by-room PM2.5 reduction ratings and step-by-step instructions.
          </p>
        </div>

        <IndoorSimulator outdoorAQI={roomAQI} />

        <div className="flex flex-wrap gap-3 mb-8" role="group" aria-label="Filter hacks by room">
          {ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => setSelectedRoom(room.id)}
              aria-pressed={selectedRoom === room.id}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                selectedRoom === room.id
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                  : 'bg-white/5 text-gray-200 hover:bg-white/10 border border-transparent'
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
            {filteredHacks.map((hack) => (
              <HackCard
                key={hack.id}
                hack={hack}
                isExpanded={expandedHack === hack.id}
                onToggle={() => setExpandedHack(expandedHack === hack.id ? null : hack.id)}
              />
            ))}
          </div>

          <IndoorAdvisorSidebar
            roomAQI={roomAQI}
            budget={budget}
            aiLoading={aiLoading}
            aiAdvice={aiAdvice}
            onAQIChange={setRoomAQI}
            onBudgetChange={setBudget}
            onGenerate={getAIAdvice}
          />
        </div>
      </main>
    </div>
  );
}
