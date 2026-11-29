'use client';

import React, { useState, useEffect } from 'react';
import AirParticles from '@/components/shared/AirParticles';
import Navbar from '@/components/layout/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import FeaturesAndFlow from '@/components/landing/FeaturesAndFlow';

export default function LandingPage() {
  const [currentAQI, setCurrentAQI] = useState(285);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAQI((prev) => {
        const delta = prev >= 305 ? -8 : 6;
        return Math.max(240, Math.min(315, prev + delta));
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Navbar />
      <div aria-hidden="true" className="fixed inset-0 bg-hero-pattern" />
      <AirParticles aqi={currentAQI} />

      <main id="main-content" className="relative z-10">
        <HeroSection currentAQI={currentAQI} />
        <FeaturesAndFlow />
      </main>

      <footer className="relative z-10 border-t border-white/10 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <div
              aria-hidden="true"
              className="w-6 h-6 rounded bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white text-xs font-bold"
            >
              Vg
            </div>
            <span className="text-sm text-gray-300">VāyuGuard — Built for cleaner urban air</span>
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-300">
            <span>Google Gemini AI + Local Decision Engine</span>
            <span aria-hidden="true">•</span>
            <span>AQI data via Open-Meteo / WAQI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
