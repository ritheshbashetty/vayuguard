'use client';

import React, { useState } from 'react';
import type { CommunityReport } from '@/types';

interface ReportsTabProps {
  reports: CommunityReport[];
  upvotedReports: Record<string, boolean>;
  onUpvote: (id: string) => void;
  onAddReport: (report: Omit<CommunityReport, 'id' | 'userName' | 'city' | 'timestamp' | 'upvotes' | 'verified'>) => void;
}

export default function ReportsTab({
  reports,
  upvotedReports,
  onUpvote,
  onAddReport,
}: ReportsTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [newReport, setNewReport] = useState({ area: '', pollutionSource: '', description: '', aqi: '' });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newReport.area.trim() || !newReport.description.trim()) return;
    const parsedAqi = Math.max(0, Math.min(500, parseInt(newReport.aqi || '250', 10) || 250));
    onAddReport({
      area: newReport.area.trim(),
      pollutionSource: newReport.pollutionSource.trim() || 'Local smoke/dust',
      description: newReport.description.trim(),
      reportedAQI: parsedAqi,
    });
    setNewReport({ area: '', pollutionSource: '', description: '', aqi: '' });
    setShowForm(false);
  }

  return (
    <section id="panel-reports" role="tabpanel" aria-labelledby="tab-reports" className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-white">Recent Hyperlocal Reports</h2>
        <button
          type="button"
          aria-expanded={showForm}
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-medium hover:shadow-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          {showForm ? 'Cancel' : '+ Report Hotspot'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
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
                className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label htmlFor="report-source" className="sr-only">
                Pollution Source
              </label>
              <input
                id="report-source"
                placeholder="Source (e.g. Construction dust, Waste burning)"
                value={newReport.pollutionSource}
                onChange={(e) => setNewReport({ ...newReport, pollutionSource: e.target.value })}
                className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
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
                className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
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
                className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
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
                <p className="text-sm text-gray-200 mb-2">{report.description}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                  <span>
                    <span aria-hidden="true">👤 </span>
                    {report.userName}
                  </span>
                  <span>
                    <span aria-hidden="true">🏭 </span>
                    {report.pollutionSource}
                  </span>
                  <span>
                    <span aria-hidden="true">🕐 </span>
                    {report.timestamp}
                  </span>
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
                  onClick={() => onUpvote(report.id)}
                  aria-pressed={Boolean(upvotedReports[report.id])}
                  aria-label={`Upvote report for ${report.area}, current votes ${report.upvotes}`}
                  className={`mt-2 px-3 py-1 rounded-lg text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    upvotedReports[report.id]
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-white/5 text-gray-200 hover:bg-white/10'
                  }`}
                >
                  <span aria-hidden="true">👍 </span>
                  {report.upvotes}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
