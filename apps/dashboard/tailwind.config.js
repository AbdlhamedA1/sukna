/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // SUKNA brand tokens — docs/UI_UX_GUIDELINES.md §2
        brand: {
          primary: 'var(--c-primary)',
          'primary-hover': 'var(--c-primary-hover)',
          'primary-soft': 'var(--c-primary-soft)',
          accent: 'var(--c-accent)',
          'accent-hover': 'var(--c-accent-hover)',
          'accent-soft': 'var(--c-accent-soft)',
          canvas: 'var(--c-canvas)',
          surface: 'var(--c-surface)',
          charcoal: 'var(--c-charcoal)',
          muted: 'var(--c-muted)',
          light: 'var(--c-light)',
          border: 'var(--c-border)',
        },
        success: '#226E43',
        'success-soft': 'var(--c-success-soft)',
        warning: '#C77700',
        'warning-soft': 'var(--c-warning-soft)',
        danger: '#B92525',
        'danger-soft': 'var(--c-danger-soft)',
        info: '#205A87',
        'info-soft': 'var(--c-info-soft)',
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        // Reserved for future Arabic RTL localization (Item: Cairo).
        arabic: ['Cairo', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        container: '1600px',
      },
    },
  },
  plugins: [],
};
