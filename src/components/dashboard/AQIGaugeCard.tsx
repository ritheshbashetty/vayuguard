'use client';

import React from 'react';
import type { AQIData, AQIThreshold, FamilyRiskAssessment } from '@/types';
import { getAQIColor, getAQIGradient } from '@/lib/utils';

interface AQIGaugeCardProps {
  aqiData: AQIData | null;
  aqiLevel: AQIThreshold | null;
  riskAssessment: FamilyRiskAssessment | null;
  loading: boolean;
}

export default function AQIGaugeCard({
  aqiData,
  aqiLevel,
  riskAssessment,
  loading,
}: AQIGaugeCardProps) {
  return (
    <section className="glass-card p-8 text-center relative overflow-hidden" aria-live="polite">
      {loading ? (
        <div className="animate-pulse space-y-4" role="status" aria-label="Loading air quality data">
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
                <span className="text-xs text-gray-300 mt-1">AQI</span>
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
              <span aria-hidden="true">😷 </span>
              {riskAssessment.maskRecommendation}
            </p>
          )}
        </>
      ) : (
        <p className="text-gray-300">Unable to fetch AQI data</p>
      )}
    </section>
  );
}
