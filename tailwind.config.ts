import type { Config } from 'tailwindcss';

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: v('canvas'),
        'canvas-2': v('canvas-2'),
        surface: v('surface'),
        'surface-2': v('surface-2'),
        ink: v('ink'),
        body: v('body'),
        muted: v('muted'),
        line: v('line'),
        // Brand (RestaurantBazar brand kit)
        primary: {
          50: '#FFF9E6', 100: '#FFF0BF', 200: '#FFE38A', 300: '#FFD654', 400: '#FFCD3B',
          500: '#FFC628', 600: '#E6A800', 700: '#B88400', 800: '#8A6300', 900: '#5C4200',
        },
        chili: { 50: '#FDECEA', 100: '#FAD0CB', 400: '#EA5A4A', 500: '#E0301E', 600: '#C02415', 700: '#9A1D11' },
        cocoa: { 50: '#F7EDE9', 100: '#E9D2C9', 400: '#8A3A22', 500: '#6B240F', 600: '#4E1608', 700: '#3A1006', 800: '#2A0B04' },
        tangerine: { 400: '#FFB04A', 500: '#FF9F1C', 600: '#E6860A' },
        leaf: { 50: '#EAF6EC', 500: '#3FA34D', 600: '#33883F' },
      },
      fontFamily: {
        sans: ['Poppins', '"Hind Siliguri"', 'system-ui', 'sans-serif'],
        bn: ['"Hind Siliguri"', 'Poppins', 'sans-serif'],
      },
      maxWidth: { shell: '1600px' },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'none' } },
      },
      animation: { 'fade-up': 'fade-up .6s cubic-bezier(.22,1,.36,1) both' },
    },
  },
  plugins: [],
} satisfies Config;
