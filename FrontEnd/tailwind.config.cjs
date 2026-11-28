/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#fff8f3',
        'surface-dim': '#dfd9d4',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#f9f2ed',
        'surface-container': '#f3ede7',
        'surface-container-high': '#ede7e2',
        'surface-container-highest': '#e7e1dc',
        'on-surface': '#1d1b18',
        'on-surface-variant': '#594139',
        outline: '#8d7168',
        'outline-variant': '#e1bfb5',
        primary: '#a73400',
        'primary-container': '#cb4914',
        'on-primary': '#ffffff',
        secondary: '#36684c',
        'secondary-container': '#b8efcc',
        tertiary: '#825100',
        'tertiary-container': '#a36700',
        error: '#ba1a1a',
      },
      fontFamily: {
        headline: ['Outfit', 'sans-serif'],
        body: ['Plus Jakarta Sans', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(74, 70, 63, 0.06)',
        warm: '0 10px 30px -4px rgba(74, 70, 63, 0.10), 0 2px 6px -1px rgba(217, 83, 30, 0.05)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'soft-float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'soft-float': 'soft-float 5s ease-in-out infinite',
        'fade-up': 'fade-up 500ms ease-out both',
      },
    },
  },
  plugins: [],
};
