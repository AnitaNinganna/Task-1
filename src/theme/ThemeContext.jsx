import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const getInitial = () => {
    try {
      const saved = localStorage.getItem('themecard-global-dark');
      if (saved !== null) return saved === 'true';
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return true;
    } catch (e) {}
    return false;
  };

  const [globalDark, setGlobalDark] = useState(getInitial);

  useEffect(() => {
    try {
      localStorage.setItem('themecard-global-dark', globalDark);
    } catch (e) {}
  }, [globalDark]);

  // Add class to root for global theme styling
  useEffect(() => {
    try {
      const cls = 'themecard-global-dark';
      if (globalDark) document.documentElement.classList.add(cls);
      else document.documentElement.classList.remove(cls);
    } catch (e) {}
  }, [globalDark]);

  const toggleGlobal = () => setGlobalDark((d) => !d);

  // Listen for optional keyboard shortcut events dispatched by the app
  useEffect(() => {
    const onToggle = () => setGlobalDark(d => !d);
    window.addEventListener('themecard:toggleGlobal', onToggle);
    return () => window.removeEventListener('themecard:toggleGlobal', onToggle);
  }, []);

  return (
    <ThemeContext.Provider value={{ globalDark, setGlobalDark, toggleGlobal }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

export default ThemeContext;
