import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#08090C',
        panel: '#101218',
        elevated: '#171A22',
        line: '#262A36',
        amber: '#E8A84B',
        gold: '#F4C97A',
        coral: '#E07A5F',
        mint: '#5CC8A0',
        muted: '#8E95A8',
      },
      fontFamily: {
        display: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: { glow: '0 0 40px -12px rgba(232,168,75,0.35)' },
    },
  },
  plugins: [],
};
export default config;
