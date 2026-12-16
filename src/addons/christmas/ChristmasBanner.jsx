import React, { useState, useEffect, useCallback } from 'react';
import { X, Palette } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { soundEffects } from '../../utils/soundEffects';

const CURRENT_RELEASE_VERSION = '3.26.12';

export const ChristmasBanner = ({ currentUser, onThemeChange }) => {
  const { themeKey, changeTheme } = useTheme();
  const [visible, setVisible] = useState(false);

  // Per-account announcement key so every user (and users updating to v3.26.12) sees it once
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

  // Auto-dismiss after 15s so it never lingers if ignored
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
      <div className="flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-white/95 text-slate-900 border-2 border-red-300 shadow-[0_12px_36px_rgba(220,38,38,0.22)] backdrop-blur-md">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-50 to-emerald-50 border border-red-200 flex items-center justify-center text-xl shrink-0">
          🎄
        </div>
        <div className="pr-1">
          <div className="flex items-center gap-1.5 mb-0.5">
            <strong className="text-red-600 font-bold text-xs uppercase tracking-wider">New in v{CURRENT_RELEASE_VERSION}!</strong>
            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">Festive</span>
          </div>
          <p className="text-xs text-slate-600 leading-snug">
            Try the new Frosty Christmas Theme with snowfall &amp; garland lights.
          </p>
        </div>

        <div className="flex items-center gap-1.5 ml-auto shrink-0">
          <button
            onClick={handleApplyTheme}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-emerald-700 hover:from-red-500 hover:to-emerald-600 text-white font-bold text-xs transition-transform active:scale-95 shadow-md cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Try Theme</span>
          </button>

          <button
            onClick={handleDismiss}
            aria-label="Dismiss Christmas theme announcement"
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

