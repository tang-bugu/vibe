/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#1D9BF0',
        'primary-hover': '#1A8CD8',
        'primary-active': '#187BC4',
        'x-black': '#000000',
        'x-dark': '#16181C',
        'x-dark-hover': '#1D1F23',
        'x-dark-border': '#2F3336',
        'x-gray': '#71767B',
        'x-gray-light': '#A1A8B0',
        'x-white': '#E7E9EA',
        'x-bg': '#000000',
        'x-secondary-bg': '#16181C',
        'x-tertiary-bg': '#202327',
        'x-border': '#2F3336',
        'x-card-bg': '#16181C',
        'x-danger': '#F4212E',
        'x-success': '#00BA7C',
        'x-retweet': '#00BA7C',
        'x-like': '#F91880',
        'x-bookmark': '#1D9BF0',
        orange: '#FFA91C',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
