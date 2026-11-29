'use client';

import React from 'react';
import type { ActionRecommendation } from '@/types';

interface RecommendationsPanelProps {
  cityLabel: string;
  recommendations: ActionRecommendation[];
  loading: boolean;
  loggedTitles: Record<string, boolean>;
  onLogAction: (rec: ActionRecommendation) => void;
}

export default function RecommendationsPanel({
  cityLabel,
  recommendations,
  loading,
  loggedTitles,
  onLogAction,
}: RecommendationsPanelProps) {
  return (
    <section className="glass-card p-6">
      <h2 className="text-lg font-semibold mb-1">
        <span aria-hidden="true">🎯 </span>High-Impact Actions
      </h2>
      <p className="text-xs text-gray-400 mb-4">
        Tailored for {cityLabel} · Click &ldquo;Log Action&rdquo; to credit your Impact tracker
      </p>

      {loading ? (
        <div className="space-y-4" role="status" aria-label="Loading personalized actions">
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
                    <span className="text-gray-200">
                      PM2.5: -{typeof rec.pm25Reduction === 'number' ? rec.pm25Reduction.toFixed(0) : rec.pm25Reduction} µg
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span aria-hidden="true" className="text-green-400">
                      🌱
                    </span>
                    <span className="text-gray-200">
                      CO₂: -{typeof rec.co2Reduction === 'number' ? rec.co2Reduction.toFixed(1) : rec.co2Reduction} kg/mo
                    </span>
                  </div>
                </div>
                {rec.impactExplanation && (
                  <p className="text-xs text-emerald-300 mt-2 border-t border-white/10 pt-2">
                    <span aria-hidden="true">💡 </span>
                    {rec.impactExplanation}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => onLogAction(rec)}
                  disabled={isLogged}
                  className={`mt-3 w-full py-1.5 rounded-lg text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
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
  );
}
