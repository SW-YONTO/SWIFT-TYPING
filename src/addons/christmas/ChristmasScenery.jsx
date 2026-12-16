import React, { memo } from 'react';
import { Star } from 'lucide-react';

/**
 * Pine branch corners with small ornaments and gold stars to frame hero sections cleanly.
 */
export const HeroPineCorners = memo(() => (
  <>
    <svg
      className="pointer-events-none select-none absolute -top-2 -left-2 w-24 h-20 opacity-85"
      viewBox="0 0 100 80"
      fill="none"
      aria-hidden="true"
    >
      <path d="M2,8 Q28,16 54,6" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
      <path d="M6,10 Q18,34 6,54" stroke="#166534" strokeWidth="4" strokeLinecap="round" />
      <path d="M8,12 Q30,30 42,42" stroke="#14532d" strokeWidth="3" strokeLinecap="round" />
      <circle cx="34" cy="14" r="4" fill="#dc2626" stroke="#fbbf24" strokeWidth="1" />
      <circle cx="15" cy="36" r="3.5" fill="#fbbf24" />
      <circle cx="48" cy="9" r="2.5" fill="#7dd3fc" />
    </svg>
    <svg
      className="pointer-events-none select-none absolute -top-2 -right-2 w-24 h-20 opacity-85"
      viewBox="0 0 100 80"
      fill="none"
      aria-hidden="true"
    >
      <path d="M98,8 Q72,16 46,6" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
      <path d="M94,10 Q82,34 94,54" stroke="#166534" strokeWidth="4" strokeLinecap="round" />
      <path d="M92,12 Q70,30 58,42" stroke="#14532d" strokeWidth="3" strokeLinecap="round" />
      <circle cx="66" cy="14" r="4" fill="#fbbf24" />
      <circle cx="85" cy="36" r="3.5" fill="#dc2626" stroke="#fbbf24" strokeWidth="1" />
      <circle cx="52" cy="9" r="2.5" fill="#7dd3fc" />
    </svg>
  </>
));
HeroPineCorners.displayName = 'HeroPineCorners';

/**
 * Tasteful Santa & Reindeer sleigh silhouette over snowy evergreen pines + wrapped gifts.
 * Used in open hero/footer areas without obscuring content.
 */
export const SantaSleighScene = memo(({ compact = false }) => (
  <div className={`pointer-events-none select-none w-full overflow-hidden ${compact ? 'h-16' : 'h-24'}`} aria-hidden="true">
    <svg viewBox="0 0 720 96" preserveAspectRatio="xMidYMax meet" className="w-full h-full">
      {/* Subtle twinkling night sky stars */}
      <circle cx="68" cy="20" r="1.5" fill="#fbbf24" opacity="0.85" />
      <circle cx="148" cy="12" r="1.2" fill="#e0f2fe" opacity="0.7" />
      <circle cx="242" cy="26" r="1.6" fill="#fbbf24" opacity="0.8" />
      <circle cx="485" cy="16" r="1.4" fill="#7dd3fc" opacity="0.75" />
      <circle cx="620" cy="22" r="1.8" fill="#fbbf24" opacity="0.9" />
      <circle cx="675" cy="14" r="1.2" fill="#e0f2fe" opacity="0.7" />

      {/* Warm golden crescent moon */}
      <path d="M62,30 A14,14 0 1,1 74,48 A11,11 0 1,0 62,30 Z" fill="#fbbf24" opacity="0.85" />

      {/* Santa's Sleigh & Reindeer Silhouette gliding in upper right */}
      <g transform="translate(360, 12)" opacity="0.9">
        {/* Reins */}
        <path d="M68,26 Q115,24 166,20" stroke="#fbbf24" strokeWidth="1" strokeDasharray="2 2" opacity="0.7" fill="none" />
        {/* Lead Reindeer */}
        <g transform="translate(154, 8)">
          <ellipse cx="14" cy="16" rx="10" ry="5" fill="#cbd5e1" />
          <path d="M21,14 L26,6 L29,7 L25,15 Z" fill="#cbd5e1" />
          <circle cx="29" cy="6" r="1.8" fill="#ef4444" /> {/* Rudolph nose */}
          <path d="M24,6 L22,1 M24,6 L27,1" stroke="#fbbf24" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M8,19 L5,28 M11,19 L12,28 M18,19 L20,28 M21,19 L25,27" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
        </g>
        {/* Second Reindeer */}
        <g transform="translate(114, 11)">
          <ellipse cx="14" cy="16" rx="9.5" ry="4.8" fill="#94a3b8" />
          <path d="M20,14 L25,6 L28,7 L24,15 Z" fill="#94a3b8" />
          <path d="M23,6 L21,2 M23,6 L26,2" stroke="#cbd5e1" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M8,19 L6,27 M12,19 L13,27 M18,19 L21,27" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" />
        </g>
        {/* Sleigh & Santa */}
        <path d="M18,28 C26,34 58,34 68,26 L72,22" stroke="#fbbf24" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M24,20 L62,20 L58,29 L26,29 Z" fill="#dc2626" stroke="#fbbf24" strokeWidth="1.2" />
        {/* Gift sack */}
        <circle cx="34" cy="16" r="6" fill="#15803d" stroke="#fbbf24" strokeWidth="1" />
        {/* Santa */}
        <circle cx="48" cy="14" r="4.5" fill="#dc2626" />
        <circle cx="49" cy="9" r="3" fill="#fde68a" />
        <path d="M46,7 L51,4 L53,8 Z" fill="#dc2626" />
        <circle cx="53.5" cy="4.5" r="1.2" fill="#ffffff" />
      </g>

      {/* Snowy Hills + Evergreen Pine Silhouettes + Tiny Wrapped Gifts */}
      <path d="M0,88 Q180,68 360,82 T720,80 L720,96 L0,96 Z" fill="#0b2227" />
      <g fill="#0e3a33">
        <polygon points="36,56 18,88 54,88" />
        <polygon points="62,64 48,88 76,88" />
        <polygon points="186,60 170,86 202,86" />
        <polygon points="520,58 502,86 538,86" />
        <polygon points="658,54 638,86 678,86" />
        <polygon points="684,62 670,86 698,86" />
      </g>
      {/* Tiny Wrapped Gifts */}
      <g transform="translate(88, 76)">
        <rect width="12" height="10" rx="1.5" fill="#dc2626" />
        <rect x="5" width="2" height="10" fill="#fbbf24" />
        <rect y="4" width="12" height="2" fill="#fbbf24" />
      </g>
      <g transform="translate(104, 79)">
        <rect width="9" height="7" rx="1" fill="#16a34a" />
        <rect x="3.8" width="1.5" height="7" fill="#fbbf24" />
      </g>
      <g transform="translate(612, 76)">
        <rect width="11" height="9" rx="1.5" fill="#b91c1c" />
        <rect x="4.5" width="2" height="9" fill="#fbbf24" />
        <rect y="3.5" width="11" height="2" fill="#fbbf24" />
      </g>
    </svg>
  </div>
));
SantaSleighScene.displayName = 'SantaSleighScene';

/**
 * Festive Christmas ribbon progress bar with gold trim and star milestones.
 */
export const ChristmasRibbonBar = memo(({ progress = 0, showMilestones = true }) => {
  const clamped = Math.max(0, Math.min(100, Number(progress) || 0));
  const milestones = [25, 50, 75, 100];

  return (
    <div className="relative w-full py-1">
      <div
        className="w-full h-4 rounded-full bg-[#081722] border border-amber-400/45 shadow-inner overflow-hidden relative"
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {/* Festive Ribbon Band */}
        <div
          className="h-full rounded-full transition-all duration-500 ease-out relative overflow-hidden"
          style={{
            width: `${clamped}%`,
            background: 'linear-gradient(90deg, #166534 0%, #b91c1c 55%, #dc2626 82%, #f59e0b 100%)',
            boxShadow: 'inset 0 1px 0 rgba(251, 191, 36, 0.45), 0 0 10px rgba(245, 158, 11, 0.35)'
          }}
        >
          {/* Subtle gold ribbon pinstripe */}
          <div
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] opacity-55"
            style={{ background: 'linear-gradient(90deg, rgba(251,191,36,0.2), rgba(251,191,36,0.9))' }}
          />
          <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/15 to-transparent animate-shine" />
        </div>
      </div>

      {/* Star Milestones */}
      {showMilestones && (
        <div className="pointer-events-none absolute inset-0 flex items-center" aria-hidden="true">
          {milestones.map((m) => {
            const reached = clamped >= m;
            return (
              <div
                key={m}
                className="absolute -translate-x-1/2 flex items-center justify-center"
                style={{ left: `${m === 100 ? 98.5 : m}%` }}
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-300 ${
                    reached
                      ? 'bg-amber-400 border-amber-200 text-[#07131e] shadow-[0_0_8px_rgba(251,191,36,0.75)] scale-105'
                      : 'bg-[#091824] border-emerald-700/60 text-slate-500'
                  }`}
                >
                  <Star className={`w-2.5 h-2.5 ${reached ? 'fill-current' : ''}`} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});
ChristmasRibbonBar.displayName = 'ChristmasRibbonBar';

/**
 * Non-blocking wrapped gift pop-open animation with subtle gold stars/confetti on Results.
 */
export const ChristmasGiftReveal = memo(() => (
  <div className="relative inline-flex items-center justify-center w-14 h-14 xmas-gift-pop select-none" aria-hidden="true">
    {/* Confetti / Stars burst */}
    <span className="xmas-confetti-piece absolute text-amber-300 text-xs" style={{ '--tx': '-22px', '--ty': '-20px', '--rot': '-30deg' }}>★</span>
    <span className="xmas-confetti-piece absolute text-red-400 text-xs" style={{ '--tx': '22px', '--ty': '-18px', '--rot': '35deg' }}>✦</span>
    <span className="xmas-confetti-piece absolute text-emerald-300 text-[10px]" style={{ '--tx': '-16px', '--ty': '14px', '--rot': '-45deg' }}>❄</span>
    <span className="xmas-confetti-piece absolute text-sky-300 text-xs" style={{ '--tx': '20px', '--ty': '12px', '--rot': '25deg' }}>★</span>

    {/* Gift Box SVG */}
    <svg viewBox="0 0 48 48" className="w-12 h-12 drop-shadow-[0_4px_12px_rgba(251,191,36,0.35)]">
      {/* Box body */}
      <rect x="8" y="20" width="32" height="22" rx="3" fill="#b91c1c" stroke="#fbbf24" strokeWidth="1.5" />
      <rect x="22" y="20" width="4" height="22" fill="#fbbf24" />
      {/* Popping lid */}
      <g className="xmas-gift-lid">
        <rect x="6" y="14" width="36" height="7" rx="2" fill="#dc2626" stroke="#fbbf24" strokeWidth="1.5" />
        <rect x="22" y="14" width="4" height="7" fill="#fbbf24" />
        {/* Ribbon bow */}
        <path d="M24,14 C19,7 13,10 17,14 Z" fill="#fbbf24" />
        <path d="M24,14 C29,7 35,10 31,14 Z" fill="#fbbf24" />
      </g>
    </svg>
  </div>
));
ChristmasGiftReveal.displayName = 'ChristmasGiftReveal';

