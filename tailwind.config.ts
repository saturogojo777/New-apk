import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#14161A',
        surface: '#1C2230',
        muted: '#9AA4B2',
        'muted-strong': '#C0C9D6',
        border: '#2A3441',
        accent: '#FFFFFF'
      },
      borderRadius: {
        xl: '16px',
        '2xl': '20px'
      },
      minHeight: {
        touch: '44px'
      },
      minWidth: {
        touch: '44px'
      }
    }
  },
  plugins: []
} satisfies Config;
