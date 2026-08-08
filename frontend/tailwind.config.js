/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff6ff",
          500: "#2563eb",
          600: "#1d4ed8",
          900: "#172554"
        },
        accent: {
          400: "#f59e0b",
          500: "#d97706"
        }
      },
      boxShadow: {
        panel: "0 24px 60px rgba(15, 23, 42, 0.22)"
      }
    }
  },
  plugins: []
};

