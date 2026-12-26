import type { Config } from "tailwindcss";

/**
 * Option A "Arch Cobalt & Sunburst" tokens. `background`, `surface`, `text`,
 * `muted`, `primary`, and `secondary` keep their names so every page picks up
 * the light theme from one place.
 */
const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.mdx",
  ],
  theme: {
    extend: {
      colors: {
        background: "#FFFFFF",
        surface: "#F8FAFC",
        tint: "#EFF6FF",
        border: "#E2E8F0",
        text: "#0F172A",
        muted: "#475569",
        primary: {
          DEFAULT: "#2563EB",
          hover: "#1D4ED8",
        },
        // Sunburst Gold is decorative only: 2.15:1 on white, never body text.
        secondary: {
          DEFAULT: "#F59E0B",
          pill: "#FEF3C7",
          ink: "#92400E",
        },
        // Emerald fails AA under white text; small labels use the ink shade.
        success: {
          DEFAULT: "#10B981",
          ink: "#047857",
          tint: "#ECFDF5",
        },
      },
      borderColor: {
        DEFAULT: "#E2E8F0",
      },
      fontFamily: {
        display: ["var(--font-jakarta)", "Inter", "system-ui", "sans-serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        button: "10px",
        card: "14px",
      },
      boxShadow: {
        card: "0 18px 40px -18px rgba(15,23,42,0.18)",
        cta: "0 8px 18px -10px #2563EB",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
