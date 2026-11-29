'use client';

import React from 'react';
import type { FamilyRiskAssessment } from '@/types';

interface HouseholdRiskBarProps {
  familyInput: string;
  riskAssessment: FamilyRiskAssessment | null;
  onFamilyChange: (value: string) => void;
  onRecalculate: () => void;
}

export default function HouseholdRiskBar({
  familyInput,
  riskAssessment,
  onFamilyChange,
  onRecalculate,
}: HouseholdRiskBarProps) {
  return (
    <div className="glass-card p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex-1">
        <label htmlFor="family-context" className="block text-xs uppercase tracking-wider text-gray-300 mb-1">
          Household Context (adjusts sensitivity &amp; recommendations)
        </label>
        <div className="flex gap-2">
          <input
            id="family-context"
            type="text"
            value={familyInput}
            onChange={(e) => onFamilyChange(e.target.value)}
            className="flex-1 bg-white/5 border border-white/15 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          <button
            type="button"
            onClick={onRecalculate}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            Recalculate Risk
          </button>
        </div>
      </div>
      {riskAssessment && (
        <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-white/10 pt-3 md:pt-0 md:pl-4">
          <div>
            <p className="text-xs text-gray-400">Family Risk Rating</p>
            <p className="text-sm font-bold text-amber-300">
              {riskAssessment.riskLabel} ({riskAssessment.vulnerabilityScore}×)
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Effective AQI</p>
            <p className="text-lg font-black text-rose-400">{riskAssessment.effectiveAQI}</p>
          </div>
        </div>
      )}
    </div>
  );
}
