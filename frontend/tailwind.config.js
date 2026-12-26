/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'Poppins', 'sans-serif'],
        outfit: ['Outfit', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
        jakarta: ["'Plus Jakarta Sans'", 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        // UmucoCore palette (used by the landing page in src/landing).
        brand: {
          DEFAULT: '#8D493A', // primary (terracotta)
          dark: '#74392D', // footer / deep surfaces
          deep: '#3E2723', // hover on primary buttons
          ink: '#2C1A14', // headings
          muted: '#6F5B55', // body copy
          blush: '#FCDFD3', // soft accent
          sand: '#EADBC8', // borders
          cream: '#FDFBF7', // page background
          paper: '#FAF8F5', // alternate section background
          cocoa: '#4A332B', // footer — soft dark chocolate
          'cocoa-deep': '#3A2822',
          gold: '#D9B88F', // accent on dark surfaces
        },
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        rise: { from: { opacity: '0', transform: 'translateY(18px)' }, to: { opacity: '1', transform: 'none' } },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-10px) rotate(1deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.25', transform: 'scale(1)' },
          '50%': { opacity: '0.45', transform: 'scale(1.08)' },
        },
        flowLine: { from: { strokeDashoffset: '40' }, to: { strokeDashoffset: '0' } },
        captionIn: {
          from: { opacity: '0', transform: 'translateY(24px)', filter: 'blur(6px)' },
          to: { opacity: '1', transform: 'none', filter: 'blur(0)' },
        },
        kenBurns: { from: { transform: 'scale(1.05)' }, to: { transform: 'scale(1.15)' } },
      },
      animation: {
        fadeIn: 'fadeIn 0.2s ease-out',
        rise: 'rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 8s ease-in-out infinite',
        'flow-line': 'flowLine 1.8s linear infinite',
        'caption-in': 'captionIn 1s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        'ken-burns': 'kenBurns 20s ease-out both',
      },
    },
  },
  plugins: [],
};
