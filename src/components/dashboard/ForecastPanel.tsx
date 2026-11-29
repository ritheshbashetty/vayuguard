'use client';

import React from 'react';
import { getAQILevel } from '@/lib/utils';

interface ForecastDay {
  avg: number;
  day: string;
  max: number;
  min: number;
}

interface ForecastPanelProps {
  days: ForecastDay[];
}

export default function ForecastPanel({ days }: ForecastPanelProps) {
  return (
    <section className="glass-card p-6">
      <h2 className="text-lg font-semibold mb-4">
        <span aria-hidden="true">📅 </span>7-Day PM2.5 Forecast
      </h2>
      <div className="space-y-2">
        {days.slice(0, 7).map((day, i) => {
          const level = getAQILevel(day.avg);
          return (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
              <span className="text-sm text-gray-200 w-28">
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
  );
}
