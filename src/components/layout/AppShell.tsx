import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { SafeAreaScrim } from './SafeAreaScrim';

const tabs = [
  { to: '/', label: 'Library', icon: '◧' },
  { to: '/bins', label: 'Bins', icon: '▭' },
  { to: '/settings', label: 'Settings', icon: '⚙' }
];

export function AppShell() {
  const loc = useLocation();
  const hideTabs =
    loc.pathname.startsWith('/tool') ||
    loc.pathname.startsWith('/progress') ||
    loc.pathname.startsWith('/result') ||
    loc.pathname.startsWith('/preview') ||
    loc.pathname.startsWith('/clip') ||
    (loc.pathname.startsWith('/bins/') && loc.pathname.split('/').length > 2);

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <SafeAreaScrim />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      {!hideTabs && (
        <nav className="safe-bottom sticky bottom-0 z-30 bg-surface border-t border-border flex justify-around py-2" aria-label="Bottom navigation">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              className={({ isActive }) =>
                `touch-target flex flex-col items-center justify-center px-4 py-1 rounded-xl text-xs pressable ${
                  isActive ? 'text-white bg-white/10' : 'text-muted'
                }`
              }
            >
              <span className="text-base" aria-hidden>
                {t.icon}
              </span>
              <span>{t.label}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}
