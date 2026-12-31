import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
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
      <rect x="3" y="3" width="18" height="18" rx="4" stroke={active ? 'var(--accent-cyan)' : 'currentColor'} strokeWidth="1.5" />
      <rect x="7" y="7" width="10" height="10" rx="1.5" fill={active ? 'var(--accent-cyan)' : 'currentColor'} opacity={active ? 1 : 0.5} />
      <rect x="5" y="15" width="14" height="2" rx="1" fill={active ? 'var(--accent-cyan)' : 'currentColor'} opacity="0.9" />
    </svg>
  );
}
function BinsIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 7 L10 4 L12 6 L20 6 L20 18 C20 19.1 19.1 20 18 20 L6 20 C4.9 20 4 19.1 4 18 Z" stroke={active ? 'var(--accent-cyan)' : 'currentColor'} strokeWidth="1.5" fill={active ? 'var(--accent-cyan)' : 'none'} opacity={active ? 0.22 : 1} />
      <rect x="8" y="11" width="8" height="1.5" rx="0.75" fill={active ? 'var(--accent-cyan)' : 'currentColor'} opacity={active ? 1 : 0.7} />
    </svg>
  );
}
function SettingsIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="3" stroke={active ? 'var(--accent-cyan)' : 'currentColor'} strokeWidth="1.5" />
      <path d="M12 5.5 V7.2 M12 16.8 V18.5 M5.5 12 H7.2 M16.8 12 H18.5 M7.3 7.3 L8.5 8.5 M15.5 15.5 L16.7 16.7 M16.7 7.3 L15.5 8.5 M8.5 15.5 L7.3 16.7" stroke={active ? 'var(--accent-cyan)' : 'currentColor'} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function AppShell() {
  const loc = useLocation();
  const navigate = useNavigate();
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

  const hideTabs =
    loc.pathname.startsWith('/clip/') ||
    (loc.pathname.startsWith('/bins/') && loc.pathname.split('/').filter(Boolean).length > 1) ||
    loc.pathname === '/progress' ||
    loc.pathname === '/result' ||
    loc.pathname.startsWith('/tool');

  // Smooth route transition key
  const transitionKey = loc.pathname + loc.search;

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      {/* Top scrim — opaque, respects safe-area, matches canvas token */}
      <div className="safe-scrim" aria-hidden style={{ background: 'var(--canvas)', borderBottom: '1px solid var(--border)' }} />

      <main className="flex-1 flex flex-col min-w-0">
        <div key={transitionKey} className="page-transition flex-1 flex flex-col">
          <Outlet />
        </div>
      </main>

      {!hideTabs && (
        <nav className="safe-bottom sticky bottom-0 z-30 bg-surface border-t border-border flex justify-around items-stretch py-1.5" aria-label="Bottom navigation">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              onClick={() => {
                // Light haptic on tab switch — MIT @capacitor/haptics, no-op on web
                void hapticLight();
                // Ensure deep-link routes have zero dead ends: if navigating to same tab, scroll to top
                if (loc.pathname === t.to) window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={({ isActive }) =>
                `touch-target relative flex flex-col items-center justify-center px-6 py-1.5 rounded-xl text-[11px] font-medium pressable leading-none min-h-[44px] min-w-[44px] ${isActive ? 'text-accent-cyan' : 'text-text-secondary'}`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center justify-center h-6">
                    <t.icon active={isActive} />
                  </span>
                  <span className={`mt-0.5 tracking-wide ${isActive ? 'text-accent-cyan font-semibold' : 'text-text-secondary'}`}>{t.label}</span>
                  {isActive && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-1 rounded-full bg-accent-cyan" aria-hidden />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      )}

      {/* Bottom scrim for gesture nav */}
      <div className="safe-bottom bg-surface border-t border-transparent" aria-hidden style={{ height: 'env(safe-area-inset-bottom)', minHeight: 0 }} />
    </div>
  );
}
