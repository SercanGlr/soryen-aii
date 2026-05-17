/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17202a",
        mint: "#b8f2dc",
        coral: "#ff8468",
        gold: "#f4c95d",
        skyglass: "#d9f3ff"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        panel: "0 18px 50px rgba(23,32,42,0.12)"
      }
    }
  },
  plugins: []
};
