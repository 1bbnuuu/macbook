/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./**/*.{html,js}",
    "./src/**/*.{html,js}",
    "./*.html"
  ],

  theme: {
    extend: {
      fontFamily: {
        sf: ['SF Pro', 'sans-serif'],
      },
    },
  },

  plugins: [],
}