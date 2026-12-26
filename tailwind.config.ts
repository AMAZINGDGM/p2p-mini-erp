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
        // Canvas & Surface Hierarchy
        canvas: "#F7F6F2",
        surface: "#FFFFFF",
        subtle: "#EFECE6",
        sidebar: "#172221",
        // Brand Accents
        primary: {
          DEFAULT: "#2C7A7B",
          hover: "#235E5F",
        },
        amberwood: "#B47B48",
        // Neutrals & Borders
        muted: "#5C6362",
        border: "#E2DED5",
        ink: "#172221",
        // Semantic Status
        status: {
          approved: "#0F766E",
          pending: "#C27D2C",
          rejected: "#B84A39",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 250ms ease-out forwards",
        "slide-up": "slide-up 250ms ease-out forwards",
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(23, 34, 33, 0.04), 0 4px 12px -2px rgba(23, 34, 33, 0.04)",
        elevated: "0 8px 24px -4px rgba(23, 34, 33, 0.08), 0 2px 6px -1px rgba(23, 34, 33, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
