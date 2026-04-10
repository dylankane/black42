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
        // Cosmic theme palette
        void: {
          DEFAULT: "#000000",
          950: "#020205",
          900: "#05050f",
          800: "#0a0a1a",
          700: "#0f0f2a",
        },
        nebula: {
          DEFAULT: "#6366f1",
          50: "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
        },
        starlight: {
          DEFAULT: "#e2e8f0",
          dim: "#94a3b8",
          bright: "#f8fafc",
        },
        aurora: {
          blue: "#38bdf8",
          purple: "#a78bfa",
          cyan: "#22d3ee",
          rose: "#fb7185",
        },
        "black-hole": "#000000",
        "event-horizon": "#1a0533",
        "accretion-disk": "#7c3aed",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 20s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        glow: {
          "0%": { boxShadow: "0 0 5px #6366f1, 0 0 10px #6366f1" },
          "100%": { boxShadow: "0 0 20px #6366f1, 0 0 40px #6366f1, 0 0 60px #6366f1" },
        },
      },
      backgroundImage: {
        "cosmic-gradient": "radial-gradient(ellipse at center, #1a0533 0%, #05050f 50%, #000000 100%)",
        "nebula-gradient": "linear-gradient(135deg, #6366f1 0%, #a78bfa 50%, #38bdf8 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
