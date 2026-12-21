/** Brand colors and fonts live here. Change them to re-theme the whole site. */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      maxWidth: { "6xl": "80rem" },
      colors: {
        ink: "#0B2B2A",
        brand: { DEFAULT: "#0E6B66", dark: "#0A4F4B", light: "#D9EFEC" },
        marigold: { DEFAULT: "#FFB627", dark: "#E39A00" },
        mist: "#F2F7F6",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "sans-serif"],
        sans: ['"DM Sans"', "sans-serif"],
      },
    },
  },
  plugins: [],
};
