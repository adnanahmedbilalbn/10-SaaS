import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        chalkboard: "#0A1A0F",
        surface: "#0F2416",
        "surface-raised": "#142B1C",
        sage: "#4ADE80",
        "sage-dark": "#22C55E",
        "sage-glow": "rgba(74, 222, 128, 0.15)",
        text: "#E8F5E9",
        muted: "#5A8A6A",
        border: "#1E3A26",
        attention: "#FCD34D",
        chalk: "#FEF9C3",
      },
      fontFamily: {
        sans: ["Nunito", "system-ui", "sans-serif"],
        display: ["Fraunces", "Georgia", "serif"],
        lesson: ["Merriweather", "Georgia", "serif"],
      },
      borderRadius: {
        card: "12px",
      },
      boxShadow: {
        glow: "0 0 0 1px #4ADE80",
        "glow-lg": "0 0 24px rgba(74, 222, 128, 0.25), 0 0 0 1px #4ADE80",
        card: "0 4px 24px rgba(0, 0, 0, 0.4)",
        sage: "0 0 20px rgba(74, 222, 128, 0.35)",
      },
      animation: {
        shimmer: "shimmer 1.5s infinite",
        float: "float 6s ease-in-out infinite",
        "fade-up": "fadeUp 0.6s ease-out forwards",
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "pulse-dot": "pulseDot 2s ease-in-out infinite",
        "pulse-sage": "pulseSage 2s ease-in-out infinite",
        marquee: "marquee 30s linear infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)", boxShadow: "0 0 0 0 rgba(74, 222, 128, 0.7)" },
          "50%": { opacity: "0.7", transform: "scale(1.2)", boxShadow: "0 0 8px 2px rgba(74, 222, 128, 0.4)" },
        },
        pulseSage: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
