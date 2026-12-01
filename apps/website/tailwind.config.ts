import type { Config } from 'tailwindcss';

/**
 * SUKNA brand tokens — docs/UI_UX_GUIDELINES.md §2.
 * English LTR is primary; Arabic RTL (Cairo) is reserved via the
 * `font-arabic` utility and logical CSS properties throughout.
 */
const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Theme tokens live in globals.css (:root and .dark) as RGB triples so opacity modifiers still work.
        brand: {
          'primary': 'rgb(var(--c-primary) / <alpha-value>)',
          'primary-hover': 'rgb(var(--c-primary-hover) / <alpha-value>)',
          'primary-soft': 'rgb(var(--c-primary-soft) / <alpha-value>)',
          'teal': 'rgb(var(--c-teal) / <alpha-value>)',
          'teal-soft': 'rgb(var(--c-teal-soft) / <alpha-value>)',
          'accent': 'rgb(var(--c-accent) / <alpha-value>)',
          'accent-hover': 'rgb(var(--c-accent-hover) / <alpha-value>)',
          'accent-soft': 'rgb(var(--c-accent-soft) / <alpha-value>)',
          'canvas': 'rgb(var(--c-canvas) / <alpha-value>)',
          'surface': 'rgb(var(--c-surface) / <alpha-value>)',
          'charcoal': 'rgb(var(--c-charcoal) / <alpha-value>)',
          'ink': 'rgb(var(--c-ink) / <alpha-value>)',
          'muted': 'rgb(var(--c-muted) / <alpha-value>)',
          'light': 'rgb(var(--c-light) / <alpha-value>)',
          'border': 'rgb(var(--c-border) / <alpha-value>)',
        },
        success: '#226E43',
        'success-soft': '#EBF5EE',
        warning: '#C77700',
        'warning-soft': '#FEF8EC',
        danger: '#B92525',
        'danger-soft': '#FDF0F0',
        info: '#205A87',
        'info-soft': '#EDF5FB',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        // Reserved for future Arabic RTL localization.
        arabic: ['var(--font-cairo)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
      },
      animation: { floaty: 'floaty 6s ease-in-out infinite' },
      maxWidth: {
        container: '1600px',
      },
    },
  },
  plugins: [],
};

export default config;
