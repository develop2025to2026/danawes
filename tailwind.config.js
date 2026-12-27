/** @type {import('tailwindcss').Config} */
// Design tokens for "Learn with Manusha" — white / light-cyan theme, refined blue accents.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f8fc',
          100: '#daecf7',
          200: '#bcdff0',
          300: '#8fcbe6',
          400: '#5aafda',
          500: '#3390cc',
          600: '#2378b6',
          700: '#1f6193',
          800: '#1f5178',
          900: '#1f4563',
          950: '#152b40',
        },
        ink: {
          50: '#f8fafa',
          100: '#eef1f3',
          200: '#dfe4e8',
          300: '#ccd4da',
          400: '#a5b0b9',
          500: '#7e8b96',
          600: '#616e79',
          700: '#4c575f',
          800: '#374147',
          900: '#232b31',
          950: '#15191d',
        },
        surface: '#f7fbfd',
        card: '#ffffff',
      },
      fontFamily: {
        sans: [
          'Inter',
          'Noto Sans Sinhala',
          'Segoe UI',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      fontSize: {
        // Slightly tighter display type for headings
        'page-title': ['1.375rem', { lineHeight: '1.75rem', letterSpacing: '-0.01em' }],
        'page-title-lg': ['1.75rem', { lineHeight: '2.125rem', letterSpacing: '-0.015em' }],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 42, 67, 0.05), 0 1px 3px rgba(16, 42, 67, 0.04)',
        btn: '0 1px 2px rgba(16, 42, 67, 0.10)',
        lift: '0 8px 24px rgba(16, 42, 67, 0.09)',
        overlay: '0 16px 48px rgba(16, 42, 67, 0.16)',
        focus: '0 0 0 3px rgba(35, 120, 182, 0.18)',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
}
