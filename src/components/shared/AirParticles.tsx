'use client';

import React, { useMemo } from 'react';

interface AirParticlesProps {
  aqi: number;
  className?: string;
}

export default function AirParticles({ aqi, className = '' }: AirParticlesProps) {
  const particles = useMemo(() => {
    const count = Math.min(Math.floor(aqi / 12) + 5, 36);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      size: ((i * 7) % 6) + (aqi > 200 ? 4 : 2),
      left: (i * 29) % 100,
      top: (i * 43) % 100,
      duration: 12 + (i % 15),
      delay: (i % 8) * 1.2,
      opacity: Math.min(0.1 + (aqi / 500) * 0.25, 0.35),
    }));
  }, [aqi]);

  const getParticleColor = (aqiValue: number) => {
    if (aqiValue <= 50) return 'bg-green-400';
    if (aqiValue <= 100) return 'bg-yellow-400';
    if (aqiValue <= 150) return 'bg-orange-400';
    if (aqiValue <= 200) return 'bg-red-400';
    if (aqiValue <= 300) return 'bg-purple-400';
    return 'bg-red-800';
  };

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden pointer-events-none motion-reduce:hidden ${className}`}
    >
      {particles.map((p) => (
        <div
          key={p.id}
          className={`floating-particle ${getParticleColor(aqi)}`}
          style={
            {
              width: p.size,
              height: p.size,
              left: `${p.left}%`,
              top: `${p.top}%`,
              opacity: p.opacity,
              '--duration': `${p.duration}s`,
              '--delay': `${p.delay}s`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
