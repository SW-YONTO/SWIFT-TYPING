/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useState } from 'react';
import { themes } from '../utils/storage';

const ThemeContext = createContext();

const resolveThemeKey = (key) => (
  key && Object.prototype.hasOwnProperty.call(themes, key) && themes[key]?.css ? key : 'blue'
);

const safeGetItem = (key) => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
};

const safeSetItem = (key, value) => {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch {}
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    const savedThemeKey = resolveThemeKey(safeGetItem('typing_app_theme') || 'blue');
    const fallbackTheme = themes[savedThemeKey];
    return {
      themeKey: savedThemeKey,
      theme: fallbackTheme,
      isDarkMode: fallbackTheme?.mode === 'dark',
      fontSize: 'medium',
      fontFamily: 'inter',
      changeTheme: () => {},
      toggleDarkMode: () => {},
      changeFontSize: () => {},
      changeFontFamily: () => {}
    };
  }
  return context;
};

export const ThemeProvider = ({ children, theme = 'blue', settings = {} }) => {
  // Initialize from localStorage or props
  const [currentThemeKey, setCurrentThemeKey] = useState(() => {
    const savedTheme = safeGetItem('typing_app_theme');
    return resolveThemeKey(savedTheme || theme);
  });
  const [fontSize, setFontSize] = useState(() => {
    const savedFontSize = safeGetItem('typing_app_fontSize');
    return savedFontSize || settings?.fontSize || 'medium';
  });
  const [fontFamily, setFontFamily] = useState(() => {
    const savedFontFamily = safeGetItem('typing_app_fontFamily');
    return savedFontFamily || settings?.fontFamily || 'inter';
  });

  // Determine if current theme is dark
  const safeThemeKey = resolveThemeKey(currentThemeKey);
  const isDarkMode = themes[safeThemeKey]?.mode === 'dark';
  const currentTheme = themes[safeThemeKey];

  const changeTheme = (newTheme) => {
    const resolved = resolveThemeKey(newTheme);
    setCurrentThemeKey(resolved);
    safeSetItem('typing_app_theme', resolved);
  };

  const toggleDarkMode = () => {
    let newTheme;
    if (isDarkMode) {
      // Switch to light equivalent
      const lightThemeMap = {
        'darkBlue': 'blue',
        'darkGreen': 'green',
        'darkPurple': 'orange',
        'iyami': 'blue'
      };
      newTheme = lightThemeMap[safeThemeKey] || 'blue';
    } else {
      // Switch to dark equivalent
      const darkThemeMap = {
        'blue': 'darkBlue',
        'green': 'darkGreen',
        'orange': 'darkPurple'
      };
      newTheme = darkThemeMap[safeThemeKey] || 'darkBlue';
    }
    setCurrentThemeKey(newTheme);
    safeSetItem('typing_app_theme', newTheme);
  };

  const changeFontSize = (size) => {
    setFontSize(size);
    safeSetItem('typing_app_fontSize', size);
  };

  const changeFontFamily = (family) => {
    setFontFamily(family);
    safeSetItem('typing_app_fontFamily', family);
  };

  useEffect(() => {
    // Apply CSS custom properties to the document root
    const root = document.documentElement;
    const cssVars = currentTheme?.css || {};
    Object.entries(cssVars).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });

    // Apply body classes for theme (but NOT font settings)
    // Use !important inline styles for Electron compatibility
    const body = document.body;
    body.className = `${currentTheme.background} ${currentTheme.text} transition-colors duration-300`;
    
    if (isDarkMode) {
      root.classList.add('dark');
      body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
    }
    
    const bgColor = cssVars['--theme-background'];
    const textColor = cssVars['--theme-text'];
    if (bgColor) body.style.setProperty('background-color', bgColor, 'important');
    if (textColor) body.style.setProperty('color', textColor, 'important');
    
    // Add a data attribute for easy theme detection
    body.setAttribute('data-theme', safeThemeKey);
    body.setAttribute('data-theme-mode', currentTheme.mode);
    
    return () => {
      // Cleanup
      Object.keys(cssVars).forEach(property => {
        root.style.removeProperty(property);
      });
    };
  }, [currentTheme, safeThemeKey, isDarkMode]);

  return (
    <ThemeContext.Provider value={{ 
      theme: { 
        ...currentTheme, 
        fontSize,
        fontFamily 
      }, 
      themeKey: safeThemeKey,
      isDarkMode,
      fontSize,
      fontFamily,
      changeTheme,
      toggleDarkMode,
      changeFontSize,
      changeFontFamily
    }}>
      {children}
    </ThemeContext.Provider>
  );
};
