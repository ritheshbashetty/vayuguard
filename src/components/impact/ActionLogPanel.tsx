'use client';

import React, { useState } from 'react';
import type { ImpactAction } from '@/types';

interface ActionLogPanelProps {
  actions: ImpactAction[];
  onAddAction: (actionText: string) => void;
}

export default function ActionLogPanel({ actions, onAddAction }: ActionLogPanelProps) {
  const [customActionText, setCustomActionText] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customActionText.trim()) return;
    onAddAction(customActionText.trim());
    setCustomActionText('');
  }

  return (
    <section className="glass-card p-6">
      <h2 className="text-xl font-bold text-white mb-4">
        <span aria-hidden="true">📝 </span>Logged Green Actions
      </h2>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <label htmlFor="quick-action" className="sr-only">
          Log a sustainable action
        </label>
        <input
          id="quick-action"
          type="text"
          value={customActionText}
          onChange={(e) => setCustomActionText(e.target.value)}
          placeholder="Log a swap (e.g. Carpooled to school)"
          className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          + Add
        </button>
      </form>

      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-2">
        {actions.map((action) => (
          <div
            key={action.id}
            className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
          >
            <div className="flex items-start justify-between mb-1">
              <span className="text-sm font-medium text-white">{action.action}</span>
              <span className="text-emerald-400 text-xs font-bold">+{action.points} pts</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-gray-400">
              <span>
                <span aria-hidden="true">📅 </span>
                {action.date}
              </span>
              <span>
                <span aria-hidden="true">💨 </span>-{action.pm25Impact} µg PM2.5
              </span>
              {action.co2Impact > 0 && (
                <span>
                  <span aria-hidden="true">🌱 </span>-{action.co2Impact} kg CO₂
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
