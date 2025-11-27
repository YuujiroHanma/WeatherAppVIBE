/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B0B0F",
        fog: "#F8FAFB",
        accent: "#1F8FEB",
        accentDark: "#0D5FA7",
        panel: "#FFFFFF",
      },
      fontSize: {
        hero: ["2.5rem", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        big: ["1.5rem", { lineHeight: "1.3" }],
        label: ["1.125rem", { lineHeight: "1.4", fontWeight: "600" }],
      },
      boxShadow: {
        panel: "0 18px 40px rgba(0,0,0,0.12)",
      },
    },
  },
  plugins: [],
}
