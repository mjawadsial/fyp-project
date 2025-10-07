/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Modern dark theme with green accents
        gray: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',  // Card backgrounds
          900: '#0f172a',  // Main background
          950: '#020617',  // Deepest background
        },
        // Vibrant green accent system
        green: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        // Primary green gradient colors - softer
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#6ee7b7',  // Softer main green
          600: '#34d399',
          700: '#10b981',
          800: '#059669',
          900: '#047857',
          950: '#064e3b',
        },
        // Accent green for highlights - softer, less glaring
        accent: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#6ee7b7',  // Softer green
          600: '#34d399',
          700: '#10b981',
          800: '#059669',
          900: '#047857',
        },
        // Status colors
        status: {
          red: '#ef4444',
          yellow: '#eab308',
          blue: '#3b82f6',
          green: '#22c55e',
        }
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        '4xl': '2.5rem',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}