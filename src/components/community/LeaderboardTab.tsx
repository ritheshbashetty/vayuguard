'use client';

import React from 'react';

export interface LeaderboardEntry {
  rank: number;
  name: string;
  karma: number;
  actions: number;
  badge: string;
}

interface LeaderboardTabProps {
  entries: LeaderboardEntry[];
}

export default function LeaderboardTab({ entries }: LeaderboardTabProps) {
  return (
    <section id="panel-leaderboard" role="tabpanel" aria-labelledby="tab-leaderboard" className="glass-card overflow-hidden">
      <div className="p-6 border-b border-white/10">
        <h2 className="text-xl font-bold text-white">
          <span aria-hidden="true">🏆 </span>Community Leaderboard
        </h2>
        <p className="text-sm text-gray-300 mt-1">Top households reducing urban smog this month</p>
      </div>
      <div className="divide-y divide-white/5">
        {entries.map((entry) => (
          <div
            key={entry.rank}
            className={`px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-all ${
              entry.name === 'You' ? 'bg-emerald-500/10 border-l-2 border-emerald-500' : ''
            }`}
          >
            <div className="flex items-center space-x-4">
              <span aria-hidden="true" className="text-2xl w-10 text-center">
                {entry.badge}
              </span>
              <div>
                <p className={`font-semibold ${entry.name === 'You' ? 'text-emerald-300' : 'text-white'}`}>
                  {entry.name}
                </p>
                <p className="text-xs text-gray-400">{entry.actions} actions this month</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-white">{entry.karma.toLocaleString()}</p>
              <p className="text-xs text-gray-400">Karma Points</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
