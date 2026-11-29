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
        canvas: '#1a0408',
        canvasSubtle: '#2a0a10',
        surface: '#2e0a12',
        surfaceRaised: '#3a0d17',
        surfaceHighlight: '#4a121e',
        borderSubtle: 'rgba(255, 255, 255, 0.12)',
        borderMedium: 'rgba(255, 255, 255, 0.22)',
        borderFocus: 'rgba(235, 190, 110, 0.6)',
        gift: {
          brightRed: '#cf2438',
          brightRedDark: '#b21c2e',
          deepBurgundy: '#66121f',
          deepBurgundyDark: '#540c17',
          ivory: '#fcf7ed',
          ivoryRibbon: '#e2ba78',
          roseBlush: '#f9e3e7',
          roseRibbon: '#e699a8',
          gold: '#e0ae53',
          goldDark: '#c99539',
          goldLight: '#fbe29b',
        },
        gold: {
          DEFAULT: '#e5b35c',
          muted: '#a87e38',
          glow: 'rgba(229, 179, 92, 0.2)',
        },
        crimson: {
          DEFAULT: '#cf2438',
          muted: '#851925',
          hover: '#e22d42',
        },
        primary: '#fffaf5',
        secondary: '#e2d3c9',
        muted: '#bfa7a4',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Newsreader', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SF Mono', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: {
        subtle: '8px',
        card: '14px',
        panel: '20px',
        pill: '9999px',
      },
      boxShadow: {
        gift: '0 4px 14px rgba(0, 0, 0, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
        giftHover: '0 8px 24px rgba(0, 0, 0, 0.5), inset 0 1px 2px rgba(255, 255, 255, 0.4)',
        giftGold: '0 8px 30px rgba(224, 174, 83, 0.35), inset 0 2px 2px rgba(255, 255, 255, 0.6)',
        today: '0 0 0 2px #fff, 0 6px 20px rgba(255, 255, 255, 0.35)',
        modal: '0 24px 48px -12px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.15)',
      },
      transitionTimingFunction: {
        gentle: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    },
  },
  plugins: [],
}
