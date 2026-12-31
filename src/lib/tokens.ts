/**
 * Clip Brain — Design Tokens (B — Creator Neon)
 * Dark-first, semantic tokens. Light mode via CSS variables.
 * Use via Tailwind (var(--token)) or direct import.
 */

export const tokens = {
  // Brand
  brand: {
    name: 'Clip Brain',
    appId: 'com.broll.clipbrain',
  },

  // Colors — dark (default) + light — EXACT from DESIGN.md
  color: {
    dark: {
      canvas: '#0A0E14',
      surface: '#151D28',
      surfaceRaised: '#1C2635',
      border: '#243041',
      borderStrong: '#243041',
      textPrimary: '#F1F5F9',
      textSecondary: '#9AA4B2',
      textTertiary: '#64748B',
      accentCyan: '#00E0FF',
      accentCyanPressed: '#00B8D4',
      accentCyanText: '#0A0E14',
      accentMagenta: '#FF3B9A',
      accentMagentaPressed: '#D63282',
      success: '#1DBA8A',
      warning: '#F59E0B',
      danger: '#EF4444',
      overlay: 'rgba(0,0,0,0.64)',
      shimmerFrom: '#151D28',
      shimmerTo: '#1C2635',
    },
    light: {
      canvas: '#F7F8FA',
      surface: '#FFFFFF',
      surfaceRaised: '#FFFFFF',
      border: '#E2E8F0',
      borderStrong: '#CBD5E1',
      textPrimary: '#0F172A',
      textSecondary: '#475569',
      textTertiary: '#94A3B8',
      accentCyan: '#0095B6',
      accentCyanPressed: '#007A94',
      accentCyanText: '#FFFFFF',
      accentMagenta: '#DB2777',
      accentMagentaPressed: '#B91C62',
      success: '#059669',
      warning: '#D97706',
      danger: '#DC2626',
      overlay: 'rgba(15,23,42,0.32)',
      shimmerFrom: '#F1F5F9',
      shimmerTo: '#E2E8F0',
    },
  },

  // Typography
  typography: {
    fontSans: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
    fontMono: 'JetBrains Mono, ui-monospace, SFMono-Regular, monospace',
    scale: {
      xs: '11px',
      sm: '12px',
      base: '14px',
      lg: '16px',
      xl: '20px',
      '2xl': '24px',
      '3xl': '30px',
    },
    weight: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.6,
    },
  },

  // Spacing — 4pt grid
  space: {
    0: '0',
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
  },

  // Radius
  radius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    '2xl': '24px',
    full: '9999px',
  },

  // Motion
  motion: {
    durationFast: '150ms',
    durationNormal: '200ms',
    durationSlow: '260ms',
    easeDefault: 'cubic-bezier(0.22,1,0.36,1)',
    easeOut: 'ease-out',
  },

  // Sizes
  touch: {
    min: '44px',
    fab: '56px',
  },

  // Z
  z: {
    scrim: 40,
    nav: 30,
    sheet: 50,
    modal: 60,
  },
} as const;

// Helper to get CSS var name
export const cssVar = (name: string) => `var(--${name})`;

// For Tailwind config — map to CSS vars
export const tailwindColors = {
  canvas: 'var(--canvas)',
  surface: 'var(--surface)',
  'surface-raised': 'var(--surface-raised)',
  border: 'var(--border)',
  'border-strong': 'var(--border-strong)',
  'text-primary': 'var(--text-primary)',
  'text-secondary': 'var(--text-secondary)',
  'text-tertiary': 'var(--text-tertiary)',
  'accent-cyan': 'var(--accent-cyan)',
  'accent-cyan-pressed': 'var(--accent-cyan-pressed)',
  'accent-magenta': 'var(--accent-magenta)',
  'accent-magenta-pressed': 'var(--accent-magenta-pressed)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger: 'var(--danger)',
  overlay: 'var(--overlay)',
  muted: 'var(--text-secondary)', // alias for legacy
  'muted-strong': 'var(--text-primary)',
  accent: 'var(--accent-cyan)', // legacy alias
} as const;
