import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: "var(--color-accent)",
        "accent-contrast": "var(--color-accent-contrast)",
        "accent-soft": "var(--color-accent-soft)",
        ink: "#1D1D1F",
        "muted-ink": "#6E6E73",
        pane: "#F5F5F7",
        line: "#D9D9DE",
      },
      boxShadow: {
        panel: "0 18px 55px rgba(28, 35, 45, 0.08)",
        control: "0 1px 2px rgba(28, 35, 45, 0.06)",
      },
      fontFamily: {
        sans: [
          "SF Pro Display",
          "SF Pro Text",
          "-apple-system",
          "BlinkMacSystemFont",
          "Inter",
          "Segoe UI",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
