import React, { memo } from 'react';

// Warm glowing Christmas lights & evergreen pine garlands along the top, left, and right edges
const BULB_COLORS = [
  { fill: '#fbbf24', glow: 'rgba(251, 191, 36, 0.85)' },  // Warm Gold
  { fill: '#ef4444', glow: 'rgba(239, 68, 68, 0.78)' },   // Berry Red
  { fill: '#34d399', glow: 'rgba(52, 211, 153, 0.75)' },  // Evergreen
  { fill: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.8)' }   // Icy Blue
];

const SideGarlandStrip = memo(({ side = 'left' }) => {
  const bulbCount = 14;
  const isLeft = side === 'left';

  return (
    <div
      className={`fixed top-14 bottom-0 ${isLeft ? 'left-0' : 'right-0'} pointer-events-none z-[45] overflow-hidden select-none hidden sm:block`}
      style={{ width: '24px' }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 800"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        {/* Vertical Evergreen Cord */}
        <path
          d={isLeft
            ? 'M4,0 Q18,50 4,100 T4,200 T4,300 T4,400 T4,500 T4,600 T4,700 T4,800'
            : 'M20,0 Q6,50 20,100 T20,200 T20,300 T20,400 T20,500 T20,600 T20,700 T20,800'}
          fill="none"
          stroke="#064e3b"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.82"
        />
        <path
          d={isLeft
            ? 'M4,0 Q18,50 4,100 T4,200 T4,300 T4,400 T4,500 T4,600 T4,700 T4,800'
            : 'M20,0 Q6,50 20,100 T20,200 T20,300 T20,400 T20,500 T20,600 T20,700 T20,800'}
          fill="none"
          stroke="#10b981"
          strokeWidth="1.2"
          strokeDasharray="4 6"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Softly Twinkling Vertical Bulbs */}
        {Array.from({ length: bulbCount }).map((_, idx) => {
          const y = ((idx + 0.5) / bulbCount) * 800;
          const sway = Math.abs(Math.sin((y / 100) * Math.PI)) * 8;
          const x = isLeft ? 7 + sway : 17 - sway;
          const color = BULB_COLORS[(idx + (isLeft ? 0 : 2)) % BULB_COLORS.length];
          const duration = `${2.4 + (idx % 4) * 0.45}s`;
          const delay = `${(idx % 5) * 0.35}s`;

          return (
            <g key={idx}>
              <circle
                cx={x}
                cy={y}
                r="3.2"
                fill={color.fill}
                className="xmas-bulb"
                style={{
                  transformOrigin: `${x}px ${y}px`,
                  animationDuration: duration,
                  animationDelay: delay,
                  filter: `drop-shadow(0 0 5px ${color.glow})`
                }}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
});
SideGarlandStrip.displayName = 'SideGarlandStrip';

export const ChristmasFairyLights = memo(() => {
  const bulbCount = 24;

  return (
    <>
      {/* Top Garland */}
      <div
        className="fixed top-0 left-0 right-0 pointer-events-none z-[60] overflow-hidden select-none"
        style={{ height: '26px' }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1200 26"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          <path
            d="M0,3 Q75,18 150,3 T300,3 T450,3 T600,3 T750,3 T900,3 T1050,3 T1200,3"
            fill="none"
            stroke="#064e3b"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M0,3 Q75,18 150,3 T300,3 T450,3 T600,3 T750,3 T900,3 T1050,3 T1200,3"
            fill="none"
            stroke="#10b981"
            strokeWidth="1.6"
            strokeDasharray="5 6"
            strokeLinecap="round"
            opacity="0.5"
          />

          {Array.from({ length: bulbCount }).map((_, idx) => {
            const x = ((idx + 0.5) / bulbCount) * 1200;
            const sag = Math.abs(Math.sin((x / 150) * Math.PI)) * 9;
            const y = 6 + sag;
            const color = BULB_COLORS[idx % BULB_COLORS.length];
            const duration = `${2.2 + (idx % 4) * 0.5}s`;
            const delay = `${(idx % 5) * 0.3}s`;

            return (
              <g key={idx}>
                <rect x={x - 1.4} y={y - 2.5} width="2.8" height="3" rx="0.7" fill="#0f292b" />
                <circle
                  cx={x}
                  cy={y + 3.5}
                  r="3.4"
                  fill={color.fill}
                  className="xmas-bulb"
                  style={{
                    transformOrigin: `${x}px ${y + 3.5}px`,
                    animationDuration: duration,
                    animationDelay: delay,
                    filter: `drop-shadow(0 0 5px ${color.glow})`
                  }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Left & Right Vertical Lights */}
      <SideGarlandStrip side="left" />
      <SideGarlandStrip side="right" />
    </>
  );
});

ChristmasFairyLights.displayName = 'ChristmasFairyLights';
