/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        whatsapp: {
          light: '#dcf8c6',
          dark: '#0b141a',
          green: 'var(--app-theme-color, #25D366)',
          darkgreen: 'var(--app-theme-color-dark, #128C7E)',
        }
      }
    },
  },
  plugins: [],
}
