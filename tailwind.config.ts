import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        pine: { 50: "#f1f7f2", 100: "#dcecdf", 700: "#24553c", 800: "#193e2c", 900: "#102d20" },
        gold: { 300: "#e8c879", 400: "#d9b45f", 500: "#c69a38" },
        paper: "#f7f6f1",
      },
      boxShadow: { card: "0 12px 32px rgba(24, 48, 34, 0.06)" },
      fontFamily: { sans: ["Arial", "Helvetica", "sans-serif"] },
    },
  },
  plugins: [],
};

export default config;
