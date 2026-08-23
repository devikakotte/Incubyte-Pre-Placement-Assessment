/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2563EB', navy: '#0B1120', secondary: '#111827',
        card: '#172033', border: '#263449'
      },
      fontFamily: { sans: ['Inter','Poppins','Manrope','system-ui','sans-serif'] },
      boxShadow: { glow: '0 20px 60px rgba(37,99,235,.16)' }
    }
  },
  plugins: []
};
