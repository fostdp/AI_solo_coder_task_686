/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./shared/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        earth: {
          50: "#fef7ed",
          100: "#fdecd3",
          200: "#fad5a5",
          300: "#f6b86d",
          400: "#f19333",
          500: "#ed7712",
          600: "#de5c08",
          700: "#b84209",
          800: "#93350f",
          900: "#782d10",
          950: "#411506",
        },
        rice: {
          paper: "#f5f0e1",
          "paper-dark": "#e8e0c8",
        },
      },
      fontFamily: {
        "ma-shan": ["'Ma Shan Zheng'", "cursive"],
        "zcool": ["'ZCOOL XiaoWei'", "serif"],
      },
    },
  },
  plugins: [],
};
