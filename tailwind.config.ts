import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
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
        // legacy aliases
        muted: 'var(--text-secondary)',
        'muted-strong': 'var(--text-primary)',
        accent: 'var(--accent-cyan)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '16px',
        '2xl': '20px',
        '3xl': '24px',
      },
      minHeight: {
        touch: '44px',
      },
      minWidth: {
        touch: '44px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.12), 0 8px 24px rgba(0,0,0,0.24)',
        sheet: '0 -8px 32px rgba(0,0,0,0.32)',
      },
    },
  },
  plugins: [],
} satisfies Config;
