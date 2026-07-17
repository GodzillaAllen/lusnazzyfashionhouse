import type { Config } from "tailwindcss";

/**
 * LuSnazzy Fashion House design tokens.
 * Palette drawn from Kachin ceremonial dress: deep crimson wool, obsidian black,
 * hand-worked silver ornaments and gold thread on ivory.
 */
const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        crimson: {
          50: "#FCEFEF",
          100: "#F7D6D8",
          200: "#EBA7AB",
          300: "#DD777D",
          400: "#CE4951",
          500: "#B91C26",
          600: "#A4161A", // brand primary
          700: "#83121A",
          800: "#5E0E14",
          900: "#3F0B10",
          950: "#250507",
        },
        obsidian: {
          50: "#F5F5F6",
          100: "#E7E7E9",
          200: "#C8C8CC",
          300: "#9A9AA1",
          400: "#6B6B73",
          500: "#47474E",
          600: "#2E2E33",
          700: "#1E1E21",
          800: "#141416",
          900: "#0B0B0C",
          950: "#050506",
        },
        silver: {
          100: "#F4F4F6",
          200: "#E4E4E9",
          300: "#CBCBD3",
          400: "#ADADB8",
          500: "#8C8C99",
        },
        gold: {
          200: "#F0E0AE",
          300: "#E4C77A",
          400: "#D4AF37", // classic gold accent
          500: "#C2992A",
          600: "#A07C1E",
        },
        cream: "#FBF7F0",
        parchment: "#F4ECDD",
        ink: "#1A1416",
      },
      fontFamily: {
        display: ["var(--font-cormorant)", "Cormorant", "Georgia", "serif"],
        sans: ["var(--font-montserrat)", "Montserrat", "system-ui", "sans-serif"],
        burmese: ["var(--font-myanmar)", "Noto Sans Myanmar", "sans-serif"],
      },
      letterSpacing: {
        luxe: "0.22em",
      },
      // Register fine-grained opacity steps used via the slash syntax inside @apply
      opacity: {
        8: "0.08",
        12: "0.12",
        15: "0.15",
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(26, 20, 22, 0.18)",
        lift: "0 24px 60px -20px rgba(26, 20, 22, 0.28)",
        gold: "0 0 0 1px rgba(212, 175, 55, 0.35), 0 18px 50px -18px rgba(164, 22, 26, 0.30)",
      },
      backgroundImage: {
        "crimson-veil":
          "radial-gradient(120% 120% at 50% 0%, rgba(164,22,26,0.10) 0%, rgba(251,247,240,0) 60%)",
        "gold-line":
          "linear-gradient(90deg, transparent, rgba(212,175,55,0.6), transparent)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "shimmer": {
          "100%": { transform: "translateX(100%)" },
        },
        "float-slow": {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "marquee": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both",
        "shimmer": "shimmer 1.6s infinite",
        "float-slow": "float-slow 7s ease-in-out infinite",
        "marquee": "marquee 28s linear infinite",
      },
      transitionTimingFunction: {
        silk: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
