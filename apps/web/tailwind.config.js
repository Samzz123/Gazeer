/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#142B55',
        blue: {
          DEFAULT: '#3979E8',
          light: '#EAF2FF',
        },
        orange: {
          DEFAULT: '#FF7A2F',
          light: '#FFF0E6',
        },
        bg: '#F7F9FF',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 16px 0 rgba(20,43,85,0.08)',
        'card-hover': '0 8px 32px 0 rgba(20,43,85,0.14)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
}
