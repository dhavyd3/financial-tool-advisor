import type { Config } from "tailwindcss";

/**
 * WealthConnect design tokens — "dark cosmic glass".
 * Strict palette from the brief. No blue-and-white, no white-on-white.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Near-black backgrounds with a violet undertone
        base: {
          900: "#0B0B12",
          800: "#0E0A1A",
        },
        // Primary accent — violet gradient endpoints
        violet: {
          DEFAULT: "#8B5CF6",
          soft: "#A78BFA",
        },
        // Sparing warm gold for key CTAs + the score highlight
        gold: "#F5C451",
        // Text
        ink: "#F5F5F7",
        muted: "#A1A1AA",
        // Zone semantics (also used on the score card)
        zone: {
          risk: "#F87171",
          building: "#FBBF24",
          strong: "#34D399",
        },
        // Hairline glass border
        hairline: "rgba(255,255,255,0.10)",
      },
      backgroundImage: {
        "violet-grad": "linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)",
      },
      backdropBlur: {
        glass: "20px",
      },
      boxShadow: {
        glass: "0 8px 40px -12px rgba(0,0,0,0.6)",
        glow: "0 0 40px -6px rgba(139,92,246,0.45)",
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-slide-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "typing-bounce": {
          "0%, 80%, 100%": { transform: "translateY(0)", opacity: "0.4" },
          "40%": { transform: "translateY(-4px)", opacity: "1" },
        },
      },
      animation: {
        "fade-slide-up": "fade-slide-up 0.4s ease-out both",
        "typing-bounce": "typing-bounce 1.2s infinite ease-in-out",
      },
    },
  },
  plugins: [],
};

export default config;
