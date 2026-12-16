import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { 
  RotateCcw, 
  Trophy, 
  Target, 
  Zap, 
  Clock, 
  Type, 
  AlertCircle,
  TrendingUp,
  Award,
  Star,
  Home,
  ChevronRight,
  Keyboard
} from 'lucide-react';
import { typingLessons } from '../data/lessons';
import { useTheme } from '../contexts/ThemeContext';
import { weakKeyManager } from '../utils/weakKeyManager';
import { ChristmasGiftReveal } from '../addons/christmas';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// ── Tooltip wrapper ─────────────────────────────────────────────────────────
const ShortcutTooltip = ({ label, keys, children }) => (
  <div className="shortcut-tooltip-root" style={{ position: 'relative', display: 'inline-block', cursor: 'pointer' }}>
    {children}
    <div className="shortcut-tooltip-box">
      <span className="shortcut-tooltip-label">{label}</span>
      <div className="shortcut-tooltip-keys">
        {keys.map((k, i) => (
          <React.Fragment key={k}>
            <kbd className="shortcut-kbd">{k}</kbd>
            {i < keys.length - 1 && <span className="shortcut-plus">+</span>}
          </React.Fragment>
        ))}
      </div>
    </div>
  </div>
);

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, themeKey } = useTheme();
  const isChristmas = themeKey === 'christmas';
  const results = location.state?.results;
  const [countdown, setCountdown] = useState(5);
  const [chartTab, setChartTab] = useState('curve'); // 'curve' | 'breakdown'
  const [giftPopCount, setGiftPopCount] = useState(0);

  const weakKeys = (results?.weakKeys && Array.isArray(results.weakKeys) && results.weakKeys.length > 0)
    ? results.weakKeys
    : [];

  // Find next lesson data from lessons list (if we have a nextLessonId)
  const getNextLesson = () => {
    if (!results?.lessonNextId) return null;
    for (const unit of Object.values(typingLessons)) {
      const found = unit.lessons.find(l => l.id === results.lessonNextId);
      if (found) return found;
    }
    return null;
  };
  const nextLesson = getNextLesson();

  // Handlers extracted so keyboard shortcuts can reuse them
  const handleTryAgain = () => {
    if (results?.lessonId && results?.lessonContent) {
      navigate('/lessons', {
        state: {
          retryLessonId: results.lessonId,
          retryLessonContent: results.lessonContent,
          retryLessonTitle: results.lessonTitle || results.content,
        }
      });
    } else {
      navigate('/lessons');
    }
  };

  const handleNextLesson = () => {
    if (!nextLesson) return;
    navigate('/lessons', {
      state: {
        retryLessonId: nextLesson.id,
        retryLessonContent: nextLesson.content,
        retryLessonTitle: nextLesson.title,
      }
    });
  };

  // Keyboard shortcuts: Ctrl+R → Try Again, Ctrl+Enter → Next Lesson
  useEffect(() => {
    const onKey = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleTryAgain();
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        handleNextLesson();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results, nextLesson]);

  // Auto-redirect countdown when there are no results to display
  useEffect(() => {
    if (results) return;
    if (countdown <= 0) {
      navigate('/lessons');
      return;
    }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [results, countdown, navigate]);

  if (!results) {
    return (
      <div className={`min-h-screen ${theme.background} flex items-center justify-center p-6`}>
        <div className={`${theme.cardBg} p-10 rounded-2xl shadow-2xl text-center border ${theme.border} max-w-md w-full`}>
          <div className={`w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center ${theme.mode === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
            <Trophy className={`w-10 h-10 ${theme.mode === 'dark' ? 'text-yellow-400' : 'text-amber-500'}`} />
          </div>
          <h2 className={`text-2xl font-bold ${theme.text} mb-3`}>No Results Yet</h2>
          <p className={`${theme.textSecondary} mb-6 leading-relaxed`}>
            Complete a typing session first to see your results here.
          </p>
          <div className={`${theme.mode === 'dark' ? 'bg-gray-800' : 'bg-gray-100'} rounded-xl p-4 mb-6`}>
            <p className={`${theme.textSecondary} text-sm`}>
              Redirecting to Lessons in <span className={`font-bold text-lg ${theme.accent}`}>{countdown}</span>s…
            </p>
            <div className={`mt-3 h-1.5 rounded-full overflow-hidden ${theme.mode === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
              <div
                className={`h-full ${theme.primary} transition-all duration-1000 ease-linear rounded-full`}
                style={{ width: `${((5 - countdown) / 5) * 100}%` }}
              />
            </div>
          </div>
          <button
            onClick={() => navigate('/lessons')}
            className={`w-full ${theme.primary} text-white px-6 py-3 rounded-xl transition-all hover:opacity-90 font-semibold`}
          >
            Go to Lessons Now
          </button>
        </div>
      </div>
    );
  }

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Unified performance evaluation so level, headline, and badge always agree with WPM + Accuracy
  const getPerformanceSummary = (wpm, accuracy) => {
    if (accuracy < 80) {
      return {
        level: wpm >= 40 ? 'Intermediate' : 'Beginner',
        icon: Target,
        headline: wpm >= 50 ? 'Fast Pace — Focus on Accuracy' : 'Keep Practicing Accuracy',
        badge: 'Needs Accuracy Focus',
        badgeTone: 'error'
      };
    }
    if (wpm >= 60 && accuracy >= 95) {
      return {
        level: 'Expert',
        icon: Award,
        headline: 'Outstanding Performance!',
        badge: 'Speed & Precision',
        badgeTone: 'success'
      };
    }
    if (wpm >= 40 && accuracy >= 90) {
      return {
        level: 'Advanced',
        icon: Star,
        headline: 'Great Job!',
        badge: 'Strong Control',
        badgeTone: 'success'
      };
    }
    if (wpm >= 25 && accuracy >= 85) {
      return {
        level: 'Intermediate',
        icon: TrendingUp,
        headline: 'Solid Progress!',
        badge: 'Good Job!',
        badgeTone: 'info'
      };
    }
    return {
      level: 'Beginner',
      icon: Target,
      headline: accuracy >= 90 ? 'Accurate Start — Build Speed!' : 'Keep Practicing!',
      badge: accuracy >= 85 ? 'Steady Progress' : 'Keep Going',
      badgeTone: 'info'
    };
  };

  const performance = getPerformanceSummary(results.wpm, results.accuracy);
  const PerformanceIcon = performance.icon;

  // Calculate improvement suggestions
  const getImprovementTip = (wpm, accuracy) => {
    if (accuracy < 85) return "Focus on accuracy first - slow down to build muscle memory";
    if (wpm < 25) return "Practice daily for 15-20 minutes to build speed";
    if (wpm < 40) return "Try touch typing without looking at the keyboard";
    return "Great job! Keep practicing to maintain your skills";
  };

  // Helper to safely parse hex color to rgb numbers
  const getRgbFromHex = (hexStr) => {
    if (!hexStr) return '59, 130, 246';
    const cleanHex = hexStr.replace('#', '').trim();
    if (cleanHex.length === 3) {
      const r = parseInt(cleanHex[0] + cleanHex[0], 16);
      const g = parseInt(cleanHex[1] + cleanHex[1], 16);
      const b = parseInt(cleanHex[2] + cleanHex[2], 16);
      return `${r}, ${g}, ${b}`;
    } else if (cleanHex.length === 6) {
      const r = parseInt(cleanHex.substring(0, 2), 16);
      const g = parseInt(cleanHex.substring(2, 4), 16);
      const b = parseInt(cleanHex.substring(4, 6), 16);
      return `${r}, ${g}, ${b}`;
    }
    return '59, 130, 246';
  };

  // Compute star rating (1-5), peak WPM, and speed trend for richer feedback
  const starRating = (() => {
    if (results.accuracy < 75) return 1;
    if (results.wpm >= 65 && results.accuracy >= 96) return 5;
    if (results.wpm >= 45 && results.accuracy >= 92) return 4;
    if (results.wpm >= 30 && results.accuracy >= 88) return 3;
    if (results.wpm >= 18 && results.accuracy >= 82) return 2;
    return 1;
  })();

  const wpmPoints = Array.isArray(results.wpmHistory) ? results.wpmHistory.map(p => Number(p.wpm) || 0) : [];
  const peakWpm = wpmPoints.length > 0 ? Math.max(...wpmPoints, results.wpm || 0) : (results.wpm || 0);
  const speedDelta = (() => {
    if (wpmPoints.length < 4) return null;
    const mid = Math.floor(wpmPoints.length / 2);
    const firstAvg = wpmPoints.slice(0, mid).reduce((s, v) => s + v, 0) / mid;
    const secondAvg = wpmPoints.slice(mid).reduce((s, v) => s + v, 0) / (wpmPoints.length - mid);
    return Math.round(secondAvg - firstAvg);
  })();

  const giftInsights = [
    'Keep wrists neutral and let your fingers return to the home row between words.',
    'Accuracy builds speed automatically—aim for 95%+ before pushing your pace.',
    'Look two to three words ahead while typing to keep a smooth, steady rhythm.',
    'Use your weak-key drills whenever a single letter dips below 80% accuracy.'
  ];

  // Determine chart colors dynamically based on theme
  const isDark = theme.mode === 'dark';
  const primaryHex = isChristmas ? '#fbbf24' : (theme.css?.['--theme-primary'] || (isDark ? '#60a5fa' : '#3b82f6'));
  const chartBorder = primaryHex;
  const rgbValues = getRgbFromHex(primaryHex);
  const chartBg = `rgba(${rgbValues}, 0.14)`;

  // Prepare chart data with proper background
  const chartData = {
    labels: results.wpmHistory?.length > 0 
      ? results.wpmHistory.map((_, index) => `${(index + 1) * 2}s`)
      : ['Final'],
    datasets: [
      {
        label: 'WPM',
        data: results.wpmHistory?.length > 0 
          ? results.wpmHistory.map(point => point.wpm)
          : [results.wpm],
        borderColor: chartBorder,
        backgroundColor: chartBg,
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 8,
        pointBackgroundColor: chartBorder,
        pointBorderColor: isDark ? '#374151' : '#ffffff',
        pointBorderWidth: 2,
        borderWidth: 3,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index',
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: theme.mode === 'dark' ? '#1f2937' : '#ffffff',
        titleColor: theme.mode === 'dark' ? '#f9fafb' : '#111827',
        bodyColor: theme.mode === 'dark' ? '#f9fafb' : '#111827',
        borderColor: theme.mode === 'dark' ? '#374151' : '#e5e7eb',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        titleFont: {
          size: 14,
          weight: 'bold',
        },
        bodyFont: {
          size: 13,
        },
        padding: 12,
      },
    },
    scales: {
      x: {
        grid: {
          color: theme.mode === 'dark' ? '#374151' : '#f3f4f6',
          borderColor: theme.mode === 'dark' ? '#4b5563' : '#d1d5db',
        },
        ticks: {
          color: theme.mode === 'dark' ? '#9ca3af' : '#6b7280',
          font: { size: 12 },
          maxTicksLimit: 10,
        },
        border: {
          color: theme.mode === 'dark' ? '#4b5563' : '#d1d5db',
        }
      },
      y: {
        grid: {
          color: theme.mode === 'dark' ? '#374151' : '#f3f4f6',
          borderColor: theme.mode === 'dark' ? '#4b5563' : '#d1d5db',
        },
        ticks: {
          color: theme.mode === 'dark' ? '#9ca3af' : '#6b7280',
          font: { size: 12 },
          callback: function(value) {
            return value + ' WPM';
          }
        },
        border: {
          color: theme.mode === 'dark' ? '#4b5563' : '#d1d5db',
        },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className={`min-h-screen ${theme.background} py-6`}>
      <div className="max-w-7xl mx-auto px-4">
        {/* Enhanced Header with Performance Badge */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            {isChristmas ? (
              <button
                type="button"
                onClick={() => setGiftPopCount(c => c + 1)}
                title="Click gift for a typing tip"
                aria-label="Open festive gift tip"
                className="cursor-pointer focus:outline-none hover:scale-105 transition-transform"
              >
                <ChristmasGiftReveal key={giftPopCount} />
              </button>
            ) : (
              <Trophy className="w-8 h-8 text-yellow-500 animate-bounce" />
            )}
            <h1 className={`text-4xl font-bold ${theme.text} animate-bounce-in`}>Test Results</h1>
            {isChristmas ? (
              <div className="flex items-center gap-1">
                <Star className="w-6 h-6 text-amber-400 fill-current" />
                <Trophy className="w-7 h-7 text-amber-300" />
              </div>
            ) : (
              <Trophy className="w-8 h-8 text-yellow-500 animate-bounce" />
            )}
          </div>
          
          {/* Performance Level Badge with Star Rating */}
          <div className="flex items-center justify-center gap-3 mb-3 animate-fade-in">
            <div className={`p-3 rounded-full ${isChristmas ? 'bg-[#123031] border border-amber-400/45 text-amber-300' : `${theme.primary} text-white`} shadow-lg`}>
              <PerformanceIcon className="w-6 h-6" />
            </div>
            <div className="text-left">
              <div className={`text-2xl font-bold ${theme.accent.replace('bg-', 'text-')}`}>
                {performance.level} Level
              </div>
              <div className={`text-sm ${theme.textSecondary}`}>
                {performance.headline}
              </div>
            </div>
          </div>

          {/* 5-Star Visual Rating + Peak/Trend */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-3">
            <div className="flex items-center gap-1" aria-label={`Rated ${starRating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((idx) => (
                <Star
                  key={idx}
                  className={`w-4 h-4 transition-transform ${
                    idx <= starRating
                      ? 'text-amber-400 fill-current'
                      : 'text-slate-500/50'
                  }`}
                />
              ))}
            </div>
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${theme.cardBg} border ${theme.border} ${theme.textSecondary}`}>
              Peak: <strong className={theme.text}>{peakWpm} WPM</strong>
            </span>
            {speedDelta !== null && (
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                speedDelta > 2
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                  : speedDelta < -2
                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                    : `${theme.cardBg} ${theme.border} ${theme.textSecondary}`
              }`}>
                {speedDelta > 2 ? `+${speedDelta} WPM finish` : speedDelta < -2 ? `${speedDelta} WPM fade` : 'Steady rhythm'}
              </span>
            )}
          </div>

          {isChristmas && giftPopCount > 0 && (
            <div className="max-w-lg mx-auto mb-3 px-4 py-2 rounded-xl bg-[#0d2224] border border-amber-400/45 text-xs text-amber-200 animate-fade-in">
              <strong className="text-amber-300">Holiday Coaching Tip:</strong> {giftInsights[(giftPopCount - 1) % giftInsights.length]}
            </div>
          )}
          
          {/* Consistent Accuracy/Performance Pill */}
          <div className={`${theme.textSecondary} animate-fade-in`}>
            <span className={`inline-flex items-center gap-1.5 px-5 py-1.5 rounded-full border text-sm font-bold shadow-sm tracking-wide ${
              performance.badgeTone === 'error'
                ? 'border-rose-400/50 bg-rose-500/15 text-rose-300'
                : performance.badgeTone === 'success'
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                  : `${theme.border} ${theme.cardBg} ${theme.accent}`
            }`}>
              {isChristmas && <Star className="w-3.5 h-3.5 fill-current text-amber-300" />}
              <span>{performance.badge}</span>
            </span>
          </div>
        </div>

        {/* Enhanced Main Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* WPM Card with Animation */}
          <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.border} text-center hover-lift shadow-lg animate-fade-in group`}>
            <div className="flex items-center justify-center mb-4">
              <div className={`p-4 ${theme.mode === 'dark' ? 'bg-blue-900/40' : 'bg-blue-50'} rounded-full group-hover:scale-110 transition-transform duration-300`}>
                <Zap className={`w-8 h-8 ${theme.mode === 'dark' ? 'text-blue-400' : 'text-blue-500'}`} />
              </div>
            </div>
            <div className={`text-5xl font-bold ${theme.text} mb-2 tabular-nums ${results.wpm > 50 ? 'animate-bounce-subtle' : ''}`}>
              {results.wpm}
            </div>
            <div className={`${theme.textSecondary} text-sm font-medium uppercase tracking-wide`}>Words Per Minute</div>
            <div className={`${theme.textSecondary} text-xs mt-1 opacity-70`}>Net Speed</div>
            {results.wpm > 60 && results.accuracy >= 85 && (
              <div className="mt-2">
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${theme.mode === 'dark' ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30' : 'bg-blue-100 text-blue-800'}`}>
                  <Zap className="w-3 h-3" />
                  <span>Excellent Speed</span>
                </span>
              </div>
            )}
          </div>

          {/* Accuracy Card with Black/White Text Only */}
          <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.border} text-center hover-lift shadow-lg animate-fade-in group`}>
            <div className="flex items-center justify-center mb-4">
              <div className={`p-4 ${theme.mode === 'dark' ? 'bg-green-900/40' : 'bg-green-50'} rounded-full group-hover:scale-110 transition-transform duration-300`}>
                <Target className={`w-8 h-8 ${theme.mode === 'dark' ? 'text-green-400' : 'text-green-500'}`} />
              </div>
            </div>
            <div className={`text-5xl font-bold mb-2 tabular-nums ${theme.text} ${
              results.accuracy >= 95 ? 'animate-bounce-subtle' : ''
            }`}>
              {results.accuracy}%
            </div>
            <div className={`${theme.textSecondary} text-sm font-medium uppercase tracking-wide`}>Accuracy</div>
            <div className={`${theme.textSecondary} text-xs mt-1 opacity-70`}>Correct Characters</div>
            {results.accuracy >= 95 && (
              <div className="mt-2">
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${theme.mode === 'dark' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-green-100 text-green-800'}`}>
                  <Target className="w-3 h-3" />
                  <span>High Precision</span>
                </span>
              </div>
            )}
          </div>

          {/* Time Card */}
          <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.border} text-center hover-lift shadow-lg animate-fade-in group`}>
            <div className="flex items-center justify-center mb-4">
              <div className={`p-4 ${theme.mode === 'dark' ? 'bg-orange-900/40' : 'bg-orange-50'} rounded-full group-hover:scale-110 transition-transform duration-300`}>
                <Clock className={`w-8 h-8 ${theme.mode === 'dark' ? 'text-orange-400' : 'text-orange-500'}`} />
              </div>
            </div>
            <div className={`text-5xl font-bold ${theme.text} mb-2 tabular-nums`}>{formatTime(results.timeSpent)}</div>
            <div className={`${theme.textSecondary} text-sm font-medium uppercase tracking-wide`}>Time Taken</div>
            <div className={`${theme.textSecondary} text-xs mt-1 opacity-70`}>Total Duration</div>
          </div>

          {/* Words Typed Card */}
          <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.border} text-center hover-lift shadow-lg animate-fade-in group`}>
            <div className="flex items-center justify-center mb-4">
              <div className={`p-4 ${theme.mode === 'dark' ? 'bg-purple-900/40' : 'bg-purple-50'} rounded-full group-hover:scale-110 transition-transform duration-300`}>
                <Type className={`w-8 h-8 ${theme.mode === 'dark' ? 'text-purple-400' : 'text-purple-500'}`} />
              </div>
            </div>
            <div className={`text-5xl font-bold ${theme.text} mb-2 tabular-nums`}>{results.wordsTyped || 0}</div>
            <div className={`${theme.textSecondary} text-sm font-medium uppercase tracking-wide`}>Words Typed</div>
            <div className={`${theme.textSecondary} text-xs mt-1 opacity-70`}>Total Words</div>
          </div>
        </div>

        {/* Chart and Details Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Speed Chart / Interactive Session Breakdown */}
          <div className="lg:col-span-2">
            <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.border} shadow-lg animate-fade-in hover-lift h-full`}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className={`text-xl font-bold ${theme.text} flex items-center gap-2`}>
                  <TrendingUp className={`w-5 h-5 ${isChristmas ? 'text-amber-300' : (theme.mode === 'dark' ? 'text-blue-400' : 'text-blue-500')}`} />
                  <span>{chartTab === 'curve' ? 'Speed Over Time' : 'Session Breakdown'}</span>
                </h3>
                <div className={`inline-flex rounded-lg p-1 ${theme.inputBg || theme.background} border ${theme.border}`}>
                  <button
                    type="button"
                    onClick={() => setChartTab('curve')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      chartTab === 'curve'
                        ? `${theme.primary} text-white`
                        : `${theme.textSecondary} hover:${theme.text}`
                    }`}
                  >
                    Speed Curve
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartTab('breakdown')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      chartTab === 'breakdown'
                        ? `${theme.primary} text-white`
                        : `${theme.textSecondary} hover:${theme.text}`
                    }`}
                  >
                    Breakdown
                  </button>
                </div>
              </div>

              {chartTab === 'curve' ? (
                <div className="h-64">
                  <Line data={chartData} options={chartOptions} />
                </div>
              ) : (
                <div className="space-y-5 py-2">
                  {[
                    {
                      label: 'Accuracy Rate',
                      value: `${results.accuracy}%`,
                      pct: Math.min(100, Math.max(0, results.accuracy || 0)),
                      barClass: 'bg-emerald-500'
                    },
                    {
                      label: 'Pace vs 60 WPM Target',
                      value: `${results.wpm} / 60 WPM`,
                      pct: Math.min(100, Math.round(((results.wpm || 0) / 60) * 100)),
                      barClass: isChristmas ? 'bg-amber-400' : 'bg-blue-500'
                    },
                    {
                      label: 'Error-Free Keystrokes',
                      value: `${results.correctCharacters || 0} / ${results.totalCharacters || 0}`,
                      pct: results.totalCharacters > 0 ? Math.min(100, Math.round((results.correctCharacters / results.totalCharacters) * 100)) : 100,
                      barClass: 'bg-sky-400'
                    }
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs font-semibold mb-1.5">
                        <span className={theme.textSecondary}>{item.label}</span>
                        <span className={theme.text}>{item.value}</span>
                      </div>
                      <div className={`w-full h-3 rounded-full ${theme.progressBg || 'bg-slate-800'} overflow-hidden`}>
                        <div className={`h-full rounded-full transition-all duration-500 ${item.barClass}`} style={{ width: `${item.pct}%` }} />
                      </div>
                    </div>
                  ))}
                  <div className={`p-3 rounded-xl border ${theme.border} ${theme.inputBg || theme.background} text-xs ${theme.textSecondary}`}>
                    Peak speed reached <strong className={theme.text}>{peakWpm} WPM</strong> across <strong className={theme.text}>{results.wordsTyped || 0}</strong> words in <strong className={theme.text}>{formatTime(results.timeSpent)}</strong>.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Enhanced Details */}
          <div className="space-y-4">
            {/* Character Stats */}
            <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.border} shadow-lg animate-fade-in hover-lift`}>
              <h4 className={`text-lg font-semibold ${theme.text} mb-4 flex items-center gap-2`}>
                <Type className={`w-5 h-5 ${isChristmas ? 'text-amber-300' : (theme.mode === 'dark' ? 'text-gray-400' : 'text-gray-500')}`} />
                Character Stats
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className={`${theme.textSecondary} text-sm`}>Total Typed</span>
                  <span className={`${theme.text} font-semibold`}>{results.totalCharacters}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`${theme.textSecondary} text-sm`}>Correct</span>
                  <span className="font-semibold text-emerald-400">{results.correctCharacters}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`${theme.textSecondary} text-sm`}>Errors</span>
                  <span className="font-semibold text-rose-400">{results.errors}</span>
                </div>
              </div>
            </div>

            {/* Key Insights / Weak Key Spotlight */}
            {weakKeys.length > 0 ? (
              <div className={`${theme.cardBg} p-6 rounded-2xl border ${isChristmas ? 'border-amber-400/35' : theme.border} shadow-lg animate-fade-in hover-lift`}>
                <h4 className={`text-lg font-semibold ${theme.text} mb-2 flex items-center gap-2`}>
                  <Keyboard className="w-5 h-5 text-amber-400" />
                  <span>Keys to Practice</span>
                </h4>
                <p className={`text-xs ${theme.textSecondary} mb-3`}>
                  These keys slowed your accuracy during this run:
                </p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {weakKeys.slice(0, 6).map((wk) => (
                    <span
                      key={wk.key}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono font-bold ${
                        isChristmas
                          ? 'bg-[#081722] border-amber-400/40 text-amber-200'
                          : `${theme.inputBg || theme.background} ${theme.border} ${theme.text}`
                      }`}
                    >
                      <span>{wk.key === ' ' ? 'SPACE' : wk.key.toUpperCase()}</span>
                      <span className="text-rose-400">{wk.accuracy}%</span>
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const drillContent = weakKeyManager.generateDrill(weakKeys);
                    navigate('/courses', {
                      state: {
                        practiceDrill: true,
                        drillTitle: `Weak Keys (${weakKeys.slice(0, 3).map(k => k.key.toUpperCase()).join(', ')}${weakKeys.length > 3 ? '…' : ''})`,
                        drillContent
                      }
                    });
                  }}
                  className={`w-full py-2 rounded-xl text-xs font-semibold ${theme.primary} ${theme.primaryHover} text-white transition-colors cursor-pointer`}
                >
                  Drill These Keys Now
                </button>
              </div>
            ) : (
              <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.border} shadow-lg animate-fade-in hover-lift`}>
                <h4 className={`text-lg font-semibold ${theme.text} mb-3 flex items-center gap-2`}>
                  <AlertCircle className={`w-5 h-5 ${isChristmas ? 'text-amber-300' : (theme.mode === 'dark' ? 'text-blue-400' : 'text-blue-500')}`} />
                  {results.errors === 0 ? 'Flawless Accuracy' : 'Quick Tip'}
                </h4>
                <p className={`${theme.textSecondary} text-sm leading-relaxed`}>
                  {results.errors === 0
                    ? 'Zero errors recorded! Try gradually increasing your tempo on the next lesson.'
                    : getImprovementTip(results.wpm, results.accuracy)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in">

          {/* Try Again — Ctrl+R */}
          <ShortcutTooltip label="Try Again" keys={['Ctrl', 'R']}>
            <button
              onClick={handleTryAgain}
              className={`flex items-center gap-2 ${theme.primary} text-white px-8 py-3 rounded-xl ${theme.primaryHover} transition-all hover-lift font-semibold`}
            >
              <RotateCcw className="w-5 h-5" />
              Try Again
            </button>
          </ShortcutTooltip>

          {/* Next Lesson — Ctrl+Enter (only when next lesson exists) */}
          {nextLesson && (
            <ShortcutTooltip label="Next Lesson" keys={['Ctrl', 'Enter']}>
              <button
                onClick={handleNextLesson}
                className={`flex items-center gap-2 ${theme.primary} text-white px-8 py-3 rounded-xl ${theme.primaryHover} transition-all hover-lift font-semibold`}
              >
                <ChevronRight className="w-5 h-5" />
                Next Lesson
              </button>
            </ShortcutTooltip>
          )}

          {/* Back to Home */}
          <button
            onClick={() => navigate('/')}
            className={`flex items-center gap-2 ${theme.cardBg} ${theme.text} px-8 py-3 rounded-xl transition-all hover-lift font-semibold border-2 ${theme.border} hover:border-opacity-100`}
          >
            <Home className="w-5 h-5" />
            Back to Home
          </button>

          {/* Practice Weak Keys (Same row & same size as Back to Home, shown when weak keys < 75% detected) */}
          {weakKeys && weakKeys.length > 0 && (
            <button
              onClick={() => {
                const drillContent = weakKeyManager.generateDrill(weakKeys);
                navigate('/courses', {
                  state: {
                    practiceDrill: true,
                    drillTitle: `Weak Keys (${weakKeys.slice(0, 3).map(k => k.key.toUpperCase()).join(', ')}${weakKeys.length > 3 ? '…' : ''})`,
                    drillContent: drillContent,
                  }
                });
              }}
              className="flex items-center gap-2 px-8 py-3 rounded-xl transition-all hover-lift font-semibold border-2 border-amber-500/50 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 hover:border-amber-400 cursor-pointer shadow-sm"
              title={`Practice weak keys: ${weakKeys.map(k => `${k.key.toUpperCase()} (${k.accuracy}%)`).join(', ')}`}
            >
              <Keyboard className="w-5 h-5 text-amber-400" />
              <span>Practice Weak Keys</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Results;
