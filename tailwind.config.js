/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#10192B",
          light: "#1B2742",
          border: "#2A3A5C",
        },
        parchment: {
          DEFAULT: "#F7F4EC",
          dim: "#EDE8D9",
        },
        gold: {
          DEFAULT: "#C9A227",
          light: "#E0C25C",
          dim: "#8A7220",
        },
        slate: {
          DEFAULT: "#5C6B7A",
          light: "#8A97A3",
        },
        success: "#3F8F5F",
        alert: "#C0473D",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
