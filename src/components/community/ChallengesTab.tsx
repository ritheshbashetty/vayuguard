'use client';

import React from 'react';
import type { CommunityChallenge } from '@/types';

interface ChallengesTabProps {
  challenges: CommunityChallenge[];
  joinedChallenges: Record<string, boolean>;
  onJoin: (id: string) => void;
}

export default function ChallengesTab({
  challenges,
  joinedChallenges,
  onJoin,
}: ChallengesTabProps) {
  return (
    <section id="panel-challenges" role="tabpanel" aria-labelledby="tab-challenges" className="space-y-6">
      {challenges.map((challenge) => {
        const joined = Boolean(joinedChallenges[challenge.id]);
        const pct = Math.min(100, Math.round((challenge.current / challenge.target) * 100));
        return (
          <article key={challenge.id} className="glass-card p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">{challenge.title}</h2>
                <p className="text-sm text-gray-200">{challenge.description}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs whitespace-nowrap">
                Ends {challenge.endDate}
              </span>
            </div>

            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-200">
                  {challenge.current.toLocaleString()} / {challenge.target.toLocaleString()} {challenge.unit}
                </span>
                <span className="text-emerald-400 font-medium">{pct}%</span>
              </div>
              <div
                role="progressbar"
                aria-label={`${challenge.title} progress`}
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="w-full h-3 bg-white/5 rounded-full overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
                <span>
                  <span aria-hidden="true">👥 </span>
                  {challenge.participants.toLocaleString()} participants
                </span>
                <span>
                  <span aria-hidden="true">🎁 </span>
                  {challenge.reward}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onJoin(challenge.id)}
                disabled={joined}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  joined
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 cursor-default'
                    : 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/30 border-emerald-500/25'
                }`}
              >
                {joined ? '✓ Joined' : 'Join Challenge'}
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}
