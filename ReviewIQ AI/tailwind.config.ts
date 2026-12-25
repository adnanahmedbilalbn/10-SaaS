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
        abyss: "#050F1A",
        surface: "#0A1929",
        "surface-raised": "#0F2235",
        coral: "#FF6B6B",
        "coral-hover": "#FF4F4F",
        "coral-glow": "rgba(255, 107, 107, 0.15)",
        text: "#E8F0F8",
        muted: "#5A7A9A",
        border: "#152840",
        positive: "#4ECDC4",
        chart: "#FF6B6B",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "system-ui", "sans-serif"],
        mono: ["Space Grotesk", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "8px",
      },
      boxShadow: {
        glow: "0 0 0 1px #FF6B6B",
        "glow-lg": "0 0 24px rgba(255, 107, 107, 0.25), 0 0 0 1px #FF6B6B",
        card: "0 4px 24px rgba(0, 0, 0, 0.6)",
        coral: "0 0 20px rgba(255, 107, 107, 0.4)",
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
        pulse: "pulseCoral 3s ease-in-out infinite",
        "pulse-dot": "pulseDot 2s ease-in-out infinite",
        marquee: "marquee 30s linear infinite",
        orbit: "orbit 12s linear infinite",
        "spin-slow": "rotate 8s linear infinite",
        parallax: "parallax 20s ease-in-out infinite alternate",
        scan: "scan 3s linear infinite",
        "slide-in": "slideIn 0.5s ease-out forwards",
        "ticket-transform": "ticketTransform 4s ease-in-out infinite",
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
        pulseCoral: {
          "0%, 100%": { opacity: "0.5", boxShadow: "0 0 0 0 rgba(255, 107, 107, 0)" },
          "50%": { opacity: "1", boxShadow: "0 0 20px 4px rgba(255, 107, 107, 0.3)" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.4", transform: "scale(1.4)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        orbit: {
          "0%": { transform: "rotate(0deg) translateX(100px) rotate(0deg)" },
          "100%": { transform: "rotate(360deg) translateX(100px) rotate(-360deg)" },
        },
        parallax: {
          "0%": { transform: "translateY(0) scale(1)" },
          "100%": { transform: "translateY(-30px) scale(1.05)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        ticketTransform: {
          "0%, 45%": { opacity: "1", transform: "translateX(0)" },
          "50%, 95%": { opacity: "0", transform: "translateX(20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
