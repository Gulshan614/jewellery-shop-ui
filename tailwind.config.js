/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Main accent: buttons, active navigation, links. brand-700 is the primary shade.
        brand: {
          50: '#fbf3f4',
          100: '#f6e3e6',
          200: '#ebc5cb',
          300: '#dc9aa4',
          400: '#c76877',
          500: '#ad4456',
          600: '#923244',
          700: '#7a2638',
          800: '#621f2e',
          900: '#4d1924',
        },
        // Secondary accent: highlights such as rate cards. Use sparingly.
        gold: {
          50: '#fdf9ec',
          100: '#f9efcb',
          200: '#f2dc93',
          300: '#e9c45a',
          400: '#dfac33',
          500: '#c8901f',
          600: '#a76f18',
          700: '#855218',
        },
        // Light neutral page background.
        surface: '#faf8f5',
      },
      fontFamily: {
        sans: [
          '"Segoe UI"',
          'system-ui',
          '-apple-system',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
