import type { Config } from "tailwindcss";

export default {
  content: ["./src/renderer/**/*.{ts,tsx,html}"],
  theme: {
    extend: {
      fontFamily: {
        inter: ["Inter", "sans-serif"],
        manrope: ["Manrope", "sans-serif"],
      },
      boxShadow: {
        panel: "0 16px 40px rgba(15, 23, 42, 0.12)",
      },
      colors: {
        surface: "var(--surface)",
        muted: "var(--muted)",
        subtle: "var(--subtle)",
        accent: "var(--accent)",
      },
    },
  },
  plugins: [],
} satisfies Config;
