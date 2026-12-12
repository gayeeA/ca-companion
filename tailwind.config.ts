import type { Config } from "tailwindcss";

const c = (name: string) => `var(--${name})`;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: c("primary"), container: c("primary-container"), on: c("on-primary") },
        secondary: { DEFAULT: c("secondary"), container: c("secondary-container"), "on-container": c("on-secondary-container") },
        background: c("background"),
        surface: {
          DEFAULT: c("surface"),
          lowest: c("surface-container-lowest"),
          low: c("surface-container-low"),
          container: c("surface-container"),
          high: c("surface-container-high"),
          highest: c("surface-container-highest"),
        },
        "on-surface": { DEFAULT: c("on-surface"), variant: c("on-surface-variant") },
        outline: { DEFAULT: c("outline"), variant: c("outline-variant") },
        error: { DEFAULT: c("error"), container: c("error-container"), "on-container": c("on-error-container") },
        success: { DEFAULT: c("success"), container: c("success-container"), "on-container": c("on-success-container") },
        warning: { DEFAULT: c("warning"), container: c("warning-container"), "on-container": c("on-warning-container") },
        info: { DEFAULT: c("info"), container: c("info-container"), "on-container": c("on-info-container") },
      },
      fontFamily: {
        heading: ["Alata", "system-ui", "sans-serif"],
        sans: ['"Instrument Sans"', "system-ui", "sans-serif"],
        mono: ['"Spline Sans Mono"', "ui-monospace", "monospace"],
      },
      borderRadius: { sm: "4px", DEFAULT: "8px", md: "12px", lg: "16px", xl: "20px" },
      maxWidth: { content: "1280px" },
      width: { sidebar: "256px" },
      transitionDuration: { 120: "120ms" },
      fontSize: {
        "display-lg": ["36px", { lineHeight: "44px", letterSpacing: "-0.5px" }],
        "display-mobile": ["28px", { lineHeight: "36px", letterSpacing: "-0.25px" }],
        "headline-lg": ["26px", { lineHeight: "34px", letterSpacing: "-0.25px" }],
        "headline-md": ["20px", { lineHeight: "28px" }],
        "title-lg": ["18px", { lineHeight: "26px" }],
        "title-md": ["15px", { lineHeight: "22px" }],
        "body-lg": ["16px", { lineHeight: "24px" }],
        "body-md": ["14px", { lineHeight: "21px" }],
        "body-sm": ["13px", { lineHeight: "18px" }],
        "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.2px" }],
        "label-sm": ["11px", { lineHeight: "14px", letterSpacing: "0.3px" }],
      },
    },
  },
  plugins: [],
} satisfies Config;
