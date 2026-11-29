'use client';

import React, { useMemo } from 'react';
import { calculateBreathExposure } from '@/lib/utils';

interface BreathExposureCalculatorProps {
  outdoorMinutes: number;
  indoorMinutes: number;
  outdoorAQI: number;
  indoorAQI: number;
  onChange: (field: 'outdoorMinutes' | 'indoorMinutes' | 'outdoorAQI' | 'indoorAQI', value: number) => void;
}

export default function BreathExposureCalculator({
  outdoorMinutes,
  indoorMinutes,
  outdoorAQI,
  indoorAQI,
  onChange,
}: BreathExposureCalculatorProps) {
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

  const sliders: Array<{
    id: string;
    field: 'outdoorMinutes' | 'indoorMinutes' | 'outdoorAQI' | 'indoorAQI';
    label: string;
    value: number;
    max: number;
    accent: string;
  }> = [
    { id: 'exp-out-min', field: 'outdoorMinutes', label: `Outdoor time: ${outdoorMinutes} min/day`, value: outdoorMinutes, max: 480, accent: 'accent-emerald-500' },
    { id: 'exp-in-min', field: 'indoorMinutes', label: `Indoor time: ${indoorMinutes} min/day`, value: indoorMinutes, max: 1440, accent: 'accent-emerald-500' },
    { id: 'exp-out-aqi', field: 'outdoorAQI', label: `Outdoor AQI: ${outdoorAQI}`, value: outdoorAQI, max: 500, accent: 'accent-orange-500' },
    { id: 'exp-in-aqi', field: 'indoorAQI', label: `Indoor AQI: ${indoorAQI}`, value: indoorAQI, max: 300, accent: 'accent-blue-500' },
  ];

  return (
    <section className="glass-card p-6">
      <h2 className="text-xl font-bold text-white mb-2">
        <span aria-hidden="true">🫁 </span>Breath Exposure Calculator
      </h2>
      <p className="text-sm text-gray-300 mb-6">
        Calculate daily PM2.5 inhaled by your lungs (~15 L/min breathing rate) and compare against VāyuGuard habits.
      </p>

      <div className="space-y-4">
        {sliders.map((slider) => (
          <div key={slider.id}>
            <label htmlFor={slider.id} className="text-sm text-gray-200 block mb-1">
              {slider.label}
            </label>
            <input
              id={slider.id}
              type="range"
              min="0"
              max={slider.max}
              value={slider.value}
              onChange={(e) => onChange(slider.field, parseInt(e.target.value, 10))}
              className={`w-full ${slider.accent} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded`}
            />
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
          <p className="text-xs text-gray-300 mb-1">Baseline Exposure</p>
          <p className="text-2xl font-bold text-red-400">{breathExposure.toFixed(1)}</p>
          <p className="text-xs text-gray-400">µg PM2.5 inhaled/day</p>
        </div>
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
          <p className="text-xs text-gray-300 mb-1">With VāyuGuard</p>
          <p className="text-2xl font-bold text-emerald-400">{optimizedExposure.toFixed(1)}</p>
          <p className="text-xs text-gray-400">µg PM2.5 inhaled/day</p>
        </div>
      </div>

      <div className="mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-center" aria-live="polite">
        <p className="text-3xl font-black text-emerald-400">{reductionPercent}% less</p>
        <p className="text-sm text-gray-200">PM2.5 inhaled by following routine timing &amp; indoor filtration</p>
      </div>
    </section>
  );
}
