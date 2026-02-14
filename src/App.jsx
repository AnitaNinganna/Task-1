import React, { useEffect, useState } from 'react';
import ThemeCard from './components/ThemeCard';
import { useTheme } from './theme/ThemeContext';

function Toolbar({ syncAll, setSyncAll, showOnlyFav, setShowOnlyFav, onResetFavorites }){
  const { globalDark, toggleGlobal } = useTheme();
  return (
    <div style={{display:'flex',gap:12,alignItems:'center',justifyContent:'space-between',marginBottom:18}}>
      <div style={{display:'flex',gap:8,alignItems:'center'}}>
        <button onClick={toggleGlobal} className="toolbar-btn">{globalDark? 'Switch to Light':'Switch to Dark'}</button>
        <label style={{display:'flex',gap:8,alignItems:'center',color:'#475569'}}>
          <input type="checkbox" checked={syncAll} onChange={(e)=>setSyncAll(e.target.checked)} />
          Sync all cards
        </label>

        <button onClick={() => setShowOnlyFav((s)=>!s)} className={`toolbar-btn`}>{showOnlyFav? 'Showing Favorites' : 'Show Favorites'}</button>
        <button onClick={onResetFavorites} className="toolbar-btn">Reset Favorites</button>
      </div>
      <div style={{color:'#64748b',fontSize:13}}>Global theme: <strong>{globalDark? 'Dark' : 'Light'}</strong> — Shortcuts: <kbd>T</kbd> toggle theme, <kbd>F</kbd> favorites</div>
    </div>
  )
}

function InnerApp(){
  const [syncAll, setSyncAll] = useState(true);
  const [showOnlyFav, setShowOnlyFav] = useState(false);


  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 't' || e.key === 'T') {
        // toggle global theme
        const evt = new CustomEvent('themecard:toggleGlobal');
        window.dispatchEvent(evt);
      }
      if (e.key === 'f' || e.key === 'F') {
        setShowOnlyFav(s => !s);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const resetFavorites = () => {
    try {
      Object.keys(localStorage).forEach(k => {
        if (k.startsWith('themecard-fav-')) localStorage.removeItem(k);
      });
      // force re-render by toggling syncAll briefly
      setSyncAll(s => s);
    } catch (e) {}
  };

  return (
    <div className="page">
      <div style={{width:'100%',maxWidth:980}}>
        <header className="page-header">
          <div className="brand">ThemeCard Demo</div>
          <p className="lead">A small demo showing an accessible, persistent light/dark toggle inside a reusable card component. Try global toggle and per-card controls.</p>
        </header>

        <Toolbar syncAll={syncAll} setSyncAll={setSyncAll} showOnlyFav={showOnlyFav} setShowOnlyFav={setShowOnlyFav} onResetFavorites={resetFavorites} />

        <main className="grid">
          <ThemeCard title="Profile" subtitle="Personal info" collapsible syncWithGlobal={syncAll}>
            <p style={{margin:0}}>Name: Anita<br/>Role: Developer</p>
          </ThemeCard>

          <ThemeCard title="Project" subtitle="Status overview" collapsible syncWithGlobal={syncAll}>
            <p style={{margin:0}}>Build: passing<br/>Notes: Demo-ready</p>
          </ThemeCard>

          <ThemeCard title="Settings" subtitle="Per-card theme" collapsible syncWithGlobal={syncAll}>
            <p style={{margin:0}}>Each card can sync with the global theme. Use the toolbar to toggle global theme or uncheck Sync all to control individually.</p>
          </ThemeCard>
        </main>
      </div>
    </div>
  )
}

export default function App(){
  return <InnerApp />;
}
