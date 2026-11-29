'use client';

import React from 'react';

export interface HackItem {
  id: string;
  title: string;
  description: string;
  cost: 'free' | 'low' | 'medium' | 'high';
  pm25ReductionPercent: number;
  effectiveness: number;
  materials: readonly string[];
  steps: readonly string[];
  scienceBehind: string;
}

interface HackCardProps {
  hack: HackItem;
  isExpanded: boolean;
  onToggle: () => void;
}

const COST_BADGES: Record<HackItem['cost'], { className: string; label: string }> = {
  free: { className: 'bg-emerald-500/15 text-emerald-300', label: '🆓 Free' },
  low: { className: 'bg-blue-500/15 text-blue-300', label: '💰 Low Cost' },
  medium: { className: 'bg-amber-500/15 text-amber-300', label: '💰💰 Medium' },
  high: { className: 'bg-red-500/15 text-red-300', label: '💰💰💰 High' },
};

export default function HackCard({ hack, isExpanded, onToggle }: HackCardProps) {
  const badge = COST_BADGES[hack.cost];
  const panelId = `hack-panel-${hack.id}`;

  return (
    <article className="glass-card overflow-hidden transition-all duration-300">
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={onToggle}
        className="w-full p-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h2 className="text-lg font-semibold text-white">{hack.title}</h2>
              <span className={`px-2 py-0.5 rounded-full text-xs ${badge.className}`}>{badge.label}</span>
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
        <div id={panelId} className="px-6 pb-6 space-y-4 border-t border-white/10 pt-4">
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
}
