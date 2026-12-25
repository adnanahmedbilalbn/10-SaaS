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
        obsidian: "#080808",
        surface: "#111111",
        raised: "#1A1A1A",
        signal: "#7C3AED",
        "signal-light": "#A855F7",
        "signal-glow": "rgba(124, 58, 237, 0.2)",
        text: "#FFFFFF",
        muted: "#666666",
        border: "#222222",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Syne", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "10px",
      },
      boxShadow: {
        glow: "0 0 24px rgba(124, 58, 237, 0.35)",
        "glow-lg": "0 0 48px rgba(124, 58, 237, 0.4), 0 0 0 1px rgba(124, 58, 237, 0.3)",
        card: "0 4px 32px rgba(0, 0, 0, 0.8)",
        signal: "0 0 32px rgba(124, 58, 237, 0.3)",
        layer: "0 20px 60px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(124, 58, 237, 0.1)",
      },
      backgroundImage: {
        "hero-gradient": "linear-gradient(135deg, #7C3AED 0%, #4C1D95 100%)",
        aurora: "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(124, 58, 237, 0.15) 0%, transparent 70%)",
      },
      animation: {
        shimmer: "shimmer 1.5s infinite",
        float: "float 6s ease-in-out infinite",
        "fade-up": "fadeUp 0.6s ease-out forwards",
        "fade-in": "fadeIn 0.5s ease-out forwards",
        pulse: "pulseSignal 3s ease-in-out infinite",
        "pulse-dot": "pulseDot 2s ease-in-out infinite",
        "aurora-shift": "auroraShift 8s ease-in-out infinite alternate",
        "stat-count": "statCount 0.8s ease-out forwards",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-16px)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pulseSignal: {
          "0%, 100%": { opacity: "0.5", boxShadow: "0 0 0 0 rgba(124, 58, 237, 0)" },
          "50%": { opacity: "1", boxShadow: "0 0 24px 4px rgba(124, 58, 237, 0.3)" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.4", transform: "scale(1.4)" },
        },
        auroraShift: {
          "0%": { opacity: "0.4", transform: "translateX(-5%) scale(1)" },
          "100%": { opacity: "0.7", transform: "translateX(5%) scale(1.05)" },
        },
        statCount: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
