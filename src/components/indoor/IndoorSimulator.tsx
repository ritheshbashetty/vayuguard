'use client';

import React, { useState, useMemo } from 'react';
import { INDOOR_HACKS } from '@/lib/constants';
import { aqiToPM25, pm25ToAQI } from '@/lib/utils';

interface IndoorSimulatorProps {
  outdoorAQI: number;
}

export default function IndoorSimulator({ outdoorAQI }: IndoorSimulatorProps) {
  const [activeHackIds, setActiveHackIds] = useState<string[]>(['1', '4']);

  const baselineIndoorPM25 = useMemo(() => Number((aqiToPM25(outdoorAQI) * 0.72).toFixed(1)), [outdoorAQI]);

  const { reducedPM25, projectedAQI, reductionPct } = useMemo(() => {
    let remainingFactor = 1.0;
    for (const id of activeHackIds) {
      const hack = INDOOR_HACKS.find((h) => h.id === id);
      if (hack) {
        remainingFactor *= 1 - (hack.pm25ReductionPercent / 100) * 0.7;
      }
    }
    const clampedFactor = Math.max(0.12, remainingFactor);
    const afterPM25 = Number((baselineIndoorPM25 * clampedFactor).toFixed(1));
    const pct = Math.round((1 - clampedFactor) * 100);
    return {
      reducedPM25: afterPM25,
      projectedAQI: Math.round(pm25ToAQI(afterPM25)),
      reductionPct: pct,
    };
  }, [activeHackIds, baselineIndoorPM25]);

  function toggleHack(id: string) {
    setActiveHackIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  return (
    <section className="glass-card p-6 mb-8" aria-labelledby="indoor-sim-heading">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h2 id="indoor-sim-heading" className="text-lg font-semibold text-white">
            <span aria-hidden="true">🧪 </span>Live Room PM2.5 Impact Simulator
          </h2>
          <p className="text-xs text-gray-300">
            Toggle indoor hacks below to simulate their combined impact at Outdoor AQI {outdoorAQI}.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
            <p className="text-xs text-gray-300">Unfiltered Room</p>
            <p className="text-lg font-bold text-red-400">{baselineIndoorPM25} µg/m³</p>
          </div>
          <span aria-hidden="true" className="text-gray-400">
            →
          </span>
          <div className="text-center px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
            <p className="text-xs text-gray-300">Protected Room</p>
            <p className="text-lg font-bold text-emerald-300">
              {reducedPM25} µg/m³ <span className="text-xs">(-{reductionPct}%, AQI {projectedAQI})</span>
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Toggle active indoor hacks">
        {INDOOR_HACKS.map((hack) => {
          const active = activeHackIds.includes(hack.id);
          return (
            <button
              key={hack.id}
              type="button"
              aria-pressed={active}
              onClick={() => toggleHack(hack.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                active
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
              }`}
            >
              {active ? '✓ ' : '+ '}
              {hack.title}
            </button>
          );
        })}
      </div>
    </section>
  );
}
