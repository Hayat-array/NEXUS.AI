/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#030712",
          card: "rgba(11, 15, 26, 0.65)",
          border: "rgba(255, 255, 255, 0.08)",
          primary: "#7c3aed",    // Purple
          secondary: "#06b6d4",  // Cyan
          accent: "#4f46e5",     // Indigo
          green: "#10b981",      // Success
        }
      },
      boxShadow: {
        "neon-cyan": "0 0 20px rgba(6, 182, 212, 0.15)",
        "neon-purple": "0 0 20px rgba(124, 58, 237, 0.15)",
        "neon-indigo": "0 0 20px rgba(79, 70, 229, 0.15)",
        "glass": "inset 0 1px 1px rgba(255, 255, 255, 0.05), 0 8px 32px rgba(0, 0, 0, 0.4)",
      },
      backdropBlur: {
        "cyber": "16px",
      }
    },
  },
  plugins: [],
};
