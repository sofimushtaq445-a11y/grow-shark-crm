/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "#1976D2", foreground: "#FFFFFF", light: "#42A5F5", dark: "#1565C0" },
        secondary: { DEFAULT: "#00897B", foreground: "#FFFFFF" },
        success: "#43A047",
        warning: "#FB8C00",
        danger: "#E53935",
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        surface: { DEFAULT: "hsl(var(--surface))", variant: "hsl(var(--surface-variant))" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "#1976D2",
      },
      borderRadius: { lg: "12px", md: "10px", sm: "8px" },
      fontFamily: { sans: ["Inter", "Roboto", "sans-serif"] },
      boxShadow: {
        "card": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        "card-hover": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
        "elevation-1": "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
        "elevation-2": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
        "elevation-3": "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
