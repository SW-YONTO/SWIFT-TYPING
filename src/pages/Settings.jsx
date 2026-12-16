import React, { useState, useEffect, useRef } from 'react';
import { 
  Settings as SettingsIcon, 
  Palette, 
  Clock, 
  Hash, 
  Save, 
  BarChart3,
  Type,
  User,
  Edit3,
  Check,
  X,
  Sliders,
  Monitor,
  Smartphone,
  Hand,
  RotateCcw,
  Laptop,
  MonitorSpeaker,
  Calendar,
  TrendingUp,
  Volume2,
  VolumeX,
  Trophy,
  Star,
  Download,
  Upload,
  Flame,
  AlertCircle,
  Camera,
  Plus,
  RefreshCw,
  WifiOff,
  Award,
  Sun,
  Moon,
  TreePine,
  Sparkles
} from 'lucide-react';
import { progressManager, themes, userManager, streakManager, dataManager } from '../utils/storage';
import { useTheme } from '../contexts/ThemeContext';
import Footer from '../components/Footer';
import AnalyticsCalendar from '../components/AnalyticsCalendar';
import AchievementsPanel from '../components/AchievementsPanel';
import CompletionCertificate from '../components/admin/CompletionCertificate';
import { soundEffects } from '../utils/soundEffects';
import { achievementManager } from '../utils/achievements';

import { compressImageToBase64 } from '../utils/image';
import packageJson from '../../package.json';
import { HeroPineCorners } from '../addons/christmas';

// Available avatars (14 default avatars)
const AVATARS = Array.from({ length: 14 }, (_, i) => `avatar${i + 1}.png`);

const Settings = ({ currentUser, settings = {}, onSettingsChange, onUserUpdate }) => {
  const safeSettings = settings && typeof settings === 'object' ? settings : {};
  const [localSettings, setLocalSettings] = useState({
    ...safeSettings,
    fontSize: safeSettings.fontSize || 'medium',
    fontFamily: safeSettings.fontFamily || 'inter',
    practiceMode: safeSettings.practiceMode || 'time',
    timeLimit: safeSettings.timeLimit || 60,
    wordLimit: safeSettings.wordLimit || 50,
    showVirtualHand: safeSettings.showVirtualHand === true, // Strict boolean check
    handPositionHeight: safeSettings.handPositionHeight || '100%',
    handPositionBottom: safeSettings.handPositionBottom || '35%',
    handPositionLeft: safeSettings.handPositionLeft || '56%',
    userName: currentUser?.username || ''
  });
  const [saved, setSaved] = useState(false);
  const [editingUsername, setEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState(currentUser?.username || '');
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => soundEffects.getConfig().enabled);
  const [soundVolume, setSoundVolume] = useState(() => soundEffects.getConfig().volume);
  const [soundTypeState, setSoundTypeState] = useState(() => soundEffects.getConfig().soundType || 'default');
  const [autoSaved, setAutoSaved] = useState(false);
  const autoSaveTimerRef = useRef(null);
  const [streakData, setStreakData] = useState(() => streakManager.checkStreak(currentUser?.id));
  const [importStatus, setImportStatus] = useState(null);
  const fileInputRef = useRef(null);
  const avatarInputRef = useRef(null);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [currentAvatar, setCurrentAvatar] = useState(() => currentUser?.avatar || 'avatar1.png');

  // Electron Updater States
  const [updateStatus, setUpdateStatus] = useState('idle'); // idle, checking, available, downloading, downloaded, error, not-available
  const [updateProgress, setUpdateProgress] = useState(0);
  const [updateVersion, setUpdateVersion] = useState(null);
  const [updateError, setUpdateError] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const isElectron = window.electronAPI !== undefined;

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (!isElectron || !window.electronAPI) return;

    const unsubs = [];
    try {
      if (typeof window.electronAPI.onCheckingForUpdate === 'function') {
        unsubs.push(window.electronAPI.onCheckingForUpdate(() => setUpdateStatus('checking')));
      }
      if (typeof window.electronAPI.onUpdateAvailable === 'function') {
        unsubs.push(window.electronAPI.onUpdateAvailable((info) => {
          setUpdateVersion(info);
          setUpdateStatus('available');
        }));
      }
      if (typeof window.electronAPI.onUpdateNotAvailable === 'function') {
        unsubs.push(window.electronAPI.onUpdateNotAvailable(() => setUpdateStatus('not-available')));
      }
      if (typeof window.electronAPI.onDownloadProgress === 'function') {
        unsubs.push(window.electronAPI.onDownloadProgress((progressObj) => {
          setUpdateStatus('downloading');
          setUpdateProgress(Math.round(progressObj.percent || 0));
        }));
      }
      if (typeof window.electronAPI.onUpdateDownloaded === 'function') {
        unsubs.push(window.electronAPI.onUpdateDownloaded((info) => {
          setUpdateVersion(info);
          setUpdateStatus('downloaded');
        }));
      }
      if (typeof window.electronAPI.onUpdateError === 'function') {
        unsubs.push(window.electronAPI.onUpdateError((err) => {
          setUpdateStatus('error');
          setUpdateError(typeof err === 'string' ? err : (err?.message || 'Error checking or downloading update'));
        }));
      }
    } catch (e) {
      console.warn('Failed to register updater listeners:', e);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubs.forEach(fn => {
        if (typeof fn === 'function') fn();
      });
    };
  }, [isElectron]);

  const handleCheckForUpdates = async () => {
    if (!isOnline) {
      setUpdateStatus('error');
      setUpdateError('Internet connection required to check for updates.');
      return;
    }
    setUpdateStatus('checking');
    setUpdateError('');
    try {
      if (window.electronAPI?.checkForUpdates) {
        window.electronAPI.checkForUpdates();
      } else {
        // Fallback for Web browser users: check GitHub releases directly
        const res = await fetch('https://api.github.com/repos/SW-YONTO/SWIFT-TYPING/releases/latest');
        if (res.ok) {
          const data = await res.json();
          const latestVersion = data.tag_name ? data.tag_name.replace(/^v/, '') : '3.26.12';
          const p1 = latestVersion.split('.').map(Number);
          const p2 = '3.26.12'.split('.').map(Number);
          let isNewer = false;
          for (let i = 0; i < 3; i++) {
            if ((p1[i] || 0) > (p2[i] || 0)) { isNewer = true; break; }
            if ((p1[i] || 0) < (p2[i] || 0)) { break; }
          }
          if (isNewer) {
            setUpdateVersion({ version: latestVersion, releaseDate: data.published_at, note: data.body });
            setUpdateStatus('available');
          } else {
            setUpdateVersion({ version: latestVersion, releaseDate: data.published_at });
            setUpdateStatus('not-available');
          }
        } else {
          setUpdateStatus('not-available');
        }
      }
    } catch (e) {
      setUpdateStatus('error');
      setUpdateError(e?.message || 'Failed to check for updates.');
    }
  };

  const handleDownloadUpdate = () => {
    if (!isOnline) {
      setUpdateStatus('error');
      setUpdateError('Internet connection required to download update.');
      return;
    }
    setUpdateStatus('downloading');
    setUpdateProgress(0);
    try {
      if (window.electronAPI?.downloadUpdate) {
        window.electronAPI.downloadUpdate();
      } else {
        setUpdateStatus('error');
        setUpdateError('Download updater API is not available.');
      }
    } catch (e) {
      setUpdateStatus('error');
      setUpdateError(e?.message || 'Failed to start download.');
    }
  };

  const handleQuitAndInstall = () => {
    try {
      if (window.electronAPI?.quitAndInstall) {
        window.electronAPI.quitAndInstall();
      }
    } catch (e) {
      console.warn('Failed to quit and install:', e);
    }
  };

  // Update streak data on mount
  useEffect(() => {
    if (currentUser?.id) {
      setStreakData(streakManager.checkStreak(currentUser.id));
    }
  }, [currentUser?.id]);

  // Handle export
  const handleExport = () => {
    if (currentUser) {
      dataManager.downloadExport(currentUser.id, currentUser.username);
      soundEffects.playSuccess();
    }
  };

  // Handle import
  const handleImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = dataManager.importUserData(currentUser.id, e.target.result);
      setImportStatus(result);
      if (result.success) {
        soundEffects.playAchievement();
        // Refresh the page after successful import
        setTimeout(() => window.location.reload(), 1500);
      } else {
        soundEffects.playError();
      }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  // Handle avatar upload
  const handleAvatarUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      // Compress and resize image
      const base64Avatar = await compressImageToBase64(file, 200, 0.8);
      userManager.updateUserAvatar(currentUser.id, base64Avatar);
      setCurrentAvatar(base64Avatar);
      setShowAvatarModal(false);
      soundEffects.playSuccess();
      if (onUserUpdate) onUserUpdate();
    } catch (error) {
      console.error('Failed to process avatar image:', error);
      soundEffects.playError();
      alert('Failed to process image. Please try a different image.');
    } finally {
      if (avatarInputRef.current) {
        avatarInputRef.current.value = ''; // Reset input
      }
    }
  };

  // Handle avatar change (for predefined avatars)
  const handleAvatarChange = (newAvatar) => {
    userManager.updateUserAvatar(currentUser.id, newAvatar);
    setCurrentAvatar(newAvatar);
    setShowAvatarModal(false);
    soundEffects.playSuccess();
    if (onUserUpdate) onUserUpdate();
  };

  // Get avatar path
  const getAvatarPath = (avatar) => {
    if (avatar && avatar.startsWith('data:image/')) return avatar;
    try {
      return new URL(`../assets/avatars/${avatar}`, import.meta.url).href;
    } catch {
      return new URL('../assets/avatars/avatar1.png', import.meta.url).href;
    }
  };

  // Handle manual input changes for hand position
  const handleManualPositionInput = (key, value) => {
    // Validate and format the input
    let numValue = parseInt(value.replace(/[^0-9]/g, ''));
    if (isNaN(numValue)) return;
    
    // Apply constraints based on the setting type
    if (key === 'handPositionHeight') {
      numValue = Math.max(70, Math.min(130, numValue));
    } else if (key === 'handPositionBottom') {
      numValue = Math.max(5, Math.min(50, numValue));
    } else if (key === 'handPositionLeft') {
      numValue = Math.max(45, Math.min(65, numValue));
    }
    
    handleSettingChange(key, `${numValue}%`);
  };
  const { 
    theme, 
    themeKey, 
    fontSize, 
    fontFamily,
    changeTheme, 
    changeFontSize, 
    changeFontFamily,
    isDarkMode
  } = useTheme();
  const isChristmas = themeKey === 'christmas';

  useEffect(() => {
    const cur = settings && typeof settings === 'object' ? settings : {};
    setLocalSettings({
      ...cur,
      theme: themeKey,
      fontSize: fontSize,
      fontFamily: fontFamily,
      practiceMode: cur.practiceMode || 'time',
      timeLimit: cur.timeLimit || 60,
      wordLimit: cur.wordLimit || 50,
      showVirtualHand: cur.showVirtualHand === true, // Strict boolean check
      handPositionHeight: cur.handPositionHeight || '100%',
      handPositionBottom: cur.handPositionBottom || '35%',
      handPositionLeft: cur.handPositionLeft || '56%',
      userName: currentUser?.username || ''
    });
  }, [settings, themeKey, fontSize, fontFamily, currentUser]);

  const triggerAutoSaveFeedback = () => {
    setAutoSaved(true);
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = setTimeout(() => {
      setAutoSaved(false);
    }, 2000);
  };

  const handleSettingChange = (key, value) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    setSaved(false);

    // Apply changes immediately for UI settings
    if (key === 'theme') {
      changeTheme(value);
    } else if (key === 'fontSize') {
      changeFontSize(value);
    } else if (key === 'fontFamily') {
      changeFontFamily(value);
    }

    // Auto-save to storage & notify parent app immediately
    if (currentUser?.id) {
      progressManager.updateSettings(currentUser.id, newSettings);
    }
    if (onSettingsChange) {
      onSettingsChange(newSettings);
    }

    triggerAutoSaveFeedback();
  };

  const handleUsernameEdit = () => {
    setEditingUsername(true);
    setNewUsername(currentUser?.username || '');
  };

  const handleUsernameSave = () => {
    if (newUsername.trim() && newUsername !== currentUser?.username) {
      // Update user in storage
      const users = userManager.getUsers();
      const userIndex = users.findIndex(user => user.id === currentUser.id);
      if (userIndex !== -1) {
        users[userIndex].username = newUsername.trim();
        localStorage.setItem('typing_app_users', JSON.stringify(users));
        
        // Update local settings
        handleSettingChange('userName', newUsername.trim());
        
        // Notify parent to refresh current user state
        if (onUserUpdate) onUserUpdate();
      }
    }
    setEditingUsername(false);
  };

  const handleUsernameCancel = () => {
    setNewUsername(currentUser?.username || '');
    setEditingUsername(false);
  };

  const handleSave = () => {
    if (currentUser?.id) {
      progressManager.updateSettings(currentUser.id, localSettings);
    }
    if (onSettingsChange) {
      onSettingsChange(localSettings);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const userProgress = progressManager.getUserProgress(currentUser?.id);

  const fontSizeOptions = [
    { value: 'small', label: 'Small (20px)', preview: 'text-sm' },
    { value: 'medium', label: 'Medium (24px)', preview: 'text-md' },
    { value: 'large', label: 'Large (30px)', preview: 'text-xl' },
    { value: 'xl', label: 'Extra Large (36px)', preview: 'text-2xl' }
  ];

  const fontFamilyOptions = [
    { value: 'inter', label: 'Inter (Sans-serif)', class: 'font-sans' },
    { value: 'roboto', label: 'Roboto (Sans-serif)', class: 'font-sans' },
    { value: 'mono', label: 'JetBrains Mono (Monospace)', class: 'font-mono' },
    { value: 'serif', label: 'Georgia (Serif)', class: 'font-serif' }
  ];

  return (
    <div className={`min-h-screen ${theme.background} py-8`}>
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className={isChristmas
          ? 'relative text-center mb-10 px-6 py-8 rounded-2xl bg-[#091824]/65 backdrop-blur-[2px] border border-amber-400/30 shadow-xl overflow-hidden'
          : 'text-center mb-12'
        }>
          {isChristmas && <HeroPineCorners />}
          {isChristmas && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#b91c1c] border border-amber-400/45 text-amber-200 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Christmas Winter Night</span>
            </div>
          )}
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className={`p-3 ${theme.primary} ${isChristmas ? 'border border-amber-400/40' : ''} rounded-2xl shadow-lg`}>
              <SettingsIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className={`text-4xl font-bold ${theme.text}`}>Settings</h1>
          </div>
          <p className={`${theme.textSecondary} text-lg`}>Customize your typing experience</p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Settings Panel */}
          <div className="lg:col-span-3 space-y-8">
            
            {/* User Profile Section */}
            <div className={`${theme.cardBg} rounded-2xl shadow-lg border ${isChristmas ? 'border-amber-400/25' : theme.border} p-8`}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-2 ${theme.primary} rounded-lg`}>
                  <User className="w-5 h-5 text-white" />
                </div>
                <h2 className={`text-2xl font-semibold ${theme.text}`}>Profile</h2>
              </div>
              
              <div className="space-y-6">
                {/* Avatar Section */}
                <div>
                  <label className={`block text-sm font-medium ${theme.text} mb-3`}>
                    Profile Avatar
                  </label>
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <div className={`w-24 h-24 rounded-full ${theme.primary} p-1 shadow-md`}>
                        <img
                          src={getAvatarPath(currentAvatar)}
                          alt="Profile Avatar"
                          className={`w-full h-full rounded-full object-cover border-4 ${isDarkMode ? 'border-gray-800' : 'border-white'}`}
                        />
                      </div>
                      <button
                        onClick={() => setShowAvatarModal(true)}
                        className={`absolute -bottom-1 -right-1 p-2 ${theme.primary} text-white rounded-full shadow-lg hover:opacity-90 transition-all transform hover:scale-110 border-2 ${isDarkMode ? 'border-gray-800' : 'border-white'}`}
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>
                    <div>
                      <p className={`${theme.text} font-medium mb-1`}>Change your avatar</p>
                      <p className={`${theme.textSecondary} text-sm mb-3`}>Select a preset avatar or upload your own</p>
                      <button
                        onClick={() => setShowAvatarModal(true)}
                        className={`px-4 py-2 ${theme.secondary} ${theme.accent} rounded-lg hover:opacity-90 transition-all text-sm font-medium flex items-center gap-2`}
                      >
                        <Camera className="w-4 h-4" />
                        Select Avatar
                      </button>
                    </div>
                  </div>
                </div>

                {/* Username Section */}
                <div>
                  <label className={`block text-sm font-medium ${theme.text} mb-3`}>
                    Username
                  </label>
                  <div className="flex items-center gap-3">
                    {editingUsername ? (
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                          className={`flex-1 px-4 py-3 border ${theme.border} rounded-xl ${theme.inputBg} ${theme.text} focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                          placeholder="Enter username"
                          autoFocus
                          autoComplete="username"
                          autoCorrect="off"
                          autoCapitalize="off"
                          spellCheck="false"
                          data-gramm="false"
                          data-gramm_editor="false"
                          data-enable-grammarly="false"
                        />
                        <button
                          onClick={handleUsernameSave}
                          className={`p-3 rounded-xl transition-colors ${isDarkMode ? 'bg-green-600 hover:bg-green-500 text-white' : 'bg-green-500 hover:bg-green-400 text-white shadow-sm'}`}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={handleUsernameCancel}
                          className={`p-3 rounded-xl transition-colors ${isDarkMode ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-red-500 hover:bg-red-400 text-white shadow-sm'}`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`px-4 py-3 ${theme.inputBg} border ${theme.border} rounded-xl flex-1 ${theme.text}`}>
                          {currentUser?.username}
                        </div>
                        <button
                          onClick={handleUsernameEdit}
                          className={`p-3 ${theme.secondary} ${theme.accent} rounded-xl ${theme.secondaryHover} transition-colors`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Avatar Selection Modal */}
            {showAvatarModal && (
              <div
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
                onClick={() => setShowAvatarModal(false)}
              >
                <div
                  className={`${theme.cardBg} rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto border ${theme.border} shadow-2xl`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className={`text-2xl font-bold ${theme.text}`}>Choose Your Avatar</h3>
                    <button
                      onClick={() => setShowAvatarModal(false)}
                      className={`p-2 ${theme.secondary} rounded-lg hover:opacity-80 transition-all`}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-4 mb-6">
                    {AVATARS.map((avatar) => (
                      <button
                        key={avatar}
                        onClick={() => handleAvatarChange(avatar)}
                        className={`relative rounded-full overflow-hidden transition-all hover:scale-110 aspect-square p-0.5 ${
                          currentAvatar === avatar
                            ? 'bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 shadow-lg ring-4 ring-blue-300'
                            : 'bg-gradient-to-br from-gray-300 via-gray-200 to-gray-300 hover:from-blue-300 hover:via-purple-300 hover:to-pink-300'
                        }`}
                      >
                        <div className={`rounded-full overflow-hidden ${
                          isDarkMode ? 'bg-gray-800' : 'bg-white'
                        } p-1 w-full h-full`}>
                          <img
                            src={getAvatarPath(avatar)}
                            alt={`Avatar ${avatar}`}
                            className="w-full h-full object-cover rounded-full"
                          />
                        </div>
                        {currentAvatar === avatar && (
                          <div className="absolute inset-0 bg-blue-500 bg-opacity-20 flex items-center justify-center rounded-full">
                            <Check className="w-8 h-8 text-white drop-shadow-lg" />
                          </div>
                        )}
                      </button>
                    ))}

                    {/* Upload Custom Avatar Button */}
                    <button
                      onClick={() => avatarInputRef.current?.click()}
                      className={`relative rounded-full overflow-hidden transition-all hover:scale-110 aspect-square p-0.5 bg-gradient-to-br from-gray-300 via-gray-200 to-gray-300 hover:from-blue-300 hover:via-purple-300 hover:to-pink-300 group`}
                    >
                      <div className={`rounded-full overflow-hidden ${
                        isDarkMode ? 'bg-gray-800' : 'bg-white'
                      } p-1 w-full h-full flex flex-col items-center justify-center`}>
                        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-1 group-hover:bg-blue-100 dark:group-hover:bg-blue-900 transition-colors">
                          <Plus className="w-5 h-5 text-gray-500 dark:text-gray-400 group-hover:text-blue-500" />
                        </div>
                        <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 group-hover:text-blue-500 text-center leading-tight">
                          Custom
                        </span>
                      </div>
                    </button>
                    <input 
                      type="file" 
                      accept="image/*" 
                      ref={avatarInputRef} 
                      onChange={handleAvatarUpload} 
                      className="hidden" 
                    />
                  </div>
                  
                  <button
                    onClick={() => setShowAvatarModal(false)}
                    className={`w-full py-3 rounded-xl ${theme.secondary} ${theme.accent} hover:opacity-90 transition-all font-medium`}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {/* Appearance Settings */}
            <div className={`${theme.cardBg} rounded-2xl shadow-lg border ${theme.border} p-8`}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-2 ${theme.primary} rounded-lg`}>
                  <Palette className="w-5 h-5 text-white" />
                </div>
                <h2 className={`text-2xl font-semibold ${theme.text}`}>Appearance</h2>
              </div>
              
              <div className="space-y-8">
                {/* Color Theme Selection */}
                <div>
                  <label className={`block text-sm font-medium ${theme.text} mb-4`}>
                    Theme Selection
                  </label>
                  
                  {/* Light Themes */}
                  <div className="mb-6">
                    <h3 className={`text-sm font-medium ${theme.textSecondary} mb-3 flex items-center gap-2`}>
                      <Sun className="w-4 h-4 text-amber-500" /> Light Themes
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {Object.entries(themes).filter(([, themeData]) => themeData.mode === 'light').map(([key, themeData]) => (
                        <div
                          key={key}
                          className={`p-3 rounded-lg border-2 cursor-pointer transition-all hover:scale-105 ${
                            themeKey === key
                              ? `${theme.primary} border-transparent shadow-lg text-white`
                              : `${theme.inputBg} ${theme.border} hover:${theme.border} ${theme.text}`
                          }`}
                          onClick={() => handleSettingChange('theme', key)}
                        >
                          <div className={`w-full h-6 rounded-md mb-2 ${themeData.primary} shadow-sm`}></div>
                          <div className="text-center">
                            <div className="text-xs font-medium">{themeData.name}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dark Themes */}
                  <div>
                    <h3 className={`text-sm font-medium ${theme.textSecondary} mb-3 flex items-center gap-2`}>
                      <Moon className="w-4 h-4 text-indigo-400" /> Dark Themes
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {Object.entries(themes).filter(([, themeData]) => themeData.mode === 'dark').map(([key, themeData]) => {
                        const isChristmasCard = key === 'christmas';
                        const isSelected = themeKey === key;
                        return (
                          <div
                            key={key}
                            className={`relative p-3 rounded-xl border-2 cursor-pointer transition-all duration-300 hover:scale-105 ${
                              isSelected
                                ? isChristmasCard
                                  ? 'bg-[#0d2224] border-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.3)] text-[#f0f7fa] ring-2 ring-amber-400/45'
                                  : `${theme.primary} border-transparent shadow-lg text-white`
                                : isChristmasCard
                                  ? 'bg-[#091824] border-emerald-600/60 hover:border-amber-400/70 text-[#f0f7fa]'
                                  : `${theme.inputBg} ${theme.border} hover:${theme.border} ${theme.text}`
                            }`}
                            onClick={() => handleSettingChange('theme', key)}
                          >
                            {isChristmasCard && (
                              <span className="absolute -top-2.5 right-2 px-2 py-0.5 rounded-full bg-[#b91c1c] border border-amber-400/50 text-amber-200 font-bold text-[9px] shadow-sm tracking-wider uppercase">
                                Christmas
                              </span>
                            )}
                            {isChristmasCard ? (
                              <div className="w-full h-6 rounded-md mb-2 shadow-sm flex overflow-hidden border border-amber-400/40">
                                <div className="w-1/2 h-full bg-[#b91c1c]" />
                                <div className="w-1/2 h-full bg-[#15803d]" />
                              </div>
                            ) : (
                              <div className={`w-full h-6 rounded-md mb-2 shadow-sm ${themeData.primary}`}></div>
                            )}
                            <div className="text-center">
                              <div className="text-xs font-semibold flex items-center justify-center gap-1.5">
                                {isChristmasCard && <TreePine className="w-3.5 h-3.5 text-emerald-400" />}
                                <span>{themeData.name}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Typography Settings */}
            <div className={`${theme.cardBg} rounded-2xl shadow-lg border ${theme.border} p-8`}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-2 ${theme.primary} rounded-lg`}>
                  <Type className="w-5 h-5 text-white" />
                </div>
                <h2 className={`text-2xl font-semibold ${theme.text}`}>Typography</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                {/* Font Size */}
                <div>
                  <label className={`block text-sm font-medium ${theme.text} mb-3`}>
                    Font Size
                  </label>
                  <div className="space-y-2">
                    {fontSizeOptions.map(option => (
                      <div
                        key={option.value}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          localSettings.fontSize === option.value
                            ? `${theme.primary} border-transparent text-white shadow-lg`
                            : `${theme.inputBg} ${theme.border} ${theme.text} hover:${theme.border}`
                        }`}
                        onClick={() => handleSettingChange('fontSize', option.value)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{option.label}</span>
                          <span className={`${option.preview} opacity-75`}>Sample text</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Font Family */}
                <div>
                  <label className={`block text-sm font-medium ${theme.text} mb-3`}>
                    Font Family
                  </label>
                  <div className="space-y-2">
                    {fontFamilyOptions.map(option => (
                      <div
                        key={option.value}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          localSettings.fontFamily === option.value
                            ? `${theme.primary} border-transparent text-white shadow-lg`
                            : `${theme.inputBg} ${theme.border} ${theme.text} hover:${theme.border}`
                        }`}
                        onClick={() => handleSettingChange('fontFamily', option.value)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{option.label}</span>
                          <span className={`${option.class} opacity-75`}>Sample text</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Practice Preferences */}
            <div className={`${theme.cardBg} rounded-2xl shadow-lg border ${theme.border} p-8`}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-2 ${theme.primary} rounded-lg`}>
                  <Sliders className="w-5 h-5 text-white" />
                </div>
                <h2 className={`text-2xl font-semibold ${theme.text}`}>Practice Preferences</h2>
              </div>
              
              <div className="space-y-8">
                {/* Practice Mode Selection */}
                <div>
                  <label className={`block text-sm font-medium ${theme.text} mb-3`}>
                    Default Practice Mode
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        localSettings.practiceMode === 'time'
                          ? `${theme.primary} border-transparent text-white shadow-lg`
                          : `${theme.inputBg} ${theme.border} ${theme.text} hover:${theme.border}`
                      }`}
                      onClick={() => handleSettingChange('practiceMode', 'time')}
                    >
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5" />
                        <div>
                          <div className="font-semibold">Time Mode</div>
                          <div className="text-xs opacity-75">Practice for a set duration</div>
                        </div>
                      </div>
                    </div>
                    
                    <div
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        localSettings.practiceMode === 'word'
                          ? `${theme.primary} border-transparent text-white shadow-lg`
                          : `${theme.inputBg} ${theme.border} ${theme.text} hover:${theme.border}`
                      }`}
                      onClick={() => handleSettingChange('practiceMode', 'word')}
                    >
                      <div className="flex items-center gap-3">
                        <Hash className="w-5 h-5" />
                        <div>
                          <div className="font-semibold">Word Mode</div>
                          <div className="text-xs opacity-75">Practice for a set word count</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  {/* Time Limits */}
                  <div>
                    <label className={`block text-sm font-medium ${theme.text} mb-3`}>
                      Time Limit Options
                    </label>
                    <select
                      value={localSettings.timeLimit}
                      onChange={(e) => handleSettingChange('timeLimit', parseInt(e.target.value))}
                      className={`w-full px-4 py-3 border ${theme.border} rounded-xl ${theme.inputBg} ${theme.text} focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                    >
                      <option value={15}>15 seconds</option>
                      <option value={30}>30 seconds</option>
                      <option value={60}>1 minute</option>
                      <option value={300}>5 minutes</option>
                      <option value={600}>10 minutes</option>
                      <option value={900}>15 minutes</option>
                      <option value={0}>No limit</option>
                    </select>
                  </div>

                  {/* Word Limits */}
                  <div>
                    <label className={`block text-sm font-medium ${theme.text} mb-3`}>
                      Word Limit Options
                    </label>
                    <select
                      value={localSettings.wordLimit}
                      onChange={(e) => handleSettingChange('wordLimit', parseInt(e.target.value))}
                      className={`w-full px-4 py-3 border ${theme.border} rounded-xl ${theme.inputBg} ${theme.text} focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                    >
                      <option value={10}>10 words</option>
                      <option value={25}>25 words</option>
                      <option value={50}>50 words</option>
                      <option value={100}>100 words</option>
                      <option value={200}>200 words</option>
                      <option value={500}>500 words</option>
                      <option value={0}>No limit</option>
                    </select>
                  </div>
                </div>

                {/* Virtual Hand Setting */}
                <div>
                  <label className={`block text-sm font-medium ${theme.text} mb-3 flex items-center gap-2`}>
                    <Hand className="w-4 h-4" />
                    Virtual Hand Guide
                  </label>
                  <div
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      localSettings.showVirtualHand
                        ? `${theme.primary} border-transparent text-white shadow-lg`
                        : `${theme.inputBg} ${theme.border} ${theme.text} hover:border-blue-300`
                    }`}
                    onClick={() => handleSettingChange('showVirtualHand', !localSettings.showVirtualHand)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold mb-1">Show Virtual Hand</div>
                        <div className="text-xs opacity-75">Display hand diagram showing proper finger placement for beginners</div>
                      </div>
                      <div className={`relative w-12 h-6 rounded-full transition-all ${
                        localSettings.showVirtualHand 
                          ? 'bg-white/20' 
                          : theme.mode === 'dark' ? 'bg-gray-600' : 'bg-gray-300'
                      }`}>
                        <div className={`absolute top-0.5 w-5 h-5 rounded-full transition-all transform ${
                          localSettings.showVirtualHand 
                            ? 'translate-x-6 bg-white' 
                            : 'translate-x-0.5 bg-white'
                        }`}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hand Position Adjustment */}
                {localSettings.showVirtualHand && (
                  <div>
                    <label className={`block text-sm font-medium ${theme.text} mb-3 flex items-center gap-2`}>
                      <Sliders className="w-4 h-4" />
                      Hand Position Adjustment
                    </label>
                    <div className={`p-6 rounded-xl border ${theme.border} ${theme.cardBg}`}>
                      <div className="space-y-6">
                        {/* Height Control */}
                        <div>
                          <label className={`block text-sm font-medium ${theme.text} mb-3 flex items-center justify-between`}>
                            <span>Hand Height</span>
                            <input
                              type="text"
                              value={localSettings.handPositionHeight || '100%'}
                              onChange={(e) => handleManualPositionInput('handPositionHeight', e.target.value)}
                              className={`w-20 text-sm font-mono px-2 py-1 rounded border ${theme.border} ${theme.inputBg} ${theme.text} text-center`}
                              placeholder="100%"
                              autoComplete="off"
                              spellCheck="false"
                              autoCorrect="off"
                            />
                          </label>
                          <div className="space-y-3">
                            <input
                              type="range"
                              min="70"
                              max="130"
                              step="1"
                              value={parseInt(localSettings.handPositionHeight?.replace('%', '')) || 100}
                              onChange={(e) => handleSettingChange('handPositionHeight', `${e.target.value}%`)}
                              className={`w-full h-2 rounded-lg appearance-none cursor-pointer hand-slider settings-slider ${theme.mode === 'dark' ? 'hand-slider-dark' : 'hand-slider-light'}`}
                              style={{ pointerEvents: 'auto' }}
                            />
                            <div className={`flex justify-between text-xs ${theme.textSecondary}`}>
                              <span>70% (Small)</span>
                              <span>100% (Normal)</span>
                              <span>130% (Large)</span>
                            </div>
                          </div>
                        </div>

                        {/* Bottom Position Control */}
                        <div>
                          <label className={`block text-sm font-medium ${theme.text} mb-3 flex items-center justify-between`}>
                            <span>Vertical Position (from bottom)</span>
                            <input
                              type="text"
                              value={localSettings.handPositionBottom || '35%'}
                              onChange={(e) => handleManualPositionInput('handPositionBottom', e.target.value)}
                              className={`w-20 text-sm font-mono px-2 py-1 rounded border ${theme.border} ${theme.inputBg} ${theme.text} text-center`}
                              placeholder="35%"
                              autoComplete="off"
                              spellCheck="false"
                              autoCorrect="off"
                            />
                          </label>
                          <div className="space-y-3">
                            <input
                              type="range"
                              min="5"
                              max="50"
                              step="1"
                              value={parseInt(localSettings.handPositionBottom?.replace('%', '')) || 35}
                              onChange={(e) => handleSettingChange('handPositionBottom', `${e.target.value}%`)}
                              className={`w-full h-2 rounded-lg appearance-none cursor-pointer hand-slider settings-slider ${theme.mode === 'dark' ? 'hand-slider-dark' : 'hand-slider-light'}`}
                              style={{ pointerEvents: 'auto' }}
                            />
                            <div className={`flex justify-between text-xs ${theme.textSecondary}`}>
                              <span>5% (Higher)</span>
                              <span>25% (Middle)</span>
                              <span>50% (Lower)</span>
                            </div>
                          </div>
                        </div>

                        {/* Left Position Control */}
                        <div>
                          <label className={`block text-sm font-medium ${theme.text} mb-3 flex items-center justify-between`}>
                            <span>Horizontal Position (from left)</span>
                            <input
                              type="text"
                              value={localSettings.handPositionLeft || '56%'}
                              onChange={(e) => handleManualPositionInput('handPositionLeft', e.target.value)}
                              className={`w-20 text-sm font-mono px-2 py-1 rounded border ${theme.border} ${theme.inputBg} ${theme.text} text-center`}
                              placeholder="56%"
                              autoComplete="off"
                              spellCheck="false"
                              autoCorrect="off"
                            />
                          </label>
                          <div className="space-y-3">
                            <input
                              type="range"
                              min="45"
                              max="65"
                              step="1"
                              value={parseInt(localSettings.handPositionLeft?.replace('%', '')) || 56}
                              onChange={(e) => handleSettingChange('handPositionLeft', `${e.target.value}%`)}
                              className={`w-full h-2 rounded-lg appearance-none cursor-pointer hand-slider settings-slider ${theme.mode === 'dark' ? 'hand-slider-dark' : 'hand-slider-light'}`}
                              style={{ pointerEvents: 'auto' }}
                            />
                            <div className={`flex justify-between text-xs ${theme.textSecondary}`}>
                              <span>45% (Left)</span>
                              <span>56% (Center)</span>
                              <span>65% (Right)</span>
                            </div>
                          </div>
                        </div>

                        {/* Reset and Preset Buttons */}
                        <div className={`flex flex-wrap gap-3 pt-4 border-t ${theme.border}`}>
                          <button
                            onClick={() => {
                              handleSettingChange('handPositionHeight', '100%');
                              handleSettingChange('handPositionBottom', '35%');
                              handleSettingChange('handPositionLeft', '56%');
                            }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.border} ${theme.text} ${theme.inputBg} hover:${theme.secondary} transition-colors text-sm`}
                          >
                            <RotateCcw className="w-4 h-4" />
                            Reset to Default
                          </button>
                          
                          <button
                            onClick={() => {
                              handleSettingChange('handPositionHeight', '85%');
                              handleSettingChange('handPositionBottom', '40%');
                              handleSettingChange('handPositionLeft', '58%');
                            }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.border} ${theme.text} ${theme.inputBg} hover:${theme.secondary} transition-colors text-sm`}
                          >
                            <Smartphone className="w-4 h-4" />
                            720p Preset
                          </button>
                          
                          <button
                            onClick={() => {
                              handleSettingChange('handPositionHeight', '115%');
                              handleSettingChange('handPositionBottom', '30%');
                              handleSettingChange('handPositionLeft', '54%');
                            }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.border} ${theme.text} ${theme.inputBg} hover:${theme.secondary} transition-colors text-sm`}
                          >
                            <MonitorSpeaker className="w-4 h-4" />
                            1080p+ Preset
                          </button>
                        </div>

                        <div className={`text-xs ${theme.textSecondary} p-4 rounded-lg ${theme.mode === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50'}`}>
                          <div className="flex items-start gap-2">
                            <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold mt-0.5">i</div>
                            <div>
                              <strong className={theme.text}>Tips:</strong>
                              <ul className="mt-1 space-y-1">
                                <li>• Height: Adjust hand size relative to keyboard</li>
                                <li>• Bottom: Higher values move hands lower on screen</li>
                                <li>• Left: Fine-tune horizontal alignment</li>
                                <li>• Use presets for common screen resolutions</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sound Settings */}
                <div>
                  <label className={`block text-sm font-medium ${theme.text} mb-3 flex items-center gap-2`}>
                    <Volume2 className="w-4 h-4" />
                    Sound Effects
                  </label>
                  <div className={`p-6 rounded-xl border ${theme.border} ${theme.cardBg}`}>
                    <div className="space-y-6">
                      {/* Sound Toggle */}
                      <div
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          soundEnabled
                            ? `${theme.primary} border-transparent text-white shadow-lg`
                            : `${theme.inputBg} ${theme.border} ${theme.text} hover:border-blue-300`
                        }`}
                        onClick={() => {
                          const newState = soundEffects.toggle();
                          setSoundEnabled(newState);
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold mb-1">Enable Sound Effects</div>
                            <div className="text-xs opacity-75">Play sounds on keypress, errors, and achievements</div>
                          </div>
                          <div className={`relative w-12 h-6 rounded-full transition-all ${
                            soundEnabled 
                              ? 'bg-white/20' 
                              : theme.mode === 'dark' ? 'bg-gray-600' : 'bg-gray-300'
                          }`}>
                            <div className={`absolute top-0.5 w-5 h-5 rounded-full transition-all transform ${
                              soundEnabled 
                                ? 'translate-x-6 bg-white' 
                                : 'translate-x-0.5 bg-white'
                            }`}></div>
                          </div>
                        </div>
                      </div>

                      {/* Volume Control */}
                      {soundEnabled && (
                        <div>
                          <label className={`block text-sm font-medium ${theme.text} mb-3 flex items-center justify-between`}>
                            <span>Volume</span>
                            <span className={`text-sm font-mono ${theme.textSecondary}`}>{Math.round(soundVolume * 100)}%</span>
                          </label>
                          <div className="space-y-3">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              step="5"
                              value={soundVolume * 100}
                              onChange={(e) => {
                                const newVolume = e.target.value / 100;
                                soundEffects.setVolume(newVolume);
                                setSoundVolume(newVolume);
                              }}
                              className={`w-full h-2 rounded-lg appearance-none cursor-pointer hand-slider settings-slider ${theme.mode === 'dark' ? 'hand-slider-dark' : 'hand-slider-light'}`}
                            />
                            <div className={`flex justify-between text-xs ${theme.textSecondary}`}>
                              <span>0%</span>
                              <span>50%</span>
                              <span>100%</span>
                            </div>
                          </div>
                          
                          {/* Keyboard Sound Profiles */}
                          <div className="pt-2 border-t border-gray-700/40">
                            <div className="flex items-center justify-between mb-2.5">
                              <label className={`block text-xs font-semibold uppercase tracking-wider ${theme.textSecondary}`}>
                                Keyboard Sound Profile
                              </label>
                              <span className={`text-[11px] ${theme.textSecondary}`}>Default is active by default</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              {/* 1. Default (Classic) */}
                              <button
                                type="button"
                                onClick={() => {
                                  soundEffects.setSoundType('default');
                                  setSoundTypeState('default');
                                  soundEffects.playKeypress();
                                  triggerAutoSaveFeedback();
                                }}
                                className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                                  soundTypeState === 'default' || soundTypeState === 'mechanical' || !soundTypeState
                                    ? `${theme.primary} border-transparent text-white shadow-md scale-[1.02]`
                                    : `${theme.inputBg} ${theme.border} ${theme.text} hover:${theme.border}`
                                }`}
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-bold text-sm">Default</span>
                                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">Classic</span>
                                </div>
                                <div className="text-xs opacity-75">Original typing sound</div>
                              </button>

                              {/* 2. Thocky */}
                              <button
                                type="button"
                                onClick={() => {
                                  soundEffects.setSoundType('thocky');
                                  setSoundTypeState('thocky');
                                  soundEffects.playKeypress();
                                  triggerAutoSaveFeedback();
                                }}
                                className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                                  soundTypeState === 'thocky'
                                    ? `${theme.primary} border-transparent text-white shadow-md scale-[1.02]`
                                    : `${theme.inputBg} ${theme.border} ${theme.text} hover:${theme.border}`
                                }`}
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-bold text-sm">Thocky</span>
                                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">Cream</span>
                                </div>
                                <div className="text-xs opacity-75">Deep, buttery acoustic thock</div>
                              </button>

                              {/* 3. Cherry MX */}
                              <button
                                type="button"
                                onClick={() => {
                                  soundEffects.setSoundType('cherry');
                                  setSoundTypeState('cherry');
                                  soundEffects.playKeypress();
                                  triggerAutoSaveFeedback();
                                }}
                                className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                                  soundTypeState === 'cherry'
                                    ? `${theme.primary} border-transparent text-white shadow-md scale-[1.02]`
                                    : `${theme.inputBg} ${theme.border} ${theme.text} hover:${theme.border}`
                                }`}
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-bold text-sm">Cherry MX</span>
                                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">Clicky</span>
                                </div>
                                <div className="text-xs opacity-75">Crisp, tactile snap & click</div>
                              </button>
                            </div>
                          </div>

                          {/* Sound Test Buttons */}
                          <div className="flex gap-2 mt-4">
                            <button
                              onClick={() => soundEffects.playKeypress()}
                              className={`flex-1 py-2 rounded-lg border ${theme.border} ${theme.text} ${theme.inputBg} hover:${theme.secondary} transition-colors text-sm`}
                            >
                              Test Keypress
                            </button>
                            <button
                              onClick={() => soundEffects.playError()}
                              className={`flex-1 py-2 rounded-lg border ${theme.border} ${theme.text} ${theme.inputBg} hover:${theme.secondary} transition-colors text-sm`}
                            >
                              Test Error
                            </button>
                            <button
                              onClick={() => soundEffects.playSuccess()}
                              className={`flex-1 py-2 rounded-lg border ${theme.border} ${theme.text} ${theme.inputBg} hover:${theme.secondary} transition-colors text-sm`}
                            >
                              Test Success
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-center">
              <button
                onClick={handleSave}
                className={`flex items-center gap-3 px-8 py-4 rounded-xl transition-all font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 ${
                  saved 
                    ? 'bg-green-600 text-white' 
                    : `${theme.primary} text-white ${theme.primaryHover}`
                }`}
              >
                <Save className="w-5 h-5" />
                {saved ? 'Settings Saved!' : 'Save All Settings'}
              </button>
            </div>
          </div>

          {/* Statistics Sidebar */}
          <div className="space-y-6">
            {/* User Stats */}
            <div className={`${theme.cardBg} rounded-2xl shadow-lg border ${theme.border} p-6`}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-2 ${theme.primary} rounded-lg`}>
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <h2 className={`text-xl font-semibold ${theme.text}`}>Your Stats</h2>
              </div>
              
              <div className="space-y-4">
                {(() => {
                  const validResults = userProgress?.testResults?.filter(r => r.type !== 'game' && (r.wpm || 0) > 0) || [];
                  const avgWpm = validResults.length 
                    ? Math.round(validResults.reduce((sum, r) => sum + (r.wpm || 0), 0) / validResults.length)
                    : (userProgress?.stats?.bestWPM || 0);

                  const validAccResults = userProgress?.testResults?.filter(r => (r.accuracy || 0) > 0) || [];
                  const avgAcc = validAccResults.length
                    ? Math.round(validAccResults.reduce((sum, r) => sum + (r.accuracy || 0), 0) / validAccResults.length)
                    : (userProgress?.stats?.bestAccuracy || 100);

                  return (
                    <>
                      <div className="flex justify-between items-center py-2">
                        <span className={`${theme.textSecondary} text-sm`}>Average WPM</span>
                        <span className={`font-bold ${theme.accent} text-lg`}>{avgWpm} WPM</span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2">
                        <span className={`${theme.textSecondary} text-sm`}>Average Accuracy</span>
                        <span className="font-bold text-emerald-500 text-lg">{avgAcc}%</span>
                      </div>

                      <div className="flex justify-between items-center py-2">
                        <span className={`${theme.textSecondary} text-sm`}>Best WPM</span>
                        <span className="font-bold text-blue-600 text-lg">{userProgress?.stats?.bestWPM || 0}</span>
                      </div>

                      <div className="flex justify-between items-center py-2">
                        <span className={`${theme.textSecondary} text-sm`}>Lessons Completed</span>
                        <span className="font-bold text-purple-600 text-lg">{(userProgress?.completedLessons || []).length}</span>
                      </div>

                      <div className="flex justify-between items-center py-2">
                        <span className={`${theme.textSecondary} text-sm`}>Total Time</span>
                        <span className="font-bold text-orange-600 text-lg">
                          {Math.round((userProgress?.stats?.totalTime || 0) / 60)} min
                        </span>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Recent Activity */}
            <div className={`${theme.cardBg} rounded-2xl shadow-lg border ${theme.border} p-6`}>
              <h2 className={`text-xl font-semibold ${theme.text} mb-6`}>Recent Activity</h2>
              
              <div className="space-y-3">
                {(userProgress?.testResults || []).slice(-5).reverse().map((result, index) => {
                  let displayTitle = (result.testTitle || result.content || 'Typing Practice').trim();
                  displayTitle = displayTitle.replace(/^(Adaptive Flow:\s*|Weak Key Drill:\s*)/i, '');
                  if (displayTitle.length > 26) {
                    displayTitle = displayTitle.slice(0, 24) + '…';
                  }

                  return (
                    <div key={index} className={`py-3 border-b ${theme.border} last:border-b-0`}>
                      <div className="flex justify-between items-center gap-3">
                        <div className="flex-1 min-w-0 pr-2">
                          <div 
                            className={`text-xs sm:text-sm font-medium ${theme.text} truncate`} 
                            title={result.testTitle || result.content || displayTitle}
                          >
                            {displayTitle}
                          </div>
                          <div className={`text-[11px] ${theme.textSecondary} mt-0.5`}>
                            {result.completedAt ? new Date(result.completedAt).toLocaleDateString() : '—'}
                          </div>
                        </div>
                        <div className="text-right shrink-0 whitespace-nowrap min-w-[70px]">
                          {result.type === 'game' ? (
                            <>
                              <div className="text-xs sm:text-sm font-bold text-purple-600 whitespace-nowrap">
                                {result.score || result.wpm} pts
                              </div>
                              <div className={`text-[11px] ${theme.textSecondary} whitespace-nowrap`}>
                                {result.accuracy}% acc
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="text-xs sm:text-sm font-bold text-blue-600 whitespace-nowrap">
                                {result.wpm} WPM
                              </div>
                              <div className={`text-[11px] ${theme.textSecondary} whitespace-nowrap`}>
                                {result.accuracy}% acc
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {(userProgress?.testResults || []).length === 0 && (
                  <div className={`text-center ${theme.textSecondary} py-8`}>
                    <Monitor className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No recent activity</p>
                    <p className="text-xs mt-1">Complete some tests to see your progress here</p>
                  </div>
                )}
              </div>
              
              {/* View Analytics Button */}
              <button
                onClick={() => setShowAnalytics(true)}
                className={`w-full mt-6 flex items-center justify-center gap-2 ${theme.primary} text-white px-4 py-3 rounded-xl ${theme.primaryHover} transition-all duration-200 hover:scale-[1.02] hover:shadow-lg`}
              >
                <Calendar className="w-5 h-5" />
                <span className="font-medium">View Analytics</span>
                <TrendingUp className="w-4 h-4" />
              </button>
            </div>
            
            {/* Achievements Card */}
            <div className={`${theme.cardBg} rounded-2xl shadow-lg border ${isChristmas ? 'border-amber-400/25' : theme.border} p-6`}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-2 ${isChristmas ? 'bg-[#b91c1c] border border-amber-400/40' : (theme.mode === 'dark' ? 'bg-amber-900/40' : 'bg-amber-100')} rounded-lg`}>
                  <Trophy className={`w-5 h-5 ${isChristmas ? 'text-amber-300' : (theme.mode === 'dark' ? 'text-amber-400' : 'text-amber-500')}`} />
                </div>
                <h2 className={`text-xl font-semibold ${theme.text}`}>Achievements</h2>
              </div>
              
              <div className="space-y-4">
                {(() => {
                  const userData = achievementManager.getUserAchievements(currentUser?.id);
                  const allAchievements = achievementManager.getAllAchievements(currentUser?.id);
                  const unlockedCount = allAchievements.filter(a => a.unlocked).length;
                  const xpProgress = achievementManager.getXPProgress(userData?.totalXP || 0);
                  
                  return (
                    <>
                      <div className="flex justify-between items-center py-2">
                        <span className={`${theme.textSecondary} text-sm`}>Level</span>
                        <span className={`font-bold ${theme.mode === 'dark' ? 'text-purple-400' : 'text-purple-600'} text-lg`}>
                          {userData?.level || 1}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2">
                        <span className={`${theme.textSecondary} text-sm`}>Total XP</span>
                        <span className={`font-bold ${theme.mode === 'dark' ? 'text-yellow-400' : 'text-yellow-600'} text-lg`}>
                          {(userData?.totalXP || 0).toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2">
                        <span className={`${theme.textSecondary} text-sm`}>Achievements</span>
                        <span className={`font-bold ${theme.mode === 'dark' ? 'text-green-400' : 'text-green-600'} text-lg`}>
                          {unlockedCount}/{allAchievements.length}
                        </span>
                      </div>
                      
                      {/* XP Progress Bar */}
                      <div className={`pt-2 border-t ${theme.border}`}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className={theme.textSecondary}>Level Progress</span>
                          <span className={theme.textSecondary}>{Math.round(xpProgress.percentage)}%</span>
                        </div>
                        <div className={`w-full h-2 rounded-full ${theme.mode === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                          <div 
                            className="h-full rounded-full bg-linear-to-r from-purple-500 to-pink-500 transition-all duration-500"
                            style={{ width: `${xpProgress.percentage}%` }}
                          />
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
              
              {/* View Achievements Button */}
              <button
                onClick={() => setShowAchievements(true)}
                className={`w-full mt-6 flex items-center justify-center gap-2 ${
                  isChristmas
                    ? 'bg-[#b91c1c] hover:bg-[#dc2626] border border-amber-400/40 shadow-lg'
                    : 'bg-amber-500 hover:bg-amber-400 shadow-lg shadow-amber-500/30'
                } text-white font-semibold px-4 py-3 rounded-xl transition-all duration-200 hover:scale-[1.02]`}
              >
                <Trophy className="w-5 h-5 text-amber-200" />
                <span className="font-bold">View Achievements</span>
                <Star className="w-4 h-4 text-amber-200" />
              </button>
            </div>
          </div>

          {/* Daily Streak Card */}
          <div className={`${theme.cardBg} rounded-2xl p-6 border ${isChristmas ? 'border-amber-400/25' : theme.border} shadow-lg`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-3 ${isChristmas ? 'bg-[#15803d] border border-amber-400/40' : (theme.mode === 'dark' ? 'bg-orange-900/40' : 'bg-orange-100')} rounded-xl`}>
                <Flame className={`w-6 h-6 ${isChristmas ? 'text-amber-300' : (theme.mode === 'dark' ? 'text-orange-400' : 'text-orange-500')}`} />
              </div>
              <div>
                <h3 className={`font-semibold ${theme.text}`}>Daily Streak</h3>
                <p className={`text-sm ${theme.textSecondary}`}>Keep practicing every day!</p>
              </div>
            </div>
            
            <div className="text-center py-4">
              <div className={`text-6xl font-bold ${
                streakData.currentStreak > 0 
                  ? theme.mode === 'dark' ? 'text-orange-400' : 'text-orange-500'
                  : theme.textSecondary
              } mb-2`}>
                {streakData.currentStreak}
              </div>
              <div className={`${theme.textSecondary} text-sm font-medium`}>
                {streakData.currentStreak === 1 ? 'Day' : 'Days'} Current Streak
              </div>
              {streakData.currentStreak > 0 && (
                <div className="flex items-center justify-center gap-1 mt-2">
                  <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
                  <span className={`text-sm ${theme.mode === 'dark' ? 'text-orange-400' : 'text-orange-600'}`}>
                    On Fire!
                  </span>
                </div>
              )}
            </div>
            
            <div className={`border-t ${theme.border} pt-4 mt-4`}>
              <div className="flex justify-between items-center py-2">
                <span className={`${theme.textSecondary} text-sm`}>Longest Streak</span>
                <span className={`font-bold ${theme.text}`}>{streakData.longestStreak} days</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className={`${theme.textSecondary} text-sm`}>Practice Days</span>
                <span className={`font-bold ${theme.text}`}>{streakData.practiceHistory?.length || 0}</span>
              </div>
              {streakData.lastPracticeDate && (
                <div className="flex justify-between items-center py-2">
                  <span className={`${theme.textSecondary} text-sm`}>Last Practice</span>
                  <span className={`font-medium ${theme.text}`}>
                    {streakData.lastPracticeDate === new Date().toISOString().split('T')[0] 
                      ? 'Today' 
                      : new Date(streakData.lastPracticeDate).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Application Info Card */}
          <div className={`${theme.cardBg} rounded-2xl p-6 border ${isChristmas ? 'border-amber-400/25' : theme.border} shadow-lg`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-3 ${isChristmas ? 'bg-[#123031] border border-amber-400/40' : (theme.mode === 'dark' ? 'bg-blue-900/40' : 'bg-blue-100')} rounded-xl`}>
                <Monitor className={`w-6 h-6 ${isChristmas ? 'text-amber-300' : (theme.mode === 'dark' ? 'text-blue-400' : 'text-blue-500')}`} />
              </div>
              <div>
                <h3 className={`font-semibold ${theme.text}`}>Application Info</h3>
                <p className={`text-sm ${theme.textSecondary}`}>About Swift Typing</p>
              </div>
            </div>
            
            <div className={`space-y-4`}>
              <div className="flex justify-between items-center py-2">
                <span className={`${theme.textSecondary} text-sm`}>Version</span>
                <span className={`font-bold ${theme.text}`}>{packageJson.version}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className={`${theme.textSecondary} text-sm`}>Developer</span>
                <span className={`font-medium ${theme.text}`}>SW-YONTO</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className={`${theme.textSecondary} text-sm`}>Author</span>
                <span className={`font-medium ${theme.text}`}>Suraj Maurya</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className={`${theme.textSecondary} text-sm`}>Platform</span>
                <span className={`font-medium ${theme.text}`}>Desktop (Electron)</span>
              </div>

              {/* Electron Update Section */}
              <div className={`border-t ${theme.border} pt-4 mt-4 space-y-3`}>
                <div className="flex items-center justify-between">
                  <span className={`${theme.textSecondary} text-xs font-semibold uppercase tracking-wider`}>Updates</span>
                  {!isElectron && (
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${theme.primary} text-white`}>
                      Web (Auto-updated)
                    </span>
                  )}
                  {isElectron && !isOnline && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-red-500">
                      <WifiOff className="w-3.5 h-3.5" />
                      Offline
                    </span>
                  )}
                </div>

                {isElectron && (
                  <div className="space-y-3">
                    {/* Render update progress bar */}
                    {updateStatus === 'downloading' && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className={theme.textSecondary}>Downloading update...</span>
                          <span className={theme.text}>{updateProgress}%</span>
                        </div>
                        <div className={`w-full h-1.5 rounded-full ${theme.mode === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                          <div 
                            className="h-full rounded-full bg-linear-to-r from-blue-500 to-indigo-500 transition-all duration-300"
                            style={{ width: `${updateProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Status notifications */}
                    {updateStatus === 'checking' && (
                      <p className={`text-xs ${theme.textSecondary} text-center flex items-center justify-center gap-1.5`}>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Checking update server...
                      </p>
                    )}
                    {updateStatus === 'not-available' && (
                      <p className="text-xs text-green-600 dark:text-green-400 text-center font-medium">
                        ✓ Swift Typing is up to date!
                      </p>
                    )}
                    {updateStatus === 'available' && (
                      <div className={`p-3 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900/40 text-center space-y-2`}>
                        <p className="text-xs font-bold text-amber-700 dark:text-amber-400">
                          Update Available: v{updateVersion?.version}
                        </p>
                        <button
                          onClick={handleDownloadUpdate}
                          disabled={!isOnline}
                          className="w-full py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-white rounded-lg shadow-sm transition-all"
                        >
                          Download Update
                        </button>
                      </div>
                    )}
                    {updateStatus === 'downloaded' && (
                      <div className={`p-3 rounded-lg border border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-900/40 text-center space-y-2`}>
                        <p className="text-xs font-bold text-green-700 dark:text-green-400">
                          Update Ready to Install!
                        </p>
                        <button
                          onClick={handleQuitAndInstall}
                          className="w-full py-1.5 text-xs font-bold bg-green-600 hover:bg-green-500 text-white rounded-lg shadow-sm transition-all flex items-center justify-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: '3s' }} />
                          Restart & Install Now
                        </button>
                      </div>
                    )}
                    {updateStatus === 'error' && (
                      <div className={`p-3 rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900/40 text-center space-y-1`}>
                        <p className="text-xs font-bold text-red-700 dark:text-red-400">
                          Update Error
                        </p>
                        <p className={`text-[10px] ${theme.textSecondary} truncate`}>
                          {updateError}
                        </p>
                        <button
                          onClick={handleCheckForUpdates}
                          disabled={!isOnline}
                          className="w-full mt-1.5 py-1 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-lg transition-all"
                        >
                          Retry Check
                        </button>
                      </div>
                    )}

                    {/* Standard check button when idle or not checking */}
                    {(updateStatus === 'idle' || updateStatus === 'not-available') && (
                      <button
                        onClick={handleCheckForUpdates}
                        disabled={!isOnline}
                        className={`w-full py-2.5 rounded-xl text-xs font-semibold border ${theme.border} ${theme.text} ${theme.inputBg} hover:${theme.secondary} transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Check for Updates
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className={`border-t ${theme.border} pt-4 mt-4`}>
                <p className={`${theme.textSecondary} text-xs text-center`}>
                  A comprehensive offline typing tutor desktop application
                </p>
              </div>
            </div>
          </div>

          {/* Data Backup Card */}
          <div className={`${theme.cardBg} rounded-2xl p-6 border ${isChristmas ? 'border-amber-400/25' : theme.border} shadow-lg`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-3 ${isChristmas ? 'bg-[#15803d] border border-amber-400/40' : (theme.mode === 'dark' ? 'bg-cyan-900/40' : 'bg-cyan-100')} rounded-xl`}>
                <Download className={`w-6 h-6 ${isChristmas ? 'text-amber-300' : (theme.mode === 'dark' ? 'text-cyan-400' : 'text-cyan-500')}`} />
              </div>
              <div>
                <h3 className={`font-semibold ${theme.text}`}>Data Backup</h3>
                <p className={`text-sm ${theme.textSecondary}`}>Export or import your progress</p>
              </div>
            </div>
            
            {/* Import Status Message */}
            {importStatus && (
              <div className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${
                importStatus.success 
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                  : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
              }`}>
                {importStatus.success ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                <span className="text-sm font-medium">{importStatus.message}</span>
              </div>
            )}
            
            <div className="space-y-3">
              <button
                onClick={handleExport}
                className={`w-full flex items-center justify-center gap-2 ${theme.primary} text-white px-4 py-3 rounded-xl ${theme.primaryHover} transition-all duration-200 hover:scale-[1.02]`}
              >
                <Upload className="w-5 h-5" />
                <span className="font-medium">Export Progress</span>
              </button>
              
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImport}
                accept=".json"
                className="hidden"
              />
              
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`w-full flex items-center justify-center gap-2 ${theme.secondary} ${theme.text} px-4 py-3 rounded-xl ${theme.secondaryHover} transition-all duration-200 hover:scale-[1.02] border ${theme.border}`}
              >
                <Download className="w-5 h-5" />
                <span className="font-medium">Import Backup</span>
              </button>
            </div>
            
            <p className={`${theme.textSecondary} text-xs mt-4 text-center`}>
              Backups include progress, achievements, and streak data
            </p>
          </div>

        </div>
      </div>

      {/* Certificate Preview removed — available only via Achievements Panel */}
      
      {/* Analytics Calendar Modal */}
      {showAnalytics && (
        <AnalyticsCalendar 
          testResults={userProgress?.testResults || []}
          onClose={() => setShowAnalytics(false)} 
        />
      )}
      
      {/* Achievements Panel Modal */}
      <AchievementsPanel
        userId={currentUser?.id}
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
      />
      
      {/* Floating Bottom Auto-Save Pill */}
      {autoSaved && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none transition-all duration-300">
          <div className="flex items-center gap-2.5 px-6 py-3 rounded-full bg-slate-900/95 text-emerald-400 border border-emerald-500/50 shadow-[0_12px_32px_rgba(0,0,0,0.7)] backdrop-blur-md text-sm font-bold tracking-wide animate-bounce-subtle">
            <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
            <span>Settings saved automatically</span>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Settings;
