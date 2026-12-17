import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: '#DE2919',
        brandHover: '#C71F11',
        buy: '#008A38',
        buyHover: '#00752F',
        background: '#F7F9FC',
        surface: '#FFFFFF',
        textMain: '#111827',
        textMuted: '#6B7280',
        primary: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#DE2919',
          600: '#DE2919',
          700: '#C71F11',
          800: '#991B1B',
          900: '#7F1D1D',
          DEFAULT: '#DE2919',
        },
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        premium: '0 8px 30px rgba(0, 0, 0, 0.04)',
        cardHover: '0 20px 40px rgba(0, 0, 0, 0.08)',
        card: '0 8px 30px rgba(0, 0, 0, 0.04)',
        'card-hover': '0 20px 40px rgba(0, 0, 0, 0.08)',
        glow: '0 4px 20px -2px rgba(222, 41, 25, 0.35)',
        'bottom-nav': '0 -4px 20px 0 rgba(0, 0, 0, 0.08)',
      },
      fontFamily: {
        sans: ['var(--font-manrope)', 'sans-serif'],
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top, 0px)',
        'safe-bottom': 'env(safe-area-inset-bottom, 0px)',
        'safe-left': 'env(safe-area-inset-left, 0px)',
        'safe-right': 'env(safe-area-inset-right, 0px)',
      },
    },
  },
  plugins: [],
};
export default config;
