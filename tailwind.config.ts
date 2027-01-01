import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#07080C',
          900: '#0B0D13',
          850: '#10131B',
          800: '#151923',
          750: '#1B202C',
          700: '#242A39',
          600: '#343C50',
        },
        brass: {
          300: '#F3D59B',
          400: '#E8B85C',
          500: '#D59B36',
          600: '#A97624',
        },
        signal: {
          300: '#8CF2DA',
          400: '#4FE0C0',
          500: '#22B99B',
        },
        coral: '#F0786A',
        muted: '#98A2B3',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Noto Sans Sinhala', 'Noto Sans Tamil', 'sans-serif'],
        serif: ['Georgia', 'Noto Serif Sinhala', 'Noto Serif Tamil', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'JetBrains Mono', 'Menlo', 'monospace'],
      },
      boxShadow: {
        panel: '0 12px 40px -16px rgba(0,0,0,0.65)',
        glow: '0 0 40px -12px rgba(232,184,92,0.35)',
      },
      backgroundImage: {
        'studio-radial': 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(232,184,92,0.12), transparent 70%)',
      },
    },
  },
  plugins: [],
};

export default config;
