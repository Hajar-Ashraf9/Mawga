/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Reem Kufi"', "sans-serif"],
        body: ['"Tajawal"', "sans-serif"],
      },
    },
  },
  plugins: [],
};
