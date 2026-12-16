import React, { memo, useEffect, useRef } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { ChristmasFairyLights } from './ChristmasFairyLights';
import './christmas.css';

// Subtle falling snowflakes varied in size, speed, drift, and opacity (never obscuring text)
const SNOWFLAKES = [
  { left: '3%',  size: 11, duration: '13s',   delay: '0s',    opacity: 0.44, drift: '18px',  glyph: '❄' },
  { left: '8%',  size: 8,  duration: '17s',   delay: '-4s',   opacity: 0.30, drift: '-14px', glyph: '•' },
  { left: '14%', size: 13, duration: '14.5s', delay: '-7s',   opacity: 0.38, drift: '22px',  glyph: '❅' },
  { left: '21%', size: 9,  duration: '18s',   delay: '-2s',   opacity: 0.24, drift: '-18px', glyph: '•' },
  { left: '28%', size: 10, duration: '15.5s', delay: '-9s',   opacity: 0.28, drift: '16px',  glyph: '❄' },
  { left: '36%', size: 8,  duration: '19s',   delay: '-5s',   opacity: 0.20, drift: '-12px', glyph: '•' },
  { left: '44%', size: 11, duration: '16s',   delay: '-1s',   opacity: 0.22, drift: '14px',  glyph: '❆' },
  { left: '53%', size: 9,  duration: '17.5s', delay: '-11s',  opacity: 0.20, drift: '-16px', glyph: '•' },
  { left: '62%', size: 12, duration: '14s',   delay: '-6s',   opacity: 0.26, drift: '20px',  glyph: '❄' },
  { left: '70%', size: 8,  duration: '18.5s', delay: '-8s',   opacity: 0.22, drift: '-14px', glyph: '•' },
  { left: '78%', size: 13, duration: '13.5s', delay: '-3s',   opacity: 0.34, drift: '18px',  glyph: '❅' },
  { left: '85%', size: 10, duration: '16.5s', delay: '-10s',  opacity: 0.32, drift: '-20px', glyph: '❄' },
  { left: '91%', size: 14, duration: '12.5s', delay: '-2.5s', opacity: 0.42, drift: '15px',  glyph: '❆' },
  { left: '96%', size: 9,  duration: '15s',   delay: '-6.5s', opacity: 0.32, drift: '-12px', glyph: '•' }
];

const SKY_STARS = [
  { x: '7%',  y: '14%', r: 1.5, delay: '0s' },
  { x: '16%', y: '22%', r: 1.2, delay: '0.7s' },
  { x: '27%', y: '11%', r: 1.8, delay: '1.3s' },
  { x: '39%', y: '18%', r: 1.2, delay: '0.4s' },
  { x: '52%', y: '10%', r: 1.6, delay: '1.9s' },
  { x: '66%', y: '16%', r: 1.4, delay: '0.9s' },
  { x: '77%', y: '12%', r: 1.8, delay: '1.5s' },
  { x: '89%', y: '21%', r: 1.4, delay: '0.2s' },
  { x: '94%', y: '13%', r: 1.6, delay: '1.1s' }
];

const PineTile = ({ fill, treeCount = 12, height = 160, baseOffset = 18 }) => (
  <svg viewBox={`0 0 1440 ${height}`} preserveAspectRatio="none" className="w-1/2 h-full shrink-0">
    <path
      d={`M0,${height} L0,${height - baseOffset - 22} Q240,${height - baseOffset - 48} 480,${height - baseOffset - 24} T960,${height - baseOffset - 32} T1440,${height - baseOffset - 22} L1440,${height} Z`}
      fill={fill}
      opacity="0.7"
    />
    {Array.from({ length: treeCount }).map((_, idx) => {
      const x = ((idx + 0.45) / treeCount) * 1440;
      const scale = 0.8 + (idx % 3) * 0.24;
      const topY = height - baseOffset - 88 * scale;
      return (
        <g key={idx} transform={`translate(${x}, ${topY}) scale(${scale})`} fill={fill}>
          <polygon points="0,0 -20,34 20,34" />
          <polygon points="0,20 -26,56 26,56" />
          <polygon points="0,42 -32,84 32,84" />
        </g>
      );
    })}
  </svg>
);

export const ChristmasOverlay = memo(() => {
  const { themeKey } = useTheme();
  const farParallaxRef = useRef(null);
  const nearParallaxRef = useRef(null);
  const mainTreeRef = useRef(null);

  // Scroll + subtle mouse parallax depth on top of continuous forest drift
  useEffect(() => {
    if (themeKey !== 'christmas') return;
    const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReduced) return;

    let rafId = 0;
    let scrollY = window.scrollY || 0;
    let mouseX = 0;

    const applyDepth = () => {
      rafId = 0;
      if (farParallaxRef.current) {
        farParallaxRef.current.style.transform = `translate3d(${mouseX * -10}px, ${Math.min(scrollY * 0.04, 24)}px, 0)`;
      }
      if (nearParallaxRef.current) {
        nearParallaxRef.current.style.transform = `translate3d(${mouseX * -22}px, ${Math.min(scrollY * 0.02, 14)}px, 0)`;
      }
      if (mainTreeRef.current) {
        mainTreeRef.current.style.transform = `translate3d(${mouseX * -14}px, ${Math.min(scrollY * 0.015, 12)}px, 0)`;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(applyDepth);
    };

    const onScroll = () => {
      scrollY = window.scrollY || 0;
      schedule();
    };

    const onMouseMove = (e) => {
      mouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      schedule();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [themeKey]);

  if (themeKey !== 'christmas') return null;

  return (
    <>
      {/* 1. Top, Left, & Right Hanging Christmas Lights */}
      <ChristmasFairyLights />

      {/* 2. Sky Stars, Crescent Moon & Subtle Edge Light Flares */}
      <div
        className="fixed inset-0 pointer-events-none z-[1] overflow-hidden select-none"
        aria-hidden="true"
      >
        <div
          className="absolute -top-24 -left-24 w-80 h-80 rounded-full blur-3xl opacity-25"
          style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.32) 0%, transparent 70%)' }}
        />
        <div
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-25"
          style={{ background: 'radial-gradient(circle, rgba(125,211,252,0.28) 0%, transparent 70%)' }}
        />

        {/* Twinkling Night Stars */}
        {SKY_STARS.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-amber-200 xmas-bulb"
            style={{
              left: s.x,
              top: s.y,
              width: `${s.r * 2.5}px`,
              height: `${s.r * 2.5}px`,
              animationDuration: '3.2s',
              animationDelay: s.delay,
              boxShadow: '0 0 6px rgba(251, 191, 36, 0.75)'
            }}
          />
        ))}

        {/* Warm Crescent Moon on upper-right sky */}
        <svg className="absolute top-20 right-14 w-14 h-14 opacity-55" viewBox="0 0 64 64" fill="none">
          <path
            d="M38 10 A20 20 0 1 0 54 42 A16 16 0 1 1 38 10 Z"
            fill="#fbbf24"
            style={{ filter: 'drop-shadow(0 0 10px rgba(251, 191, 36, 0.45))' }}
          />
        </svg>
      </div>

      {/* 3. Larger Left-to-Right Parallax Santa & 4 Reindeer Gliding Across the Sky */}
      <div
        className="fixed top-16 left-0 right-0 h-28 pointer-events-none z-[3] overflow-hidden select-none"
        aria-hidden="true"
      >
        <div className="xmas-santa-glide inline-block">
          <svg width="390" height="98" viewBox="0 0 390 98" fill="none">
            {/* Warm Golden Stardust Trail */}
            <circle cx="14" cy="64" r="2" fill="#fbbf24" opacity="0.35" />
            <circle cx="30" cy="58" r="2.4" fill="#fbbf24" opacity="0.55" />
            <circle cx="48" cy="66" r="1.8" fill="#7dd3fc" opacity="0.48" />
            <circle cx="62" cy="60" r="2.2" fill="#fbbf24" opacity="0.65" />

            {/* Detailed Sleigh */}
            <path d="M58,68 C70,80 122,80 142,64 L149,54" stroke="#fbbf24" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M74,64 L78,73 M118,64 L115,73" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M66,46 L132,46 L124,65 L72,65 Z" fill="#b91c1c" stroke="#fbbf24" strokeWidth="1.6" />
            <path d="M62,46 C64,38 76,38 78,46" fill="#dc2626" stroke="#fbbf24" strokeWidth="1.4" />

            {/* Gift Sack & Santa */}
            <circle cx="84" cy="39" r="10.5" fill="#15803d" stroke="#fbbf24" strokeWidth="1.3" />
            <rect x="78" y="30" width="5" height="6" rx="1" fill="#dc2626" />
            <circle cx="107" cy="37" r="8" fill="#dc2626" />
            <circle cx="108" cy="27" r="5" fill="#fde68a" />
            {/* White beard */}
            <path d="M104,29 Q108,36 113,29 Z" fill="#f8fafc" />
            {/* Santa hat */}
            <path d="M102,24 L112,16 L116,24 Z" fill="#dc2626" />
            <circle cx="116.5" cy="17.5" r="2.2" fill="#ffffff" />

            {/* Golden Reins */}
            <path d="M134,54 Q215,50 342,40" stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="3 3" opacity="0.7" fill="none" />

            {/* 4 Reindeer in Staggered Gallop */}
            {[178, 228, 280, 334].map((rx, idx) => {
              const isLead = idx === 3;
              const bodyFill = isLead ? '#e2e8f0' : idx % 2 === 0 ? '#94a3b8' : '#cbd5e1';
              const ry = 29 - idx * 2.5;
              return (
                <g key={rx} transform={`translate(${rx}, ${ry})`}>
                  <ellipse cx="18" cy="22" rx="14" ry="7" fill={bodyFill} />
                  <path d="M28,19 L36,7 L40,9 L33,22 Z" fill={bodyFill} />
                  {/* Snout */}
                  <ellipse cx="40" cy="9" rx="4.2" ry="2.6" fill={bodyFill} />
                  {isLead && (
                    <circle
                      cx="44"
                      cy="9"
                      r="2.8"
                      fill="#ef4444"
                      style={{ filter: 'drop-shadow(0 0 6px rgba(239, 68, 68, 0.9))' }}
                    />
                  )}
                  {/* Antlers */}
                  <path d="M34,7 L31,0 M34,7 L38,0 M31,3 L28,2" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
                  {/* Galloping legs */}
                  <path d="M10,27 L4,39 M15,27 L17,40 M25,27 L30,38 M29,26 L38,35" stroke={bodyFill} strokeWidth="2.1" strokeLinecap="round" />
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* 4. Multi-Layer Moving Parallax Pine Forest + Main Decorated Pine Tree */}
      <div
        className="fixed inset-x-0 bottom-0 pointer-events-none z-[2] overflow-hidden select-none"
        style={{ height: '240px' }}
        aria-hidden="true"
      >
        {/* Distant Parallax Pine Ridge */}
        <div ref={farParallaxRef} className="absolute inset-0">
          <div className="xmas-parallax-far flex w-[200%] h-48 absolute bottom-0 left-0 opacity-65">
            <PineTile fill="#0a242e" treeCount={14} height={190} baseOffset={22} />
            <PineTile fill="#0a242e" treeCount={14} height={190} baseOffset={22} />
          </div>
        </div>

        {/* Midground Moving Evergreen Forest */}
        <div ref={nearParallaxRef} className="absolute inset-0">
          <div className="xmas-parallax-near flex w-[200%] h-36 absolute bottom-0 left-0 opacity-85">
            <PineTile fill="#0b312a" treeCount={11} height={150} baseOffset={10} />
            <PineTile fill="#0b312a" treeCount={11} height={150} baseOffset={10} />
          </div>
        </div>

        {/* Main Decorated Background Pine Tree (bottom-right, atmospheric opacity) */}
        <div
          ref={mainTreeRef}
          className="hidden md:block absolute right-8 bottom-0 opacity-65 transition-transform duration-150 ease-out"
          style={{ width: '235px', height: '290px' }}
        >
          <svg viewBox="0 0 235 290" className="w-full h-full" fill="none">
            {/* Soft golden background glow */}
            <circle cx="118" cy="155" r="95" fill="rgba(251, 191, 36, 0.09)" />
            {/* Trunk */}
            <rect x="105" y="248" width="26" height="42" rx="4" fill="#422616" />
            {/* Layered Evergreen Boughs */}
            <polygon points="118,32 64,106 172,106" fill="#0f4234" />
            <polygon points="118,74 48,162 188,162" fill="#0d382c" />
            <polygon points="118,118 32,216 204,216" fill="#0b2f25" />
            <polygon points="118,162 18,256 218,256" fill="#08261e" />
            {/* Glowing Gold Star Topper */}
            <polygon
              points="118,10 123,23 137,23 126,31 130,44 118,36 106,44 110,31 99,23 113,23"
              fill="#fbbf24"
              style={{ filter: 'drop-shadow(0 0 8px rgba(251, 191, 36, 0.8))' }}
            />
            {/* Delicate Gold Garlands */}
            <path d="M78,88 Q118,108 158,88" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 4" opacity="0.7" />
            <path d="M60,144 Q118,168 176,144" stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="4 4" opacity="0.7" />
            <path d="M44,200 Q118,228 192,200" stroke="#fbbf24" strokeWidth="2.4" strokeDasharray="5 4" opacity="0.65" />
            {/* Softly Glowing Ornament Lights */}
            {[
              { x: 102, y: 84,  c: '#ef4444', d: '2.2s' },
              { x: 134, y: 92,  c: '#7dd3fc', d: '2.8s' },
              { x: 84,  y: 138, c: '#fbbf24', d: '2.5s' },
              { x: 120, y: 150, c: '#ef4444', d: '3.1s' },
              { x: 152, y: 140, c: '#34d399', d: '2.4s' },
              { x: 66,  y: 196, c: '#7dd3fc', d: '2.9s' },
              { x: 108, y: 206, c: '#fbbf24', d: '2.3s' },
              { x: 148, y: 198, c: '#ef4444', d: '2.7s' },
              { x: 178, y: 234, c: '#fbbf24', d: '2.6s' },
              { x: 74,  y: 238, c: '#ef4444', d: '3.0s' },
              { x: 126, y: 242, c: '#34d399', d: '2.4s' }
            ].map((orb, idx) => (
              <circle
                key={idx}
                cx={orb.x}
                cy={orb.y}
                r="4"
                fill={orb.c}
                className="xmas-bulb"
                style={{
                  transformOrigin: `${orb.x}px ${orb.y}px`,
                  animationDuration: orb.d,
                  filter: `drop-shadow(0 0 5px ${orb.c})`
                }}
              />
            ))}
            {/* Wrapped Gifts at Base */}
            <g transform="translate(52, 262)">
              <rect width="24" height="20" rx="2.5" fill="#b91c1c" />
              <rect x="10" width="4" height="20" fill="#fbbf24" />
              <rect y="8" width="24" height="4" fill="#fbbf24" />
            </g>
            <g transform="translate(154, 265)">
              <rect width="20" height="17" rx="2" fill="#15803d" />
              <rect x="8" width="4" height="17" fill="#fbbf24" />
              <rect y="7" width="20" height="3" fill="#fbbf24" />
            </g>
          </svg>
        </div>
      </div>

      {/* 5. Gentle Non-Blocking Falling Snowflakes */}
      <div
        className="fixed inset-0 pointer-events-none z-[12] overflow-hidden select-none"
        aria-hidden="true"
      >
        {SNOWFLAKES.map((flake, i) => (
          <span
            key={i}
            className="absolute -top-6 text-sky-100 xmas-snowflake"
            style={{
              left: flake.left,
              fontSize: `${flake.size}px`,
              '--flake-opacity': flake.opacity,
              '--flake-drift': flake.drift,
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
