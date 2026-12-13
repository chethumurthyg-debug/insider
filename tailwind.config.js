/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        navy: {
          50: '#F0F4FA',
          100: '#DCE5F1',
          200: '#B9CCE3',
          300: '#8FAFD0',
          400: '#5F88B4',
          500: '#3D6A9A',
          600: '#2C517E',
          700: '#1F3D66',
          800: '#15294A',
          900: '#0E1C36',
          950: '#070D19',
        },
        brand: {
          50: '#EBF2FF',
          100: '#DCE8FD',
          200: '#BAD4FB',
          300: '#8BB6F8',
          400: '#5E93F3',
          500: '#2F6FED',
          600: '#1E56C9',
          700: '#1743A1',
          800: '#123578',
          900: '#0D2755',
        },
        bull: {
          400: '#4ADE80',
          500: '#22C55E',
          600: '#16A34A',
          700: '#15803D',
        },
        bear: {
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
        },
        amber: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
      },
      boxShadow: {
        card: '0 4px 24px -8px rgba(0, 0, 0, 0.5)',
      },
    },
  },
  plugins: [],
};
