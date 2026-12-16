import React, { memo } from 'react';

// Hanging Pine Garland & Twinkling Christmas Fairy Lights along the top edge
const BULB_COLORS = [
  { fill: '#ef4444', glow: 'rgba(239, 68, 68, 0.65)' },  // Holly Red
  { fill: '#16a34a', glow: 'rgba(22, 163, 74, 0.65)' },  // Pine Green
  { fill: '#f59e0b', glow: 'rgba(245, 158, 11, 0.65)' }, // Warm Gold
  { fill: '#0ea5e9', glow: 'rgba(14, 165, 233, 0.65)' }  // Frost Blue
];

export const ChristmasFairyLights = memo(() => {
  const bulbCount = 24;

  return (
    <div
      className="fixed top-0 left-0 right-0 pointer-events-none z-[60] overflow-hidden select-none"
      style={{ height: '30px' }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 30"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        {/* Pine Garland Swags */}
        <path
          d="M0,4 Q75,20 150,4 T300,4 T450,4 T600,4 T750,4 T900,4 T1050,4 T1200,4"
          fill="none"
          stroke="#166534"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M0,4 Q75,20 150,4 T300,4 T450,4 T600,4 T750,4 T900,4 T1050,4 T1200,4"
          fill="none"
          stroke="#15803d"
          strokeWidth="2"
          strokeDasharray="6 5"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Alternating Twinkling Fairy Bulbs */}
        {Array.from({ length: bulbCount }).map((_, idx) => {
          const x = ((idx + 0.5) / bulbCount) * 1200;
          const sag = Math.abs(Math.sin((x / 150) * Math.PI)) * 10;
          const y = 7 + sag;
          const color = BULB_COLORS[idx % BULB_COLORS.length];
          const duration = `${1.8 + (idx % 4) * 0.45}s`;
          const delay = `${(idx % 5) * 0.25}s`;

          return (
            <g key={idx}>
              <rect x={x - 1.5} y={y - 3} width="3" height="3.5" rx="0.8" fill="#14532d" />
              <circle
                cx={x}
                cy={y + 4}
                r="4"
                fill={color.fill}
                className="xmas-bulb"
                style={{
                  transformOrigin: `${x}px ${y + 4}px`,
                  animationDuration: duration,
                  animationDelay: delay,
                  filter: `drop-shadow(0 0 4px ${color.glow})`
                }}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
});

ChristmasFairyLights.displayName = 'ChristmasFairyLights';

