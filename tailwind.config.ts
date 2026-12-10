import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { cairo: ['Cairo', 'Tahoma', 'Arial', 'sans-serif'] },
      colors: {
        brand: {
          50: '#eef2ff', 100: '#e0e7ff', 200: '#c7d2fe', 300: '#a5b4fc',
          400: '#818cf8', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca',
          800: '#3730a3', 900: '#312e81', 950: '#1e1b4b'
        },
        ok: { 500: '#16a34a', 600: '#15803d', 100: '#dcfce7' },
        warn: { 500: '#ea580c', 600: '#c2410c', 100: '#ffedd5' },
        bad: { 500: '#dc2626', 600: '#b91c1c', 100: '#fee2e2' }
      }
    }
  },
  plugins: []
};
export default config;
