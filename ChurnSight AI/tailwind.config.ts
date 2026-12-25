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
        ember: "#1A0A00",
        surface: "#240E00",
        accent: "#FF4500",
        "accent-muted": "#CC3700",
        ink: "#FFE5D0",
        muted: "#9A6040",
        border: "#3D1800",
        safe: "#FFB347",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      borderRadius: {
        card: "8px",
      },
      boxShadow: {
        glow: "0 0 0 1px #FF4500",
        "glow-lg": "0 0 24px rgba(255, 69, 0, 0.2), 0 0 0 1px #FF4500",
        card: "0 4px 24px rgba(0, 0, 0, 0.5)",
      },
      animation: {
        shimmer: "shimmer 1.5s infinite",
        float: "float 6s ease-in-out infinite",
        "float-slow": "float 8s ease-in-out infinite",
        "float-delay": "float 7s ease-in-out 2s infinite",
        rotate: "rotate 20s linear infinite",
        "rotate-reverse": "rotateReverse 25s linear infinite",
        "fade-up": "fadeUp 0.6s ease-out forwards",
        "fade-in": "fadeIn 0.5s ease-out forwards",
        pulse: "pulseEmber 3s ease-in-out infinite",
        marquee: "marquee 30s linear infinite",
        orbit: "orbit 12s linear infinite",
        "spin-slow": "rotate 8s linear infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-20px) rotate(3deg)" },
        },
        rotate: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        rotateReverse: {
          "0%": { transform: "rotate(360deg)" },
          "100%": { transform: "rotate(0deg)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pulseEmber: {
          "0%, 100%": { opacity: "0.5", boxShadow: "0 0 0 0 rgba(255, 69, 0, 0)" },
          "50%": { opacity: "1", boxShadow: "0 0 20px 4px rgba(255, 69, 0, 0.2)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        orbit: {
          "0%": { transform: "rotate(0deg) translateX(100px) rotate(0deg)" },
          "100%": { transform: "rotate(360deg) translateX(100px) rotate(-360deg)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
