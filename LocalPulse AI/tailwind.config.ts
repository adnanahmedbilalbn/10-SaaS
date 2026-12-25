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
        dusk: "#1A1200",
        surface: "#231800",
        "surface-raised": "#2E2000",
        amber: "#FFA500",
        "amber-hover": "#E69400",
        "amber-glow": "rgba(255, 165, 0, 0.15)",
        text: "#FFF5E0",
        muted: "#9A7A40",
        border: "#3D2C00",
        positive: "#FFA500",
        chart: "#FFA500",
      },
      fontFamily: {
        sans: ["DM Sans", "system-ui", "sans-serif"],
        display: ["Outfit", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
      },
      boxShadow: {
        glow: "0 0 0 1px #FFA500",
        "glow-lg": "0 0 32px rgba(255, 165, 0, 0.3), 0 0 0 1px #FFA500",
        card: "0 4px 24px rgba(0, 0, 0, 0.6)",
        amber: "0 0 24px rgba(255, 165, 0, 0.35)",
        "review-float": "0 12px 40px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 165, 0, 0.15)",
      },
      animation: {
        shimmer: "shimmer 1.5s infinite",
        float: "float 5s ease-in-out infinite",
        "float-delay": "float 6s ease-in-out 1.5s infinite",
        "fade-up": "fadeUp 0.6s ease-out forwards",
        "fade-in": "fadeIn 0.5s ease-out forwards",
        pulse: "pulseAmber 3s ease-in-out infinite",
        "pulse-ring": "pulseRing 2.5s ease-out infinite",
        marquee: "marquee 30s linear infinite",
        "slide-up": "slideUp 0.4s ease-out forwards",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pulseAmber: {
          "0%, 100%": { opacity: "0.5", boxShadow: "0 0 0 0 rgba(255, 165, 0, 0)" },
          "50%": { opacity: "1", boxShadow: "0 0 20px 4px rgba(255, 165, 0, 0.3)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.8)", opacity: "0.8" },
          "100%": { transform: "scale(2.5)", opacity: "0" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
