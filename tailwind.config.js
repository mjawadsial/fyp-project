export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gray: {
          50: '#F7FFF8',
          100: 'rgba(247,255,248,0.9)',
          200: 'rgba(247,255,248,0.8)',
          300: 'rgba(247,255,248,0.7)',
          400: 'rgba(247,255,248,0.6)',
          500: 'rgba(247,255,248,0.5)',
          600: 'rgba(247,255,248,0.4)',
          700: 'rgba(247,255,248,0.3)',
          800: 'rgba(14,18,15,0.88)',  // Surface
          900: '#050604',  // Main background
          950: '#030402',  // Deepest background
        },
        green: {
          50: '#F7FFF8',
          100: '#E8FFE8',
          200: '#D1FFD1',
          300: '#BAFFBA',
          400: '#A3FFA3',
          500: '#A8FF5A',  // Main accent
          600: '#C6FF7F',  // Accent-600
          700: '#8CEB3A',
          800: '#70D12A',
          900: '#54B71A',
          950: '#389D0A',
        },
        primary: {
          50: '#F7FFF8',
          100: '#E8FFE8',
          200: '#D1FFD1',
          300: '#BAFFBA',
          400: '#A3FFA3',
          500: '#A8FF5A',  // Main accent
          600: '#C6FF7F',
          700: '#8CEB3A',
          800: '#70D12A',
          900: '#54B71A',
          950: '#389D0A',
        },
        accent: {
          50: '#F7FFF8',
          100: '#E8FFE8',
          200: '#D1FFD1',
          300: '#BAFFBA',
          400: '#A3FFA3',
          500: '#A8FF5A',  // Main accent
          600: '#C6FF7F',
          700: '#8CEB3A',
          800: '#70D12A',
          900: '#54B71A',
          950: '#389D0A',
        },
        status: {
          red: '#ff386d',
          yellow: '#eab308',
          blue: '#3b82f6',
          green: '#A8FF5A',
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