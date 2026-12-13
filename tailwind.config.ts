import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#080B12",
        surface: "#111722",
        surface2: "#1B2635",
        accent: "#397BFF",
        accent2: "#36D9E8",
        ink: "#F4F7FC",
        muted: "#8E9BAE",
        line: "#263347",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(57,123,255,0.35), 0 12px 48px -12px rgba(57,123,255,0.45)",
        lift: "0 24px 60px -28px rgba(0,0,0,0.8)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
