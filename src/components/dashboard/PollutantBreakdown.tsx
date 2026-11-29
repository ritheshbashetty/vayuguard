'use client';

import React from 'react';
import type { AQIData } from '@/types';

interface PollutantBreakdownProps {
  aqiData: AQIData;
}

export default function PollutantBreakdown({ aqiData }: PollutantBreakdownProps) {
  const pollutants = [
    { name: 'PM2.5', value: aqiData.iaqi.pm25?.v, unit: 'µg/m³', limit: 15 },
    { name: 'PM10', value: aqiData.iaqi.pm10?.v, unit: 'µg/m³', limit: 45 },
    { name: 'NO₂', value: aqiData.iaqi.no2?.v, unit: 'ppb', limit: 25 },
    { name: 'O₃', value: aqiData.iaqi.o3?.v, unit: 'ppb', limit: 60 },
    { name: 'CO', value: aqiData.iaqi.co?.v, unit: 'ppm', limit: 10 },
  ].filter((p): p is { name: string; value: number; unit: string; limit: number } => p.value != null);

  const hasWeather = aqiData.iaqi.t != null || aqiData.iaqi.h != null || aqiData.iaqi.w != null;

  return (
    <>
      <section className="glass-card p-6">
        <h2 className="text-lg font-semibold mb-4">Pollutant Breakdown</h2>
        <div className="space-y-3">
          {pollutants.map((pollutant) => {
            const pct = Math.min((pollutant.value / (pollutant.limit * 3)) * 100, 100);
            const barColor =
              pollutant.value > pollutant.limit * 2
                ? 'bg-red-500'
                : pollutant.value > pollutant.limit
                  ? 'bg-orange-500'
                  : 'bg-emerald-500';
            return (
              <div key={pollutant.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-200">{pollutant.name}</span>
                  <span className={pollutant.value > pollutant.limit ? 'text-red-400' : 'text-emerald-400'}>
                    {pollutant.value.toFixed(1)} {pollutant.unit}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${pollutant.name} concentration`}
                  aria-valuenow={Math.round(pollutant.value)}
                  aria-valuemin={0}
                  aria-valuemax={pollutant.limit * 3}
                  className="w-full h-2 bg-white/5 rounded-full overflow-hidden"
                >
                  <div className={`h-full rounded-full transition-all duration-700 ${barColor}`} style={{ width: `${pct}%` }} />
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  WHO 24h limit: {pollutant.limit} {pollutant.unit}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {hasWeather && (
        <section className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Weather &amp; Dispersion</h2>
          <div className="grid grid-cols-3 gap-3 text-center">
            {aqiData.iaqi.t && (
              <div className="p-2.5 rounded-xl bg-white/5">
                <p className="text-xl font-bold text-white">{aqiData.iaqi.t.v}°C</p>
                <p className="text-xs text-gray-400">Temp</p>
              </div>
            )}
            {aqiData.iaqi.h && (
              <div className="p-2.5 rounded-xl bg-white/5">
                <p className="text-xl font-bold text-cyan-300">{aqiData.iaqi.h.v}%</p>
                <p className="text-xs text-gray-400">Humidity</p>
              </div>
            )}
            {aqiData.iaqi.w && (
              <div className="p-2.5 rounded-xl bg-white/5">
                <p className="text-xl font-bold text-blue-300">{aqiData.iaqi.w.v} m/s</p>
                <p className="text-xs text-gray-400">Wind</p>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
