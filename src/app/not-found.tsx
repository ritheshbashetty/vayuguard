import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <main id="main-content" className="min-h-screen flex items-center justify-center px-4 text-center">
        <div className="glass-card p-8 max-w-md space-y-4">
          <p aria-hidden="true" className="text-4xl">
            🌫️
          </p>
          <h1 className="text-2xl font-bold text-white">Page Not Found</h1>
          <p className="text-sm text-gray-300">
            The route you requested does not exist. Return to the Air Quality Command Center to inspect live AQI.
          </p>
          <Link
            href="/dashboard"
            className="inline-block px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            Open Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
