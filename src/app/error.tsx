'use client';

import React from 'react';
import Link from 'next/link';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main-content" className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 text-center">
      <div className="glass-card p-8 max-w-md space-y-4">
        <p aria-hidden="true" className="text-4xl">
          🛡️
        </p>
        <h1 className="text-2xl font-bold text-white">Something went wrong</h1>
        <p className="text-sm text-gray-300">
          VāyuGuard encountered an unexpected issue while loading this view. Your saved actions are safe.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            Back Home
          </Link>
        </div>
      </div>
    </main>
  );
}
