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
        iron: "#1C1C1C",
        surface: "#242424",
        "surface-raised": "#2E2E2E",
        gold: "#C9A84C",
        "gold-dark": "#A07830",
        parchment: "#F0E6D3",
        muted: "#8A7A60",
        border: "#383838",
      },
      fontFamily: {
        sans: ["Source Sans 3", "system-ui", "sans-serif"],
        serif: ["Libre Baskerville", "Georgia", "serif"],
        display: ["Libre Baskerville", "Georgia", "serif"],
      },
      borderRadius: {
        card: "4px",
      },
      boxShadow: {
        glow: "0 0 0 1px #C9A84C",
        "glow-lg": "0 0 32px rgba(201, 168, 76, 0.2), 0 0 0 1px #C9A84C",
        card: "0 4px 24px rgba(0, 0, 0, 0.5)",
        pedestal: "0 20px 60px rgba(0, 0, 0, 0.6)",
      },
      animation: {
        shimmer: "shimmer 1.5s infinite",
        float: "float 6s ease-in-out infinite",
        "fade-up": "fadeUp 0.7s ease-out forwards",
        "fade-in": "fadeIn 0.5s ease-out forwards",
        pulse: "pulseGold 3s ease-in-out infinite",
        marquee: "marquee 40s linear infinite",
        "ray-pulse": "rayPulse 4s ease-in-out infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pulseGold: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        rayPulse: {
          "0%, 100%": { opacity: "0.3" },
          "50%": { opacity: "0.7" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
