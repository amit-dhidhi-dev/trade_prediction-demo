'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const themes = {
  blue: {
    '--accent-color': '37, 99, 235',
    '--accent-glow': 'rgba(37, 99, 235, 0.4)',
  },
  emerald: {
    '--accent-color': '16, 185, 129',
    '--accent-glow': 'rgba(16, 185, 129, 0.4)',
  },
  amber: {
    '--accent-color': '245, 158, 11',
    '--accent-glow': 'rgba(245, 158, 11, 0.4)',
  },
  crimson: {
    '--accent-color': '220, 38, 38',
    '--accent-glow': 'rgba(220, 38, 38, 0.4)',
  }
};

export function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState('blue');
  const [brightness, setBrightness] = useState(100);

  useEffect(() => {
    const root = document.documentElement;
    const themeData = themes[currentTheme];
    
    Object.keys(themeData).forEach(key => {
      root.style.setProperty(key, themeData[key]);
    });
    
    root.style.setProperty('--bg-brightness', `${brightness}%`);
  }, [currentTheme, brightness]);

  return (
    <ThemeContext.Provider value={{ currentTheme, setCurrentTheme, brightness, setBrightness }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
