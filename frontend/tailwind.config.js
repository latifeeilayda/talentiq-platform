/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0b1728',
        teal: { DEFAULT: '#35d0ba', dark: '#16a68f' },
        gold: '#f5b85b',
      },
      boxShadow: {
        card: '0 18px 45px rgba(11, 23, 40, .08)',
        glow: '0 0 28px rgba(53, 208, 186, .25)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
