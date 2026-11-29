/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#0c1017',
        surface: '#121722',
        surfaceRaised: '#171f2e',
        surfaceHighlight: '#202a3d',
        borderSubtle: 'rgba(255, 255, 255, 0.08)',
        borderMedium: 'rgba(255, 255, 255, 0.16)',
        borderFocus: 'rgba(212, 163, 89, 0.45)',
        gold: {
          DEFAULT: '#d4a359',
          muted: '#96733c',
          glow: 'rgba(212, 163, 89, 0.15)',
        },
        crimson: {
          DEFAULT: '#a82b35',
          muted: '#7d2028',
          hover: '#bf313d',
        },
        pine: {
          DEFAULT: '#1c3d2e',
          muted: '#13281f',
        },
        primary: '#f3f0e8',
        secondary: '#a2a9b6',
        muted: '#6e7685',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Newsreader', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SF Mono', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: {
        subtle: '6px',
        card: '12px',
        panel: '18px',
        pill: '9999px',
      },
      boxShadow: {
        tactile: 'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 2px 8px rgba(0, 0, 0, 0.35)',
        today: '0 0 0 1px rgba(212, 163, 89, 0.4), 0 4px 16px rgba(212, 163, 89, 0.15)',
        modal: '0 24px 48px -12px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.1)',
      },
      transitionTimingFunction: {
        gentle: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    },
  },
  plugins: [],
}
