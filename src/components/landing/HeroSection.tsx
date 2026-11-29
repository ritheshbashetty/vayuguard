'use client';

import React from 'react';
import Link from 'next/link';

interface HeroSectionProps {
  currentAQI: number;
}

export default function HeroSection({ currentAQI }: HeroSectionProps) {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-4 pt-16 text-center" aria-label="Introduction">
      <div className="animate-float motion-reduce:animate-none">
        <div className="inline-flex items-center px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm mb-8">
          <span aria-hidden="true" className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-2" />
          Powered by Google Gemini AI &amp; Family Risk Logic
        </div>
      </div>

      <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black mb-6 leading-tight">
        <span className="gradient-text">VāyuGuard</span>
      </h1>

      <p className="text-xl sm:text-2xl text-gray-200 max-w-3xl mb-4 font-light">
        AI-Powered Winter Smog Defense System for Families &amp; Communities
      </p>

      <p className="text-base sm:text-lg text-gray-300 max-w-2xl mb-10">
        Navigate severe winter smog with personalized low-emission daily routines, indoor air quality hacks, and sustainable alternatives — with quantified PM2.5 and CO₂ impact for every choice.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 mb-14">
        <Link
          href="/dashboard"
          className="px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold text-lg hover:shadow-lg hover:shadow-emerald-500/25 transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          Check Your Air Quality →
        </Link>
        <Link
          href="/routines"
          className="px-8 py-4 rounded-xl bg-white/5 border border-white/15 text-white font-semibold text-lg hover:bg-white/10 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          Build Green Routine
        </Link>
      </div>

      <div
        role="status"
        aria-live="polite"
        className="glass-card px-6 py-4 flex flex-wrap items-center justify-center gap-4 animate-breathe motion-reduce:animate-none"
      >
        <div className="flex items-center space-x-2">
          <div
            aria-hidden="true"
            className={`w-3 h-3 rounded-full ${currentAQI > 200 ? 'bg-red-500' : 'bg-orange-500'} animate-pulse`}
          />
          <span className="text-sm text-gray-200">Sample Delhi Winter Smog AQI</span>
        </div>
        <span className={`text-3xl font-bold ${currentAQI > 200 ? 'text-red-400' : 'text-orange-400'}`}>
          {currentAQI}
        </span>
        <span className="text-sm text-gray-300">
          <span aria-hidden="true">{currentAQI > 200 ? '⚠️ ' : '😷 '}</span>
          {currentAQI > 200 ? 'Very Unhealthy' : 'Unhealthy for Sensitive Groups'}
        </span>
      </div>
    </section>
  );
}
