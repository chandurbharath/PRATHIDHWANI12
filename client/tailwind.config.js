/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rgukt: {
          50: '#fdf3f3',
          100: '#fce5e5',
          200: '#f9cfcf',
          300: '#f4a9aa',
          400: '#eb7779',
          500: '#dd474b',
          600: '#c82d31',
          700: '#a72125',
          800: '#850207', // Official RGUKT Maroon from logo
          900: '#6f0509',
          950: '#400003'
        },
        gold: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#713f12'
        }
      }
    },
  },
  plugins: [],
}
