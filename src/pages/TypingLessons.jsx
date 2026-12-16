import React, { useState, useEffect } from 'react';
import { Book, Play, CheckCircle, Lock, ArrowRight, Star, ChevronDown, ChevronUp, BarChart3, Search, X } from 'lucide-react';
import { typingLessons } from '../data/lessons';
import { progressManager } from '../utils/storage';
import TypingComponent from '../components/TypingComponent';
import { useTheme } from '../contexts/ThemeContext';
import { useLocation } from 'react-router-dom';
import { HeroPineCorners, SantaSleighScene, ChristmasRibbonBar } from '../addons/christmas';

const TypingLessons = ({ currentUser, settings }) => {
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [_selectedUnitId, setSelectedUnitId] = useState(null);
  const [showTyping, setShowTyping] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [lessonFilter, setLessonFilter] = useState('all'); // 'all' | 'remaining' | 'completed'
  const [searchQuery, setSearchQuery] = useState('');
  const { theme, themeKey } = useTheme();
  const isChristmas = themeKey === 'christmas';
  const location = useLocation();

  const userProgress = progressManager.getUserProgress(currentUser.id);

  // Auto-start lesson when coming back from Results page (Try Again / Next Lesson / Practice Drill)
  useEffect(() => {
    const state = location.state;
    if (state?.retryLessonId && state?.retryLessonContent) {
      // Build a minimal lesson object from the navigation state
      const lessonToStart = {
        id: state.retryLessonId,
        content: state.retryLessonContent,
        title: state.retryLessonTitle || 'Lesson',
      };
      setSelectedLesson(lessonToStart);
      setShowTyping(true);
      // Clear the state so refreshing doesn't re-trigger
      window.history.replaceState({}, '');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isLessonCompleted = (lessonId) => {
    return (userProgress.completedLessons || []).some(lesson => {
      const id = typeof lesson === 'string' ? lesson : lesson?.lessonId;
      return id === lessonId;
    });
  };

  const isLessonUnlocked = (unitId, lessonIndex) => {
    const unit = typingLessons[unitId];
    if (!unit || !unit.lessons || !unit.lessons[lessonIndex]) return false;

    // If THIS lesson is completed (or unlocked by admin), it is ALWAYS unlocked
    if (isLessonCompleted(unit.lessons[lessonIndex].id)) return true;

    // First lesson of each unit is always unlocked
    if (lessonIndex === 0) return true;
    
    // Check if previous lesson is completed or unlocked
    const previousLessonId = unit.lessons[lessonIndex - 1].id;
    return isLessonCompleted(previousLessonId);
  };

  const getLessonResult = (lessonId) => {
    return (userProgress.completedLessons || []).find(lesson => {
      const id = typeof lesson === 'string' ? lesson : lesson?.lessonId;
      return id === lessonId;
    });
  };

  const getNextLessonToPlay = () => {
    for (const [unitId, unit] of Object.entries(typingLessons)) {
      for (let i = 0; i < unit.lessons.length; i++) {
        if (!isLessonCompleted(unit.lessons[i].id)) {
          return { lesson: unit.lessons[i], unitId };
        }
      }
    }
    return null;
  };

  const handleLessonComplete = (result) => {
    progressManager.completLesson(currentUser.id, selectedLesson.id, result);
    setShowTyping(false);
    setSelectedLesson(null);
  };

  const handleStartLesson = (lesson, unitId) => {
    setSelectedLesson(lesson);
    setSelectedUnitId(unitId);
    setShowTyping(true);
  };

  if (showTyping && selectedLesson) {
    // Find the next lesson across all units
    const allUnits = Object.entries(typingLessons);
    let nextLessonId = null;
    outer: for (let u = 0; u < allUnits.length; u++) {
      const [_uid, unit] = allUnits[u];
      for (let i = 0; i < unit.lessons.length; i++) {
        if (unit.lessons[i].id === selectedLesson.id) {
          // Check next lesson in same unit
          if (i + 1 < unit.lessons.length) {
            nextLessonId = unit.lessons[i + 1].id;
          } else if (u + 1 < allUnits.length) {
            // First lesson of next unit
            nextLessonId = allUnits[u + 1][1].lessons[0]?.id || null;
          }
          break outer;
        }
      }
    }

    return (
      <div className="p-6">
        <div className="mb-4">
          <button
            onClick={() => {
              setShowTyping(false);
              setSelectedLesson(null);
            }}
            className={`${theme.primary} hover:${theme.primaryHover} transition-colors text-white px-4 py-2 rounded-lg`}
          >
            ← Back to Lessons
          </button>
        </div>
        <TypingComponent
          content={selectedLesson.content}
          onComplete={handleLessonComplete}
          settings={settings}
          title={selectedLesson.title}
          isLesson={true}
          lessonId={selectedLesson.id}
          lessonContent={selectedLesson.content}
          lessonNextId={nextLessonId}
        />
      </div>
    );
  }

  const totalLessonsCount = Object.values(typingLessons).reduce((total, unit) => total + unit.lessons.length, 0);
  const completedLessonsCount = userProgress.completedLessons.length;
  const remainingLessonsCount = Math.max(0, totalLessonsCount - completedLessonsCount);
  const overallProgressPct = totalLessonsCount > 0 ? Math.round((completedLessonsCount / totalLessonsCount) * 100) : 0;
  const nextRecommended = getNextLessonToPlay();
  const nextMilestonePct = [25, 50, 75, 100].find(m => overallProgressPct < m) || 100;
  const lessonsToMilestone = Math.max(0, Math.ceil((nextMilestonePct / 100) * totalLessonsCount) - completedLessonsCount);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredUnitEntries = Object.entries(typingLessons).map(([unitId, unit]) => {
    const matchingLessons = unit.lessons
      .map((lesson, index) => ({ lesson, index }))
      .filter(({ lesson }) => {
        const done = isLessonCompleted(lesson.id);
        if (lessonFilter === 'completed' && !done) return false;
        if (lessonFilter === 'remaining' && done) return false;
        if (!normalizedQuery) return true;
        return (
          lesson.title.toLowerCase().includes(normalizedQuery) ||
          (lesson.description || '').toLowerCase().includes(normalizedQuery) ||
          unit.title.toLowerCase().includes(normalizedQuery)
        );
      });
    return [unitId, unit, matchingLessons];
  }).filter(([, , matchingLessons]) => matchingLessons.length > 0);

  return (
    <div className={`p-6 min-h-screen ${theme.background}`}>
      <div className="max-w-6xl mx-auto">
        {/* Header / Hero */}
        <div className={isChristmas
          ? 'relative text-center mb-8 px-6 pt-8 pb-4 rounded-2xl bg-[#091824]/65 backdrop-blur-[2px] border border-amber-400/25 shadow-xl overflow-hidden'
          : 'text-center mb-8'
        }>
          {isChristmas && <HeroPineCorners />}
          {isChristmas && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/35 text-amber-300 text-xs font-semibold mb-3">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Winter Night Edition</span>
            </div>
          )}
          <h1 className={`text-3xl sm:text-4xl font-bold ${theme.text} mb-2`}>Typing Lessons</h1>
          <p className={`${theme.textSecondary} max-w-xl mx-auto`}>
            Learn typing step by step from basics to advanced
          </p>
          {isChristmas && (
            <div className="mt-4 -mx-6 -mb-4 opacity-90">
              <SantaSleighScene compact />
            </div>
          )}
        </div>

        {/* Collapsible Progress Overview */}
        <div className={`${theme.cardBg} rounded-xl shadow-lg border ${
          isChristmas ? 'border-amber-400/35' : theme.border
        } mb-8 overflow-hidden`}>
          {/* Progress Header with Toggle (Festive Ribbon in Christmas theme) */}
          <div 
            className={`p-4 cursor-pointer transition-colors border-b ${
              isChristmas
                ? 'border-amber-400/30 hover:brightness-110'
                : `hover:${theme.background} ${theme.border}`
            }`}
            style={isChristmas ? {
              background: 'linear-gradient(90deg, rgba(16,48,43,0.95) 0%, rgba(127,29,29,0.75) 50%, rgba(16,48,43,0.95) 100%)'
            } : undefined}
            onClick={() => setShowProgress(!showProgress)}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <BarChart3 className={`w-5 h-5 ${isChristmas ? 'text-amber-300' : theme.accent}`} />
                <h2 className={`text-lg font-semibold ${theme.text}`}>Learning Progress</h2>
                <div className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                  isChristmas
                    ? 'bg-[#07131e]/80 text-amber-300 border border-amber-400/45'
                    : `${theme.primary} text-white`
                }`}>
                  {isChristmas && <Star className="w-3 h-3 fill-current" />}
                  <span>{completedLessonsCount}/{totalLessonsCount}</span>
                </div>
                {isChristmas && (
                  <span className="hidden sm:inline-block text-xs font-semibold text-emerald-300">
                    {overallProgressPct}% complete
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4">
                {(() => {
                  const next = getNextLessonToPlay();
                  if (!next) return null;
                  return (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartLesson(next.lesson, next.unitId);
                      }}
                      className={`flex items-center justify-center p-1.5 rounded-full ${
                        isChristmas ? 'text-amber-300 hover:bg-amber-400/15' : `${theme.primary.replace('bg-', 'text-')} hover:bg-black/5 dark:hover:bg-white/5`
                      } transition-all hover:scale-110 active:scale-95 cursor-pointer`}
                      title="Resume Learning"
                      aria-label="Resume Learning"
                    >
                      <Play className="w-4 h-4" strokeWidth={2.5} />
                    </button>
                  );
                })()}
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${isChristmas ? 'text-amber-100/90' : theme.textSecondary}`}>
                    {showProgress ? 'Hide Details' : 'Show Details'}
                  </span>
                  {showProgress ? (
                    <ChevronUp className={`w-5 h-5 ${isChristmas ? 'text-amber-200' : theme.textSecondary}`} />
                  ) : (
                    <ChevronDown className={`w-5 h-5 ${isChristmas ? 'text-amber-200' : theme.textSecondary}`} />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Collapsible Progress Content */}
          <div className={`transition-all duration-300 ease-in-out ${showProgress ? 'max-h-none opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}>
            <div className="p-6">
              {/* Overall Progress Bar */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${theme.text}`}>Overall Progress</span>
                    {isChristmas && overallProgressPct < 100 && (
                      <span className="text-xs text-amber-300/90">
                        ({lessonsToMilestone} {lessonsToMilestone === 1 ? 'lesson' : 'lessons'} to {nextMilestonePct}% star)
                      </span>
                    )}
                  </div>
                  <span className={`text-sm font-semibold ${isChristmas ? 'text-amber-300' : theme.textSecondary}`}>
                    {overallProgressPct}%
                  </span>
                </div>
                {isChristmas ? (
                  <ChristmasRibbonBar progress={overallProgressPct} />
                ) : (
                  <div className={`w-full ${theme.mode === 'dark' ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-3 shadow-inner overflow-hidden`}>
                    <div 
                      className={`h-full rounded-full transition-all duration-700 ease-out ${theme.primary.replace('bg-', 'bg-')} relative overflow-hidden`}
                      style={{ 
                        width: `${overallProgressPct}%` 
                      }}
                    >
                      <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent animate-shine"></div>
                    </div>
                  </div>
                )}
              </div>

              {/* Units Progress - Compact Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(typingLessons).map(([unitId, unit]) => {
                  const completed = unit.lessons.filter(lesson => isLessonCompleted(lesson.id)).length;
                  const total = unit.lessons.length;
                  const progress = (completed / total) * 100;
                  const isUnitCompleted = completed === total;
                  const isUnitStarted = completed > 0;

                  return (
                    <div
                      key={unitId}
                      onClick={() => {
                        setShowProgress(false);
                        setTimeout(() => {
                          const el = document.getElementById(`unit-section-${unitId}`);
                          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 150);
                      }}
                      title="Click to jump to this unit"
                      className={`p-4 rounded-xl border-2 transition-all hover:shadow-lg cursor-pointer hover:-translate-y-0.5 ${
                        isUnitCompleted
                          ? `border-green-500 ${theme.cardBg} ring-1 ring-green-200 dark:ring-green-800`
                          : isUnitStarted
                          ? `border-yellow-500 ${theme.cardBg} ring-1 ring-yellow-200 dark:ring-yellow-800`
                          : `${theme.border} ${theme.cardBg}`
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className={`font-semibold ${theme.text} text-sm`}>{unit.title}</h3>
                        <div className="flex items-center gap-2">
                          {isUnitCompleted ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : isUnitStarted ? (
                            <Play className="w-5 h-5 text-yellow-600" />
                          ) : (
                            <Lock className={`w-5 h-5 ${theme.textSecondary}`} />
                          )}
                          <span className={`text-xs font-bold ${
                            isUnitCompleted ? 'text-green-600' : 
                            isUnitStarted ? 'text-yellow-600' : 
                            theme.textSecondary
                          }`}>
                            {Math.round(progress)}%
                          </span>
                        </div>
                      </div>

                      {/* Mini Progress Bar */}
                      <div className={`w-full ${theme.mode === 'dark' ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2 mb-2 overflow-hidden`}>
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ease-out ${
                            isUnitCompleted ? 'bg-green-500' :
                            isUnitStarted ? 'bg-yellow-500' :
                            theme.primary.replace('bg-', 'bg-')
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className={theme.textSecondary}>{completed}/{total} lessons</span>
                        <span className={`font-medium ${
                          isUnitCompleted ? 'text-green-600' : 
                          isUnitStarted ? 'text-yellow-600' : 
                          theme.textSecondary
                        }`}>
                          {isUnitCompleted ? 'Complete' : 
                           isUnitStarted ? 'In Progress' : 
                           'Not Started'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <div className={`text-lg font-bold text-green-600`}>
                    {Object.values(typingLessons).filter(unit => 
                      unit.lessons.every(lesson => isLessonCompleted(lesson.id))
                    ).length}
                  </div>
                  <div className={`text-xs ${theme.textSecondary}`}>Units Completed</div>
                </div>
                <div className="text-center">
                  <div className={`text-lg font-bold text-yellow-600`}>
                    {Object.values(typingLessons).filter(unit => 
                      unit.lessons.some(lesson => isLessonCompleted(lesson.id)) &&
                      !unit.lessons.every(lesson => isLessonCompleted(lesson.id))
                    ).length}
                  </div>
                  <div className={`text-xs ${theme.textSecondary}`}>Units In Progress</div>
                </div>
                <div className="text-center">
                  <div className={`text-lg font-bold ${theme.primary.replace('bg-', 'text-')}`}>
                    {userProgress.stats?.bestWPM || 0}
                  </div>
                  <div className={`text-xs ${theme.textSecondary}`}>Best WPM</div>
                </div>
                <div className="text-center">
                  <div className={`text-lg font-bold ${theme.primary.replace('bg-', 'text-')}`}>
                    {userProgress.stats?.bestAccuracy || 0}%
                  </div>
                  <div className={`text-xs ${theme.textSecondary}`}>Best Accuracy</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Lesson Controls: Filter, Search, Resume & Unit Jump */}
        <div className={`${theme.cardBg} rounded-xl border ${isChristmas ? 'border-amber-400/25' : theme.border} p-4 mb-6 shadow-md space-y-3`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter lessons">
              {[
                { id: 'all', label: `All (${totalLessonsCount})` },
                { id: 'remaining', label: `To Do (${remainingLessonsCount})` },
                { id: 'completed', label: `Completed (${completedLessonsCount})` }
              ].map((tab) => {
                const active = lessonFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLessonFilter(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? isChristmas
                          ? 'bg-[#b91c1c] text-white border border-amber-400/50 shadow-sm'
                          : `${theme.primary} text-white shadow-sm`
                        : `${theme.inputBg} ${theme.textSecondary} border ${theme.border} hover:${theme.text}`
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Search + Continue Next Lesson */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-56">
                <Search className={`w-4 h-4 ${theme.textSecondary} absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search lessons or keys..."
                  aria-label="Search lessons"
                  className={`w-full pl-9 pr-8 py-1.5 text-xs rounded-lg border ${theme.border} ${theme.inputBg} ${theme.text} placeholder-slate-400 focus:outline-none`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear lesson search"
                    className={`absolute right-2 top-1/2 -translate-y-1/2 ${theme.textSecondary} hover:${theme.text} cursor-pointer`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {nextRecommended && (
                <button
                  type="button"
                  onClick={() => handleStartLesson(nextRecommended.lesson, nextRecommended.unitId)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isChristmas
                      ? 'bg-[#15803d] hover:bg-[#16a34a] text-white border border-amber-400/40 shadow-sm'
                      : `${theme.primary} ${theme.primaryHover} text-white shadow-sm`
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  <span className="truncate max-w-[160px]">Continue: {nextRecommended.lesson.title}</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Unit Jump Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5">
            {Object.entries(typingLessons).map(([unitId, unit], uIdx) => {
              const unitDone = unit.lessons.filter(l => isLessonCompleted(l.id)).length;
              const allDone = unitDone === unit.lessons.length;
              return (
                <button
                  key={unitId}
                  type="button"
                  onClick={() => {
                    if (lessonFilter !== 'all' || searchQuery) {
                      setLessonFilter('all');
                      setSearchQuery('');
                    }
                    setTimeout(() => {
                      const el = document.getElementById(`unit-section-${unitId}`);
                      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 60);
                  }}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                    allDone
                      ? isChristmas
                        ? 'bg-[#102e2b] border-emerald-400/50 text-emerald-300'
                        : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                      : `${theme.inputBg} ${theme.border} ${theme.textSecondary} hover:${theme.text}`
                  }`}
                  title={unit.title}
                >
                  <span>Unit {uIdx + 1}</span>
                  <span className="opacity-75">{unitDone}/{unit.lessons.length}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Lessons Grid */}
        <div className="space-y-8">
          {filteredUnitEntries.length === 0 ? (
            <div className={`${theme.cardBg} rounded-xl border ${theme.border} p-10 text-center`}>
              <p className={`text-base font-semibold ${theme.text} mb-1`}>No matching lessons found</p>
              <p className={`text-sm ${theme.textSecondary} mb-4`}>Try clearing your search or switching back to All lessons.</p>
              <button
                type="button"
                onClick={() => { setLessonFilter('all'); setSearchQuery(''); }}
                className={`px-4 py-2 rounded-lg text-xs font-semibold ${theme.primary} ${theme.primaryHover} text-white cursor-pointer`}
              >
                Reset Filters
              </button>
            </div>
          ) : filteredUnitEntries.map(([unitId, unit, matchingLessons]) => (
            <div key={unitId} id={`unit-section-${unitId}`} className={`${theme.cardBg} rounded-xl shadow-lg p-6 border ${isChristmas ? 'border-emerald-700/45' : theme.border} scroll-mt-6`}>
              <div className="flex items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <Book className={`w-6 h-6 ${theme.accent}`} />
                  <h2 className={`text-2xl font-semibold ${theme.text}`}>{unit.title}</h2>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${theme.inputBg} border ${theme.border} ${theme.textSecondary}`}>
                  {unit.lessons.filter(l => isLessonCompleted(l.id)).length}/{unit.lessons.length} completed
                </span>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {matchingLessons.map(({ lesson, index }) => {
                  const completed = isLessonCompleted(lesson.id);
                  const unlocked = isLessonUnlocked(unitId, index);
                  const result = getLessonResult(lesson.id);

                  return (
                    <div
                      key={lesson.id}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        unlocked
                          ? completed
                            ? isChristmas
                              ? 'border-emerald-400/70 bg-[#102e2b] hover:border-emerald-300 hover:shadow-lg ring-1 ring-emerald-400/25'
                              : `border-green-500 ${theme.cardBg} hover:shadow-md ring-1 ring-green-200 dark:ring-emerald-500/30`
                            : isChristmas
                              ? 'border-emerald-700/45 bg-[#0c1e24] hover:border-amber-400/55 hover:shadow-lg'
                              : `${theme.border} ${theme.cardBg} hover:shadow-md hover:${theme.border}`
                          : `${theme.border} ${theme.cardBg} opacity-55 cursor-not-allowed`
                      }`}
                      onClick={() => unlocked && handleStartLesson(lesson, unitId)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h3 className={`font-semibold ${theme.text}`}>{lesson.title}</h3>
                        <div className="flex items-center gap-1">
                          {completed ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : unlocked ? (
                            <Play className={`w-5 h-5 ${theme.accent}`} />
                          ) : (
                            <Lock className={`w-5 h-5 ${theme.textSecondary}`} />
                          )}
                        </div>
                      </div>

                      <p className={`text-sm ${theme.textSecondary} mb-3`}>{lesson.description}</p>

                      {result && (result.wpm > 0 || result.accuracy > 0) && (
                        <div className={`flex items-center gap-4 text-xs ${theme.textSecondary} mb-2`}>
                          <span>WPM: {result.wpm}</span>
                          <span>Accuracy: {result.accuracy}%</span>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  result.accuracy >= (i + 1) * 20
                                    ? 'text-yellow-400 fill-current'
                                    : `${theme.textSecondary}`
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {unlocked && !completed && (
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${theme.accent} font-medium`}>Start Lesson</span>
                          <ArrowRight className={`w-4 h-4 ${theme.accent}`} />
                        </div>
                      )}

                      {completed && (
                        <div className="flex items-center justify-between">
                          <span className={`text-sm font-medium ${isChristmas ? 'text-emerald-400' : 'text-green-600'}`}>Completed</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartLesson(lesson, unitId);
                            }}
                            className={`text-xs font-semibold cursor-pointer px-2.5 py-1 rounded-md transition-colors ${
                              isChristmas
                                ? 'bg-amber-400/15 text-amber-300 hover:bg-amber-400/25 border border-amber-400/30'
                                : `${theme.accent} hover:${theme.accentHover}`
                            }`}
                          >
                            Practice Again
                          </button>
                        </div>
                      )}

                      {!unlocked && !completed && (
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${theme.textSecondary}`}>Locked</span>
                          <span className={`text-xs ${theme.textSecondary} opacity-75`}>Complete previous lesson</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TypingLessons;
