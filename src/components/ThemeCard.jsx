import React, { useEffect, useState } from 'react';
import './ThemeCard.css';
import { useTheme } from '../theme/ThemeContext';

/**
 * ThemeCard
 * Props:
 *  - title: string (required)
 *  - subtitle: string (optional)
 *  - children: ReactNode (optional)
 *  - initialDark: boolean | null (optional) - if null, reads saved preference / system
 *  - onToggle: function(nextDark:boolean) (optional)
 */
function ThemeCard({
  title = 'Theme Card',
  subtitle,
  children,
  initialDark = null,
  onToggle,
  collapsible = false,
  syncWithGlobal = false,
  showFavorite = true,
}) {
  // Determine initial state: explicit prop > localStorage > prefers-color-scheme > light
  const getInitial = () => {
    try {
      if (initialDark !== null) return !!initialDark;
      const saved = localStorage.getItem('themecard-dark');
      if (saved !== null) return saved === 'true';
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return true;
    } catch (e) {
      // ignore (e.g., SSR, private mode)
    }
    return false;
  };

  const [dark, setDark] = useState(() => getInitial());
  const [collapsed, setCollapsed] = useState(false);
  const favKey = `themecard-fav-${title.replace(/\s+/g, '-').toLowerCase()}`;
  const [fav, setFav] = useState(() => {
    try {
      const v = localStorage.getItem(favKey);
      return v === 'true';
    } catch (e) {
      return false;
    }
  });

  // theme context
  let themeCtx = null;
  try {
    themeCtx = useTheme();
  } catch (e) {
    themeCtx = null;
  }

  // if syncWithGlobal and context available, sync initial value
  useEffect(() => {
    if (syncWithGlobal && themeCtx) {
      setDark(themeCtx.globalDark);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // react when global changes
  useEffect(() => {
    if (syncWithGlobal && themeCtx) {
      setDark(themeCtx.globalDark);
    }
  }, [syncWithGlobal, themeCtx?.globalDark]);

  useEffect(() => {
    try {
      localStorage.setItem('themecard-dark', dark);
    } catch (e) {}
  }, [dark]);

  // Optional: add a class to document for global theme hooks
  // Removed direct document class mutation here; global theme is handled by ThemeProvider

  const toggle = () => {
    setDark((d) => {
      const next = !d;
      if (typeof onToggle === 'function') onToggle(next);
      // if syncing with global, propagate
      try {
        if (syncWithGlobal && themeCtx) themeCtx.setGlobalDark(next);
      } catch (e) {}
      return next;
    });
  };

  const toggleCollapse = () => setCollapsed((c) => !c);
  const toggleFav = () => setFav((f) => !f);

  // persist favorite state
  useEffect(() => {
    try {
      localStorage.setItem(favKey, fav);
    } catch (e) {}
  }, [fav]);

  return (
    <div className={`theme-card ${dark ? 'dark' : 'light'} ${collapsed ? 'collapsed' : ''}`} role="region" aria-label={title}>
      <header className="theme-card__header">
        <div className="theme-card__heading">
          <h3 className="theme-card__title">{title}</h3>
          {subtitle && <p className="theme-card__subtitle">{subtitle}</p>}
        </div>

        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          {showFavorite && (
            <button title={fav? 'Unfavorite':'Favorite'} onClick={toggleFav} className={`theme-card__fav ${fav? 'is-fav':''}`} aria-pressed={fav}>
              {fav? '★' : '☆'}
            </button>
          )}

          {collapsible && (
            <button title={collapsed? 'Expand':'Collapse'} onClick={toggleCollapse} className="theme-card__collapse">
              {collapsed? '▾' : '▴'}
            </button>
          )}

          <button
            type="button"
            className="theme-card__toggle"
            onClick={toggle}
            aria-pressed={dark}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <span className="theme-card__toggle-inner">
              <span className="theme-card__icon" aria-hidden>
                {dark ? '🌙' : '☀️'}
              </span>
            </span>
          </button>
        </div>
      </header>

      <div className="theme-card__body" aria-hidden={collapsed}>{children}</div>

      <footer className="theme-card__footer">
        <small className="theme-card__status">{dark ? 'Dark' : 'Light'} • {fav? 'Favorited':''}</small>
      </footer>
    </div>
  );
}

export default ThemeCard;
