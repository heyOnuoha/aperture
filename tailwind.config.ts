import type { Config } from "tailwindcss";

/** Map a CSS-variable channel token to a Tailwind color with alpha support. */
const t = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: t("paper"),
        "paper-2": t("paper-2"),
        surface: t("surface"),
        card: t("card"),
        ink: t("ink"),
        "ink-soft": t("ink-soft"),
        muted: t("muted"),
        faint: t("faint"),
        line: t("line"),
        "line-2": t("line-2"),
        "line-3": t("line-3"),
        edge: t("edge"),
        dots: t("dots"),
        accent: {
          DEFAULT: t("accent"),
          ink: t("accent-ink"),
          soft: t("accent-soft"),
        },
        danger: {
          DEFAULT: t("danger"),
          soft: t("danger-soft"),
          line: t("danger-line"),
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(6px)" } },
        blink: { "0%,100%": { opacity: "0.3" }, "50%": { opacity: "1" } },
        flow: { to: { strokeDashoffset: "-24" } },
        popIn: { "0%": { opacity: "0", transform: "scale(.8)" }, "100%": { opacity: "1", transform: "scale(1)" } },
      },
      animation: {
        rise: "rise .35s ease backwards",
        blink: "blink 1s infinite",
        flow: "flow .8s linear infinite",
        popIn: "popIn .5s cubic-bezier(.2,.8,.2,1) backwards",
      },
    },
  },
  plugins: [],
};
export default config;
