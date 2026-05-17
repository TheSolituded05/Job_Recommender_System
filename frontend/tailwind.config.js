/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        lavender: {
          DEFAULT: '#A855F7', // Vibrant Lavender
          dark:    '#7E22CE', // Darker shade for hover
          light:   '#D8B4FE', // Lighter shade
          surface: '#FAF5FF', // Very light background
        },
        ink: {
          DEFAULT: '#0D0D0D',
          light:   '#2A2A2A',
          muted:   '#7A7A7A',
        },
        chalk: '#FAFAF8',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body:    ['Plus Jakarta Sans', 'sans-serif'],
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-18px)' },
        },
        'float-delayed': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to:   { transform: 'translateX(-50%)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
      },
      animation: {
        'float':          'float 5s ease-in-out infinite',
        'float-delayed':  'float-delayed 7s ease-in-out infinite 1.5s',
        'float-slow':     'float 9s ease-in-out infinite 3s',
        'slide-up':       'slide-up 0.6s ease-out forwards',
        'slide-up-delay': 'slide-up 0.6s ease-out 0.2s forwards',
        'slide-up-delay2':'slide-up 0.6s ease-out 0.4s forwards',
        'fade-in':        'fade-in 0.8s ease-out forwards',
        'marquee':        'marquee 20s linear infinite',
        'shimmer':        'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
}
