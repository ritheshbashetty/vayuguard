'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AirParticles from '@/components/shared/AirParticles';
import Navbar from '@/components/layout/Navbar';

const features = [
  {
    icon: '🛡️',
    title: 'SmogCast AI',
    description: 'Predictive smog forecasting with family-vulnerability-adjusted health alerts.',
    gradient: 'from-emerald-500 to-teal-600',
    href: '/dashboard',
  },
  {
    icon: '🔄',
    title: 'Green Routine Builder',
    description: 'AI generates hour-by-hour low-emission routines tailored to current AQI and your lifestyle.',
    gradient: 'from-cyan-500 to-blue-600',
    href: '/routines',
  },
  {
    icon: '🏡',
    title: 'Indoor Air Lab',
    description: 'Science-backed DIY air purification hacks with room-by-room effectiveness ratings.',
    gradient: 'from-violet-500 to-purple-600',
    href: '/indoor',
  },
  {
    icon: '📊',
    title: 'Impact Dashboard',
    description: 'Quantified impact tracking — see exactly how much PM2.5 and CO₂ your choices prevent.',
    gradient: 'from-amber-500 to-orange-600',
    href: '/impact',
  },
  {
    icon: '🫁',
    title: 'Breath Exposure Calculator',
    description: 'Know how much PM2.5 your lungs absorb daily and how smart swaps cut it by 60%+.',
    gradient: 'from-rose-500 to-pink-600',
    href: '/impact',
  },
  {
    icon: '👥',
    title: 'Community SmogMap',
    description: 'Crowdsourced hyperlocal air quality reporting and community-wide clean-air challenges.',
    gradient: 'from-indigo-500 to-blue-600',
    href: '/community',
  },
];

const stats = [
  { value: '500+', label: 'Cities Covered', icon: '🌆' },
  { value: '78%', label: 'DIY PM2.5 Reduction', icon: '💨' },
  { value: '24/7', label: 'Real-time Monitoring', icon: '📡' },
  { value: '6+', label: 'Lab-Backed Protocols', icon: '🧪' },
];

const impactNumbers = [
  { current: '285', unit: 'µg/m³', label: 'Peak Winter Smog AQI', color: 'text-red-400' },
  { current: '15', unit: 'µg/m³', label: 'WHO 24h Safe PM2.5', color: 'text-emerald-400' },
  { current: '19×', unit: '', label: 'Above Safe Guideline', color: 'text-amber-400' },
  { current: '7M+', unit: '', label: 'Annual Pollution Deaths', color: 'text-rose-400' },
];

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
        {/* Hero Section */}
        <section className="min-h-screen flex flex-col items-center justify-center px-4 pt-16 text-center">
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

          <p className="text-base sm:text-lg text-gray-400 max-w-2xl mb-10">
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
                className={`w-3 h-3 rounded-full ${
                  currentAQI > 200 ? 'bg-red-500' : 'bg-orange-500'
                } animate-pulse`}
              />
              <span className="text-sm text-gray-300">Live Sample Delhi Winter AQI</span>
            </div>
            <span className={`text-3xl font-bold ${currentAQI > 200 ? 'text-red-400' : 'text-orange-400'}`}>
              {currentAQI}
            </span>
            <span className="text-sm text-gray-400">
              {currentAQI > 200 ? '⚠️ Very Unhealthy' : '😷 Unhealthy for Sensitive Groups'}
            </span>
          </div>
        </section>

        {/* Crisis Numbers */}
        <section className="py-20 px-4" aria-labelledby="crisis-heading">
          <div className="max-w-6xl mx-auto">
            <h2 id="crisis-heading" className="text-3xl font-bold text-center mb-4">
              The Winter Smog Crisis
            </h2>
            <p className="text-gray-300 text-center mb-12 max-w-2xl mx-auto">
              Millions of families breathe toxic inversion smog daily. VāyuGuard turns real-time air data into protective household decisions with measurable impact.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {impactNumbers.map((stat, i) => (
                <div key={i} className="glass-card p-6 text-center">
                  <div className={`text-4xl font-black ${stat.color}`}>
                    {stat.current}
                    <span className="text-lg">{stat.unit}</span>
                  </div>
                  <div className="text-sm text-gray-300 mt-2">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-20 px-4" aria-labelledby="features-heading">
          <div className="max-w-6xl mx-auto">
            <h2 id="features-heading" className="text-3xl font-bold text-center mb-4">
              Your Complete Smog Defense Arsenal
            </h2>
            <p className="text-gray-300 text-center mb-12 max-w-2xl mx-auto">
              Six integrated modules working together to protect vulnerable family members and reduce your household emission footprint.
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, i) => (
                <Link
                  key={i}
                  href={feature.href}
                  className="glass-card-hover p-6 group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <div
                    aria-hidden="true"
                    className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform`}
                  >
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-emerald-300 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-gray-300 text-sm leading-relaxed">{feature.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        <section className="py-16 px-4 border-y border-white/10">
          <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <div aria-hidden="true" className="text-3xl mb-1">
                  {stat.icon}
                </div>
                <div className="text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 px-4" aria-labelledby="how-heading">
          <div className="max-w-4xl mx-auto">
            <h2 id="how-heading" className="text-3xl font-bold text-center mb-12">
              How VāyuGuard Protects Your Family
            </h2>
            <div className="space-y-6">
              {[
                {
                  step: '01',
                  title: 'Detect',
                  desc: 'Real-time AQI monitoring & geolocation with 7-day PM2.5 forecasts for your exact city.',
                  icon: '📡',
                },
                {
                  step: '02',
                  title: 'Personalize',
                  desc: 'Risk engine + Gemini AI evaluate children, elderly, respiratory conditions, home setup, and commute mode.',
                  icon: '🤖',
                },
                {
                  step: '03',
                  title: 'Act',
                  desc: 'Get hour-by-hour low-emission routines and indoor DIY hacks — each showing exact PM2.5 & CO₂ savings.',
                  icon: '⚡',
                },
                {
                  step: '04',
                  title: 'Track',
                  desc: 'Monitor lung intake avoided, trees equivalent planted, and join community clean-air challenges.',
                  icon: '📊',
                },
              ].map((item) => (
                <div key={item.step} className="flex items-start space-x-6 glass-card p-6">
                  <div
                    aria-hidden="true"
                    className="flex-shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center"
                  >
                    <span className="text-2xl">{item.icon}</span>
                  </div>
                  <div>
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-emerald-400 font-mono text-sm">{item.step}</span>
                      <h3 className="text-xl font-bold text-white">{item.title}</h3>
                    </div>
                    <p className="text-gray-300">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl font-bold mb-6">
              Every Breath Counts. <span className="gradient-text">Start Defending Yours.</span>
            </h2>
            <p className="text-gray-300 mb-10 text-lg">
              Turn winter smog alerts into practical, science-backed household action.
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center px-10 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-lg hover:shadow-2xl hover:shadow-emerald-500/30 transition-all duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              Launch VāyuGuard Dashboard →
            </Link>
          </div>
        </section>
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
            <span className="text-sm text-gray-400">VāyuGuard — Built for cleaner urban air</span>
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-400">
            <span>Google Gemini AI + Local Decision Engine</span>
            <span aria-hidden="true">•</span>
            <span>AQI data via WAQI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
