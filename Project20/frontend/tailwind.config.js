/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,vue}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'chinese-red': '#C41E3A',
        'chinese-gold': '#D4AF37',
      },
    },
  },
  plugins: [],
};
