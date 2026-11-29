'use client';

import React, { useState } from 'react';
import { SUSTAINABLE_ALTERNATIVES } from '@/lib/constants';

export default function QuickSwapGuide() {
  const [showAlternatives, setShowAlternatives] = useState(true);

  return (
    <section className="glass-card p-6">
      <button
        type="button"
        aria-expanded={showAlternatives}
        aria-controls="swap-guide-list"
        onClick={() => setShowAlternatives(!showAlternatives)}
        className="w-full flex items-center justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg"
      >
        <h2 className="text-lg font-semibold text-white">
          <span aria-hidden="true">♻️ </span>Quick Swap Guide — Direct Impact of Daily Choices
        </h2>
        <span aria-hidden="true" className="text-gray-300">
          {showAlternatives ? '▲' : '▼'}
        </span>
      </button>

      {showAlternatives && (
        <div id="swap-guide-list" className="mt-4 grid md:grid-cols-2 gap-3">
          {SUSTAINABLE_ALTERNATIVES.map((alt, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                <span className="text-red-400 text-xs line-through">{alt.current}</span>
                <span aria-hidden="true" className="text-gray-400 text-xs">
                  →
                </span>
                <span className="text-emerald-300 text-sm font-medium">{alt.alternative}</span>
              </div>
              <div className="flex space-x-4 text-xs text-gray-300">
                <span>CO₂: -{alt.co2Reduction} kg/day</span>
                <span>PM2.5: -{alt.pm25Reduction}%</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
