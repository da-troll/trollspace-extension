/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{ts,tsx,html}", "./*.html"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0f1115",
          soft: "#1a1d24",
          card: "#1F232D",
          border: "#2E3440",
        },
        brand: {
          DEFAULT: "#8b5cf6",
          hover: "#7c3aed",
          muted: "#a78bfa33",
        },
        fg: {
          DEFAULT: "#e5e7eb",
          muted: "#9ca3af",
          subtle: "#6b7280",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Inter",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};
