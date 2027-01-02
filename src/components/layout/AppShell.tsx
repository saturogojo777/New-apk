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
      {/* Unmistakable Gear/Cog — 22px, strokeWidth 1.6 */}
      <circle cx="12" cy="12" r="3.25" stroke={active ? '#00E0FF' : 'currentColor'} strokeWidth="1.6" fill="none" />
      <path d="M12 2.6 v2.3 M12 19.1 v2.3 M4.9 4.9 l1.6 1.6 M17.5 17.5 l1.6 1.6 M2.6 12 h2.3 M19.1 12 h2.3 M4.9 19.1 l1.6-1.6 M17.5 6.5 l1.6-1.6 M7.9 7.9 a7.2 7.2 0 0 0-1.1 3.1 H4.2 a2 2 0 0 0-1.9 1.3 a2 2 0 0 0 0 1.4 a2 2 0 0 0 1.9 1.3 h2.6 a7.2 7.2 0 0 0 1.1 3.1 a2 2 0 0 0 0.6 1.9 a2 2 0 0 0 1.2 0.7 a2 2 0 0 0 1.3-0.5 l1.8-1.8 a7.2 7.2 0 0 0 3.1 1.1 V19.8 a2 2 0 0 0 1.3 1.9 a2 2 0 0 0 1.4 0 a2 2 0 0 0 1.3-1.9 v-2.6 a7.2 7.2 0 0 0 3.1-1.1 l1.8 1.8 a2 2 0 0 0 1.9 0.6 a2 2 0 0 0 0.7-1.2 a2 2 0 0 0-0.5-1.3 l-1.8-1.8 a7.2 7.2 0 0 0 1.1-3.1 H19.8 a2 2 0 0 0 1.9-1.3 a2 2 0 0 0 0-1.4 a2 2 0 0 0-1.9-1.3 h-2.6 a7.2 7.2 0 0 0-1.1-3.1 a2 2 0 0 0-0.6-1.9 a2 2 0 0 0-1.2-0.7 a2 2 0 0 0-1.3 0.5 L13.9 9 a7.2 7.2 0 0 0-3.1-1.1 V4.2 a2 2 0 0 0-1.3-1.9 a2 2 0 0 0-1.4 0 a2 2 0 0 0-1.3 1.9 v2.6 Z" stroke={active ? '#00E0FF' : 'currentColor'} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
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
