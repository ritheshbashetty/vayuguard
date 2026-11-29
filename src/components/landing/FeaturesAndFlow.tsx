'use client';

import React from 'react';
import Link from 'next/link';

const FEATURES = [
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
    description: 'Science-backed DIY air purification hacks with room-by-room PM2.5 simulator.',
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

const IMPACT_NUMBERS = [
  { current: '285', unit: 'µg/m³', label: 'Peak Winter Smog AQI', color: 'text-red-400' },
  { current: '15', unit: 'µg/m³', label: 'WHO 24h Safe PM2.5', color: 'text-emerald-400' },
  { current: '19×', unit: '', label: 'Above Safe Guideline', color: 'text-amber-400' },
  { current: '7M+', unit: '', label: 'Annual Pollution Deaths', color: 'text-rose-400' },
];

const STATS = [
  { value: '500+', label: 'Cities Covered', icon: '🌆' },
  { value: '78%', label: 'DIY PM2.5 Reduction', icon: '💨' },
  { value: '24/7', label: 'Real-time Monitoring', icon: '📡' },
  { value: '6+', label: 'Lab-Backed Protocols', icon: '🧪' },
];

const STEPS = [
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
];

export default function FeaturesAndFlow() {
  return (
    <>
      <section className="py-20 px-4" aria-labelledby="crisis-heading">
        <div className="max-w-6xl mx-auto">
          <h2 id="crisis-heading" className="text-3xl font-bold text-center mb-4">
            The Winter Smog Crisis
          </h2>
          <p className="text-gray-300 text-center mb-12 max-w-2xl mx-auto">
            Millions of families breathe toxic inversion smog daily. VāyuGuard turns real-time air data into protective household decisions with measurable impact.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {IMPACT_NUMBERS.map((stat, i) => (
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

      <section className="py-20 px-4" aria-labelledby="features-heading">
        <div className="max-w-6xl mx-auto">
          <h2 id="features-heading" className="text-3xl font-bold text-center mb-4">
            Your Complete Smog Defense Arsenal
          </h2>
          <p className="text-gray-300 text-center mb-12 max-w-2xl mx-auto">
            Six integrated modules working together to protect vulnerable family members and reduce your household emission footprint.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature) => (
              <Link
                key={feature.title}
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

      <section className="py-16 px-4 border-y border-white/10" aria-label="Platform highlights">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <div aria-hidden="true" className="text-3xl mb-1">
                {stat.icon}
              </div>
              <div className="text-3xl font-bold gradient-text">{stat.value}</div>
              <div className="text-sm text-gray-300 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 px-4" aria-labelledby="how-heading">
        <div className="max-w-4xl mx-auto">
          <h2 id="how-heading" className="text-3xl font-bold text-center mb-12">
            How VāyuGuard Protects Your Family
          </h2>
          <div className="space-y-6">
            {STEPS.map((item) => (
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

      <section className="py-24 px-4 text-center" aria-label="Get started">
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
    </>
  );
}
