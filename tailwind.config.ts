import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F7F5EF",
        "paper-2": "#F2EFE6",
        surface: "#FBFAF5",
        ink: "#2C2A26",
        "ink-soft": "#4a463d",
        muted: "#8a857a",
        faint: "#9a9486",
        line: "#E7E2D6",
        "line-2": "#EAE5D8",
        "line-3": "#d9d2c2",
        edge: "#544e42",
        accent: { DEFAULT: "#7c5cff", ink: "#6a4ee0", soft: "#ece8ff" },
        danger: { DEFAULT: "#c0364f", soft: "#fdeef0", line: "#f0c9d2" },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(6px)" } },
        blink: { "0%,100%": { opacity: "0.3" }, "50%": { opacity: "1" } },
      },
      animation: {
        rise: "rise .35s ease backwards",
        blink: "blink 1s infinite",
      },
    },
  },
  plugins: [],
};
export default config;
