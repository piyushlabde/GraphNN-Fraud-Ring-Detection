/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#050608",
          900: "#0a0c12",
          800: "#11131c",
          700: "#1a1d28",
          600: "#262a39",
        },
        brand: {
          cyan: "#5ad3e6",
          blue: "#3a7bf4",
          green: "#43d9a6",
          amber: "#f5b14a",
          red: "#ff5f6b",
          white: "#f5f7fa",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "ui-monospace", "monospace"],
        display: ["Inter", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        tightest: "-0.04em",
        tightest2: "-0.03em",
      },
      backdropBlur: {
        xs: "2px",
      },
      transitionTimingFunction: {
        apple: "cubic-bezier(0.22, 0.61, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
