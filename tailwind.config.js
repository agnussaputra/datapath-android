/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        surface: '#F8FAFC',
        muted: '#F1F5F9',
        ink: '#0F172A',
        brand: '#4F46E5',
        gold: '#F59E0B',
      },
    },
  },
  plugins: [],
};
