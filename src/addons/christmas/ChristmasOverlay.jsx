import React, { memo } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { ChristmasFairyLights } from './ChristmasFairyLights';
import './christmas.css';

// Lightweight deterministic snowflakes (pure CSS animation, non-blocking)
const SNOWFLAKES = [
  { left: '4%',  size: 13, duration: '11s', delay: '0s',    glyph: '❄' },
  { left: '10%', size: 9,  duration: '14s', delay: '-3s',   glyph: '•' },
  { left: '16%', size: 15, duration: '12s', delay: '-6s',   glyph: '❅' },
  { left: '22%', size: 10, duration: '16s', delay: '-2s',   glyph: '❄' },
  { left: '29%', size: 12, duration: '13s', delay: '-8s',   glyph: '❆' },
  { left: '35%', size: 8,  duration: '15s', delay: '-4s',   glyph: '•' },
  { left: '41%', size: 14, duration: '11.5s', delay: '-1s', glyph: '❄' },
  { left: '48%', size: 10, duration: '17s', delay: '-9s',   glyph: '❅' },
  { left: '54%', size: 16, duration: '12.5s', delay: '-5s', glyph: '❄' },
  { left: '61%', size: 9,  duration: '14.5s', delay: '-7s', glyph: '•' },
  { left: '67%', size: 13, duration: '13.5s', delay: '-2.5s', glyph: '❆' },
  { left: '73%', size: 11, duration: '15.5s', delay: '-10s', glyph: '❄' },
  { left: '79%', size: 14, duration: '11.8s', delay: '-4.2s', glyph: '❅' },
  { left: '85%', size: 9,  duration: '16.2s', delay: '-6.5s', glyph: '•' },
  { left: '91%', size: 15, duration: '12.2s', delay: '-1.8s', glyph: '❄' },
  { left: '96%', size: 11, duration: '14.8s', delay: '-8.4s', glyph: '❆' }
];

const SnowflakeWatermark = () => (
  <svg
    viewBox="0 0 240 240"
    className="w-[460px] h-[460px] max-w-[80vw] max-h-[80vw] text-sky-400/25 xmas-watermark-spin"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
  >
    {[0, 60, 120, 180, 240, 300].map((angle) => (
      <g key={angle} transform={`rotate(${angle} 120 120)`}>
        <line x1="120" y1="120" x2="120" y2="18" />
        <polyline points="106,44 120,30 134,44" />
        <polyline points="100,72 120,54 140,72" />
        <polyline points="108,96 120,84 132,96" />
      </g>
    ))}
    <polygon points="120,98 139,109 139,131 120,142 101,131 101,109" strokeWidth="1.8" />
    <circle cx="120" cy="120" r="8" strokeWidth="1.8" />
  </svg>
);

export const ChristmasOverlay = memo(() => {
  const { themeKey } = useTheme();

  if (themeKey !== 'christmas') return null;

  return (
    <>
      {/* 1. Hanging Pine Garland & Fairy Lights along the top */}
      <ChristmasFairyLights />

      {/* 2. Subtle Rotating Snowflake Background Watermark */}
      <div
        className="fixed inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        <SnowflakeWatermark />
      </div>

      {/* 3. Gentle Falling Snowflakes */}
      <div
        className="fixed inset-0 pointer-events-none z-30 overflow-hidden select-none"
        aria-hidden="true"
      >
        {SNOWFLAKES.map((flake, i) => (
          <span
            key={i}
            className="absolute -top-6 text-sky-300 drop-shadow-[0_1px_2px_rgba(14,165,233,0.25)] xmas-snowflake"
            style={{
              left: flake.left,
              fontSize: `${flake.size}px`,
              animationDuration: flake.duration,
              animationDelay: flake.delay
            }}
          >
            {flake.glyph}
          </span>
        ))}
      </div>
    </>
  );
});

ChristmasOverlay.displayName = 'ChristmasOverlay';

