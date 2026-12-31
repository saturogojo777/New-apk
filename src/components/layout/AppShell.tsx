import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { hapticLight } from '../../lib/haptics';
import { useBackButton } from '../../hooks/useBackButton';
import { useStatusBar } from '../../hooks/useStatusBar';

const tabs = [
  { to: '/', label: 'Library', end: true, icon: LibraryIcon },
  { to: '/bins', label: 'Bins', end: false, icon: BinsIcon },
  { to: '/settings', label: 'Settings', end: false, icon: SettingsIcon },
];

function LibraryIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      {/* Cyan play-triangle active — matches Option A top logo */}
      <path d="M8 5.5 L18.5 12 L8 18.5 Z" fill={active ? '#00E0FF' : 'currentColor'} stroke={active ? '#00E0FF' : 'currentColor'} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
function BinsIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 7 L10 4 L12 6 L20 6 L20 18 C20 19.1 19.1 20 18 20 L6 20 C4.9 20 4 19.1 4 18 Z" stroke={active ? '#00E0FF' : 'currentColor'} strokeWidth="1.5" fill={active ? '#00E0FF' : 'none'} opacity={active ? 0.18 : 1} />
    </svg>
  );
}
function SettingsIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      {/* Gear SVG — never sun */}
      <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" stroke={active ? '#00E0FF' : 'currentColor'} strokeWidth="1.5" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41M14.7 12a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0Z" stroke={active ? '#00E0FF' : 'currentColor'} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function AppShell() {
  const loc = useLocation();
  const [isDark, setIsDark] = useState(() => typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') || !document.documentElement.classList.contains('light') : true);

  useEffect(() => {
    const check = () => setIsDark(document.documentElement.classList.contains('dark') || (!document.documentElement.classList.contains('light') && window.matchMedia('(prefers-color-scheme: dark)').matches));
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    mql.addEventListener?.('change', check);
    return () => {
      obs.disconnect();
      mql.removeEventListener?.('change', check);
    };
  }, []);

  useBackButton();
  useStatusBar(isDark);

  // Hide SplashScreen via rAF after first paint — kills 2s black gap
  useEffect(() => {
    let cancelled = false;
    const hide = async () => {
      try {
        const { Capacitor } = await import('@capacitor/core');
        if (!Capacitor.isNativePlatform()) return;
        const { SplashScreen } = await import('@capacitor/splash-screen');
        requestAnimationFrame(() => {
          if (cancelled) return;
          SplashScreen.hide().catch(() => {});
        });
      } catch {}
    };
    hide();
    return () => { cancelled = true; };
  }, []);

  const hideTabs =
    loc.pathname.startsWith('/clip/') ||
    (loc.pathname.startsWith('/bins/') && loc.pathname.split('/').filter(Boolean).length > 1) ||
    loc.pathname === '/progress' ||
    loc.pathname === '/result' ||
    loc.pathname.startsWith('/tool');

  const transitionKey = loc.pathname + loc.search;

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      {/* Top scrim — 100% opaque #0A0E14 per DESIGN.md */}
      <div className="safe-scrim" aria-hidden style={{ background: '#0A0E14', borderBottom: '1px solid #243041' }} />

      <main className="flex-1 flex flex-col min-w-0">
        <div key={transitionKey} className="page-transition flex-1 flex flex-col">
          <Outlet />
        </div>
      </main>

      {!hideTabs && (
        <nav className="tab-bar sticky bottom-0 z-30 flex justify-around items-center" aria-label="Bottom navigation" style={{ background: '#151D28', borderTop: '1px solid #243041', height: 'calc(64px + env(safe-area-inset-bottom))', paddingBottom: 'env(safe-area-inset-bottom)' }}>
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              onClick={() => {
                void hapticLight();
                if (loc.pathname === t.to) window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={({ isActive }) =>
                `touch-target flex flex-col items-center justify-center px-6 py-2 gap-1 pressable min-h-[44px] min-w-[44px] ${isActive ? 'text-accent-cyan' : 'text-text-secondary'}`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center justify-center h-6">
                    <t.icon active={isActive} />
                  </span>
                  <span className={`text-[11px] tracking-wide ${isActive ? 'text-accent-cyan font-semibold' : 'text-text-secondary'}`}>{t.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}
