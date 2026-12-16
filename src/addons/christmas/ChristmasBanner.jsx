import React, { useState, useEffect, useCallback } from 'react';
import { X, Palette, Gift } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { soundEffects } from '../../utils/soundEffects';

const CURRENT_RELEASE_VERSION = '3.26.12';

export const ChristmasBanner = ({ currentUser, onThemeChange }) => {
  const { themeKey, changeTheme } = useTheme();
  const [visible, setVisible] = useState(false);

  const userSuffix = currentUser?.id || 'guest';
  const accountKey = `swift_christmas_3_26_12_announced_${userSuffix}`;
  const versionSeenKey = `swift_last_seen_version_${userSuffix}`;

  useEffect(() => {
    try {
      const alreadyAnnounced = localStorage.getItem(accountKey);
      const lastSeenVersion = localStorage.getItem(versionSeenKey);
      const isNewUpdate = lastSeenVersion !== CURRENT_RELEASE_VERSION;

      if ((!alreadyAnnounced || isNewUpdate) && themeKey !== 'christmas') {
        const timer = setTimeout(() => setVisible(true), 1200);
        return () => clearTimeout(timer);
      }

      if (isNewUpdate) {
        localStorage.setItem(versionSeenKey, CURRENT_RELEASE_VERSION);
      }
    } catch {
      // safe fallback
    }
  }, [accountKey, versionSeenKey, themeKey]);

  const handleDismiss = useCallback(() => {
    setVisible(false);
    try {
      localStorage.setItem(accountKey, 'true');
      localStorage.setItem(versionSeenKey, CURRENT_RELEASE_VERSION);
    } catch {
      // safe fallback
    }
  }, [accountKey, versionSeenKey]);

  useEffect(() => {
    if (!visible) return;
    const autoDismiss = setTimeout(() => {
      handleDismiss();
    }, 15000);
    return () => clearTimeout(autoDismiss);
  }, [visible, handleDismiss]);

  const handleApplyTheme = () => {
    changeTheme('christmas');
    if (typeof onThemeChange === 'function') {
      onThemeChange('christmas');
    }
    soundEffects.playSuccess();
    handleDismiss();
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm sm:max-w-md w-[calc(100%-3rem)] sm:w-auto xmas-banner-animate pointer-events-auto select-none">
      <div className="flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-[#0d2224]/95 text-[#f0f7fa] border border-amber-400/50 shadow-[0_12px_36px_rgba(0,0,0,0.55)] backdrop-blur-md">
        <div className="w-10 h-10 rounded-xl bg-[#123031] border border-amber-400/40 flex items-center justify-center shrink-0">
          <Gift className="w-5 h-5 text-amber-300" />
        </div>
        <div className="pr-1">
          <div className="flex items-center gap-1.5 mb-0.5">
            <strong className="text-amber-300 font-bold text-xs uppercase tracking-wider">New in v{CURRENT_RELEASE_VERSION}</strong>
            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#b91c1c] text-amber-200 border border-amber-400/40 font-semibold">Christmas</span>
          </div>
          <p className="text-xs text-[#b8d0dc] leading-snug">
            Try the new Winter Night Christmas Theme with snowfall &amp; warm lights.
          </p>
        </div>

        <div className="flex items-center gap-1.5 ml-auto shrink-0">
          <button
            onClick={handleApplyTheme}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#b91c1c] hover:bg-[#dc2626] text-white font-bold text-xs border border-amber-400/40 transition-transform active:scale-95 shadow-md cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Try Theme</span>
          </button>

          <button
            onClick={handleDismiss}
            aria-label="Dismiss Christmas theme announcement"
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
