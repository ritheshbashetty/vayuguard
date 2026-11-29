'use client';

import React, { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import ReportsTab from '@/components/community/ReportsTab';
import ChallengesTab from '@/components/community/ChallengesTab';
import LeaderboardTab from '@/components/community/LeaderboardTab';
import type { CommunityChallenge, CommunityReport } from '@/types';

const INITIAL_REPORTS: CommunityReport[] = [
  {
    id: '1',
    userName: 'Priya S.',
    area: 'Anand Vihar',
    city: 'Delhi',
    reportedAQI: 420,
    pollutionSource: 'Construction dust',
    description: 'Major construction site operating without water sprinklers or green netting',
    timestamp: '2h ago',
    upvotes: 24,
    verified: true,
  },
  {
    id: '2',
    userName: 'Rahul M.',
    area: 'Okhla Phase II',
    city: 'Delhi',
    reportedAQI: 380,
    pollutionSource: 'Industrial emissions',
    description: 'Visible dark smoke plume from nearby unit',
    timestamp: '4h ago',
    upvotes: 18,
    verified: true,
  },
  {
    id: '3',
    userName: 'Anjali K.',
    area: 'Dwarka Sec 12',
    city: 'Delhi',
    reportedAQI: 290,
    pollutionSource: 'Biomass haze',
    description: 'Strong burning odor after dusk with stagnant wind',
    timestamp: '6h ago',
    upvotes: 45,
    verified: false,
  },
  {
    id: '4',
    userName: 'Sneha R.',
    area: 'Gurugram Sec 56',
    city: 'Gurugram',
    reportedAQI: 275,
    pollutionSource: 'Waste burning',
    description: 'Open dry leaf and plastic burning near residential park',
    timestamp: '12h ago',
    upvotes: 32,
    verified: true,
  },
];

const INITIAL_CHALLENGES: CommunityChallenge[] = [
  {
    id: '1',
    title: 'Car-Free Commute Week',
    description: 'Use metro, bus, cycle, or carpool for all work/school commutes this week',
    target: 10000,
    current: 6847,
    unit: 'participants',
    participants: 6847,
    endDate: '2026-12-15',
    reward: 'Clean Commuter Badge + 500 Karma',
  },
  {
    id: '2',
    title: 'Plant-a-Purifier Drive',
    description: 'Place at least 3 NASA-studied air-purifying plants in bedrooms & living spaces',
    target: 50000,
    current: 31250,
    unit: 'plants placed',
    participants: 12500,
    endDate: '2026-12-31',
    reward: 'Green Home Badge + 300 Karma',
  },
  {
    id: '3',
    title: 'Clean Kitchen Week',
    description: 'Pre-run kitchen exhaust + use lids/induction to eliminate indoor PM2.5 cooking spikes',
    target: 5000,
    current: 2100,
    unit: 'households',
    participants: 2100,
    endDate: '2026-12-20',
    reward: 'Clean Kitchen Badge + 400 Karma',
  },
];

const LEADERBOARD = [
  { rank: 1, name: 'GreenFamily_Delhi', karma: 2450, actions: 89, badge: '🥇' },
  { rank: 2, name: 'EcoWarrior_Mumbai', karma: 2180, actions: 76, badge: '🥈' },
  { rank: 3, name: 'CleanAir_Kolkata', karma: 1950, actions: 72, badge: '🥉' },
  { rank: 4, name: 'SmogFighter_BLR', karma: 1820, actions: 65, badge: '4' },
  { rank: 5, name: 'PureBreath_NCR', karma: 1690, actions: 61, badge: '5' },
  { rank: 6, name: 'You', karma: 115, actions: 8, badge: '🌟' },
];

type TabId = 'reports' | 'challenges' | 'leaderboard';

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState<TabId>('reports');
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [challenges, setChallenges] = useState(INITIAL_CHALLENGES);
  const [joinedChallenges, setJoinedChallenges] = useState<Record<string, boolean>>({});
  const [upvotedReports, setUpvotedReports] = useState<Record<string, boolean>>({});

  const tabs: Array<{ id: TabId; icon: string; label: string; count: number | null }> = [
    { id: 'reports', icon: '📍', label: 'Pollution Reports', count: reports.length },
    { id: 'challenges', icon: '🎯', label: 'Challenges', count: challenges.length },
    { id: 'leaderboard', icon: '🏆', label: 'Leaderboard', count: null },
  ];

  function handleTabKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveTab(tabs[(index + 1) % tabs.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab(tabs[(index - 1 + tabs.length) % tabs.length].id);
    }
  }

  function handleAddReport(
    input: Omit<CommunityReport, 'id' | 'userName' | 'city' | 'timestamp' | 'upvotes' | 'verified'>
  ) {
    setReports((prev) => [
      {
        id: `${Date.now()}`,
        userName: 'You',
        city: 'Delhi NCR',
        timestamp: 'Just now',
        upvotes: 1,
        verified: false,
        ...input,
      },
      ...prev,
    ]);
  }

  function handleUpvote(id: string) {
    if (upvotedReports[id]) return;
    setUpvotedReports((prev) => ({ ...prev, [id]: true }));
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, upvotes: r.upvotes + 1 } : r)));
  }

  function handleJoinChallenge(id: string) {
    if (joinedChallenges[id]) return;
    setJoinedChallenges((prev) => ({ ...prev, [id]: true }));
    setChallenges((prev) =>
      prev.map((c) => (c.id === id ? { ...c, current: c.current + 1, participants: c.participants + 1 } : c))
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <main id="main-content" className="pt-20 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">
            <span aria-hidden="true">👥 </span>Community SmogMap
          </h1>
          <p className="text-gray-300">
            Crowdsourced hyperlocal smog reports, neighborhood clean-air challenges, and household karma leaderboards.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Community sections">
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                activeTab === tab.id
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                  : 'bg-white/5 text-gray-200 hover:bg-white/10 border border-transparent'
              }`}
            >
              <span aria-hidden="true">{tab.icon} </span>
              {tab.label} {tab.count !== null && <span className="ml-1 opacity-75">({tab.count})</span>}
            </button>
          ))}
        </div>

        {activeTab === 'reports' && (
          <ReportsTab
            reports={reports}
            upvotedReports={upvotedReports}
            onUpvote={handleUpvote}
            onAddReport={handleAddReport}
          />
        )}

        {activeTab === 'challenges' && (
          <ChallengesTab
            challenges={challenges}
            joinedChallenges={joinedChallenges}
            onJoin={handleJoinChallenge}
          />
        )}

        {activeTab === 'leaderboard' && <LeaderboardTab entries={LEADERBOARD} />}
      </main>
    </div>
  );
}
