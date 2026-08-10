/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./context/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cq: {
          green: "#58CC02",
          greenDark: "#46A302",
          greenBg: "#D7FFB8",
          blue: "#1CB0F6",
          blueDark: "#1899D6",
          red: "#FF4B4B",
          redDark: "#EA2B2B",
          yellow: "#FFC800",
          yellowDark: "#E5B400",
          purple: "#CE82FF",
          purpleDark: "#A568CC",
          ink: "#3C3C3C",
          gray: "#AFAFAF",
          grayLight: "#E5E5E5",
          bgSoft: "#F7F7F7",
        },
      },
      fontFamily: {
        display: ["'Baloo 2'", "Nunito", "system-ui", "sans-serif"],
        body: ["Nunito", "system-ui", "sans-serif"],
      },
      maxWidth: {
        shell: "1300px",
      },
    },
  },
  plugins: [],
};
