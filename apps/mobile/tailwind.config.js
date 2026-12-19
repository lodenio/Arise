/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        system: {
          void: "#040A1E",
          navy: "#0C296B",
          cyan: "#38BDF8",
          ice: "#67E8F9",
          emerald: "#22C55E",
          monarch: "#A855F7",
          crimson: "#EF4444",
          gold: "#FACC15",
        },
      },
    },
  },
  plugins: [],
};
