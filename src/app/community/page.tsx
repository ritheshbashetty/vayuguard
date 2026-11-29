'use client';

import React, { useState } from 'react';
import Navbar from '@/components/layout/Navbar';

const initialReports = [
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

const initialChallenges = [
  {
    id: '1',
    title: '🚶 Car-Free Commute Week',
    description: 'Use metro, bus, cycle, or carpool for all work/school commutes this week',
    target: 10000,
    current: 6847,
    unit: 'participants',
    participants: 6847,
    endDate: '2026-12-15',
    reward: '🏆 Clean Commuter Badge + 500 Karma',
  },
  {
    id: '2',
    title: '🌱 Plant-a-Purifier Drive',
    description: 'Place at least 3 NASA-studied air-purifying plants in bedrooms & living spaces',
    target: 50000,
    current: 31250,
    unit: 'plants placed',
    participants: 12500,
    endDate: '2026-12-31',
    reward: '🏆 Green Home Badge + 300 Karma',
  },
  {
    id: '3',
    title: '🍳 Clean Kitchen Week',
    description: 'Pre-run kitchen exhaust + use lids/induction to eliminate indoor PM2.5 cooking spikes',
    target: 5000,
    current: 2100,
    unit: 'households',
    participants: 2100,
    endDate: '2026-12-20',
    reward: '🏆 Clean Kitchen Badge + 400 Karma',
  },
];

const leaderboard = [
  { rank: 1, name: 'GreenFamily_Delhi', karma: 2450, actions: 89, badge: '🥇' },
  { rank: 2, name: 'EcoWarrior_Mumbai', karma: 2180, actions: 76, badge: '🥈' },
  { rank: 3, name: 'CleanAir_Kolkata', karma: 1950, actions: 72, badge: '🥉' },
  { rank: 4, name: 'SmogFighter_BLR', karma: 1820, actions: 65, badge: '4' },
  { rank: 5, name: 'PureBreath_NCR', karma: 1690, actions: 61, badge: '5' },
  { rank: 6, name: 'You', karma: 115, actions: 8, badge: '🌟' },
];

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState<'reports' | 'challenges' | 'leaderboard'>('reports');
  const [reports, setReports] = useState(initialReports);
  const [challenges, setChallenges] = useState(initialChallenges);
  const [joinedChallenges, setJoinedChallenges] = useState<Record<string, boolean>>({});
  const [upvotedReports, setUpvotedReports] = useState<Record<string, boolean>>({});
  const [newReport, setNewReport] = useState({ area: '', source: '', description: '', aqi: '' });
  const [showForm, setShowForm] = useState(false);

  function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newReport.area.trim() || !newReport.description.trim()) return;
    const parsedAqi = Math.max(0, Math.min(500, parseInt(newReport.aqi || '250', 10) || 250));
    setReports((prev) => [
      {
        id: `${Date.now()}`,
        userName: 'You',
        area: newReport.area.trim(),
        city: 'Delhi NCR',
        reportedAQI: parsedAqi,
        pollutionSource: newReport.source.trim() || 'Local smoke/dust',
        description: newReport.description.trim(),
        timestamp: 'Just now',
        upvotes: 1,
        verified: false,
      },
      ...prev,
    ]);
    setNewReport({ area: '', source: '', description: '', aqi: '' });
    setShowForm(false);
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
          <h1 className="text-3xl font-bold gradient-text mb-2">👥 Community SmogMap</h1>
          <p className="text-gray-300">
            Crowdsourced hyperlocal smog reports, neighborhood clean-air challenges, and household karma leaderboards.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Community sections">
          {[
            { id: 'reports' as const, label: '📍 Pollution Reports', count: reports.length },
            { id: 'challenges' as const, label: '🎯 Challenges', count: challenges.length },
            { id: 'leaderboard' as const, label: '🏆 Leaderboard', count: null },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-transparent'
              }`}
            >
              {tab.label} {tab.count !== null && <span className="ml-1 opacity-70">({tab.count})</span>}
            </button>
          ))}
        </div>

        {activeTab === 'reports' && (
          <section className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-white">Recent Hyperlocal Reports</h2>
              <button
                type="button"
                onClick={() => setShowForm(!showForm)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-medium hover:shadow-lg transition-all"
              >
                {showForm ? 'Cancel' : '+ Report Hotspot'}
              </button>
            </div>

            {showForm && (
              <form onSubmit={handleReportSubmit} className="glass-card p-6 space-y-4">
                <h3 className="text-lg font-semibold text-white">Submit a Local Pollution Report</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="report-area" className="sr-only">
                      Area or Locality
                    </label>
                    <input
                      id="report-area"
                      required
                      placeholder="Area / Locality (e.g. Rohini Sec 7)"
                      value={newReport.area}
                      onChange={(e) => setNewReport({ ...newReport, area: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="report-source" className="sr-only">
                      Pollution Source
                    </label>
                    <input
                      id="report-source"
                      placeholder="Source (e.g. Construction dust, Waste burning)"
                      value={newReport.source}
                      onChange={(e) => setNewReport({ ...newReport, source: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="report-aqi" className="sr-only">
                      Estimated AQI
                    </label>
                    <input
                      id="report-aqi"
                      placeholder="Estimated AQI (0–500)"
                      type="number"
                      min="0"
                      max="500"
                      value={newReport.aqi}
                      onChange={(e) => setNewReport({ ...newReport, aqi: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="report-desc" className="sr-only">
                      Description
                    </label>
                    <textarea
                      id="report-desc"
                      required
                      placeholder="Describe what you observe"
                      value={newReport.description}
                      onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-400 resize-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-all"
                >
                  Submit Report
                </button>
              </form>
            )}

            <div className="space-y-4">
              {reports.map((report) => (
                <article key={report.id} className="glass-card p-5 hover:bg-white/10 transition-all">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-sm font-semibold text-white">
                          {report.area}, {report.city}
                        </span>
                        {report.verified && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-xs">
                            ✓ Verified
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-300 mb-2">{report.description}</p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                        <span>👤 {report.userName}</span>
                        <span>🏭 {report.pollutionSource}</span>
                        <span>🕐 {report.timestamp}</span>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div
                        className={`text-2xl font-bold ${
                          report.reportedAQI > 300
                            ? 'text-red-400'
                            : report.reportedAQI > 200
                              ? 'text-orange-400'
                              : 'text-yellow-400'
                        }`}
                      >
                        {report.reportedAQI}
                      </div>
                      <p className="text-xs text-gray-400">AQI</p>
                      <button
                        type="button"
                        onClick={() => handleUpvote(report.id)}
                        aria-pressed={Boolean(upvotedReports[report.id])}
                        className={`mt-2 px-3 py-1 rounded-lg text-xs transition-colors ${
                          upvotedReports[report.id]
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-white/5 text-gray-300 hover:bg-white/10'
                        }`}
                      >
                        👍 {report.upvotes}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'challenges' && (
          <section className="space-y-6">
            {challenges.map((challenge) => {
              const joined = Boolean(joinedChallenges[challenge.id]);
              return (
                <article key={challenge.id} className="glass-card p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-xl font-bold text-white mb-1">{challenge.title}</h2>
                      <p className="text-sm text-gray-300">{challenge.description}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs whitespace-nowrap">
                      Ends {challenge.endDate}
                    </span>
                  </div>

                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-300">
                        {challenge.current.toLocaleString()} / {challenge.target.toLocaleString()} {challenge.unit}
                      </span>
                      <span className="text-emerald-400 font-medium">
                        {Math.min(100, Math.round((challenge.current / challenge.target) * 100))}%
                      </span>
                    </div>
                    <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
                        style={{ width: `${Math.min(100, (challenge.current / challenge.target) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                      <span>👥 {challenge.participants.toLocaleString()} participants</span>
                      <span>🎁 {challenge.reward}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinChallenge(challenge.id)}
                      disabled={joined}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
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
        )}

        {activeTab === 'leaderboard' && (
          <section className="glass-card overflow-hidden">
            <div className="p-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">🏆 Community Leaderboard</h2>
              <p className="text-sm text-gray-300 mt-1">Top households reducing urban smog this month</p>
            </div>
            <div className="divide-y divide-white/5">
              {leaderboard.map((entry) => (
                <div
                  key={entry.rank}
                  className={`px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-all ${
                    entry.name === 'You' ? 'bg-emerald-500/10 border-l-2 border-emerald-500' : ''
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <span className="text-2xl w-10 text-center">{entry.badge}</span>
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
        )}
      </main>
    </div>
  );
}
