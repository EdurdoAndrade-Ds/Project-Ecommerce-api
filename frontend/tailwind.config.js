/** Tokens do Design System — fonte única de verdade (ver /design-system). */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8FAFC',
        surface: '#FFFFFF',
        line: { DEFAULT: '#E2E8F0', strong: '#CBD5E1' },
        ink: { DEFAULT: '#0F172A', muted: '#475569', subtle: '#64748B' },
        primary: { DEFAULT: '#2563EB', hover: '#1D4ED8', soft: '#EFF6FF' },
        success: { DEFAULT: '#16A34A', text: '#15803D', soft: '#F0FDF4' },
        warning: { DEFAULT: '#D97706', text: '#B45309', soft: '#FFFBEB' },
        danger: { DEFAULT: '#DC2626', hover: '#B91C1C', text: '#B91C1C', soft: '#FEF2F2' },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: { control: '8px', card: '12px', pill: '999px' },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04)',
        raised: '0 8px 24px rgba(15, 23, 42, 0.08)',
        overlay: '0 24px 48px rgba(15, 23, 42, 0.16)',
      },
      maxWidth: { page: '1440px' },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        'slide-in': { from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'pop-in': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        shimmer: 'shimmer 1.4s infinite',
        'slide-in': 'slide-in 200ms ease-out',
        'fade-in': 'fade-in 150ms ease-out',
        'pop-in': 'pop-in 180ms ease-out',
      },
    },
  },
  plugins: [],
};
