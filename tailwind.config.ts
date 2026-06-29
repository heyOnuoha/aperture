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
        rise: {
          from: { opacity: "0", transform: "translateY(14px) scale(.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        blink: { "0%,100%": { opacity: "0.3" }, "50%": { opacity: "1" } },
        flow: { to: { strokeDashoffset: "-24" } },
        popIn: {
          "0%": { opacity: "0", transform: "scale(.7) translateY(8px)" },
          "60%": { opacity: "1", transform: "scale(1.04) translateY(-2px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% center" },
          "100%": { backgroundPosition: "-200% center" },
        },
        glowPulse: {
          "0%,100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.08)" },
        },
        drawIn: {
          "0%": { strokeDashoffset: "300", opacity: "0" },
          "20%": { opacity: "1" },
          "100%": { strokeDashoffset: "0", opacity: "1" },
        },
        bounceSoft: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(4px)" },
        },
        gradientShift: {
          "0%,100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        rise: "rise .6s cubic-bezier(.16,1,.3,1) backwards",
        blink: "blink 1s infinite",
        flow: "flow .8s linear infinite",
        popIn: "popIn .6s cubic-bezier(.2,.8,.2,1) backwards",
        float: "float 4s ease-in-out infinite",
        shimmer: "shimmer 3s linear infinite",
        glowPulse: "glowPulse 2s ease-in-out infinite",
        drawIn: "drawIn 1.2s ease forwards",
        bounceSoft: "bounceSoft 1.8s ease-in-out infinite",
        gradientShift: "gradientShift 6s ease infinite",
      },
    },
  },
  plugins: [],
};
export default config;
