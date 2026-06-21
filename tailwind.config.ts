import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0B0B0D",
        bg2: "#141417",
        ink: "#F4F1EA",
        mut: "#8A857C",
        hot: "#FF4A2E",
        amber: "#FFC24B",
        hair: "#26252A",
      },
      fontFamily: {
        display: ["var(--font-anton)", "sans-serif"],
        sans: ["var(--font-archivo)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      keyframes: {
        blink: { "50%": { opacity: "0.3" } },
        scan: { "0%": { top: "2%" }, "50%": { top: "97%" }, "100%": { top: "2%" } },
        flick: { "50%": { opacity: "0.5" } },
        frameflick: {
          "0%": { opacity: "0.42" },
          "20%": { opacity: "0.55" },
          "40%": { opacity: "0.4" },
          "60%": { opacity: "0.6" },
          "80%": { opacity: "0.48" },
        },
        bob: { "50%": { transform: "translateY(5px)" } },
      },
      animation: {
        blink: "blink 1.4s infinite",
        scan: "scan 1.8s ease-in-out infinite",
        flick: "flick 0.12s steps(2) infinite",
        frameflick: "frameflick 2.6s steps(1) infinite",
        bob: "bob 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
