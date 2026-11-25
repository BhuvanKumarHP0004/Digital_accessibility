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
        paper: {
          DEFAULT: '#FBF7F0',
          dark: '#1E1A16',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          dark: '#28231D',
          hover: '#F7F1E6',
        },
        ink: {
          DEFAULT: '#2B2118',
          muted: '#5E5143',
          light: '#8C7A68',
          dark: '#F5EFE6',
        },
        peepal: {
          50: '#F0F7F4',
          100: '#D9ECE4',
          500: '#1F5F4A',
          600: '#174B3A',
          700: '#10352A',
        },
        marigold: {
          DEFAULT: '#B45309',
          light: '#FDE68A',
          hover: '#92400E',
        },
        terracotta: {
          DEFAULT: '#A8432A',
          light: '#FEE2E2',
          hover: '#873520',
        },
        softfill: {
          DEFAULT: '#F1E7D6',
          dark: '#342D26',
        },
        borderfriendly: {
          DEFAULT: '#E3D7C5',
          dark: '#453B32',
        }
      },
      fontFamily: {
        fraunces: ['"Fraunces"', 'serif'],
        atkinson: ['"Atkinson Hyperlegible"', 'sans-serif'],
        kannada: ['"Noto Sans Kannada"', 'sans-serif'],
        devanagari: ['"Noto Sans Devanagari"', 'sans-serif'],
      },
      borderRadius: {
        'friendly': '14px',
        'friendly-lg': '18px',
        'friendly-xl': '24px',
      },
      boxShadow: {
        'warm': '0 4px 14px -2px rgba(43, 33, 24, 0.08), 0 2px 6px -1px rgba(43, 33, 24, 0.04)',
        'warm-hover': '0 8px 24px -4px rgba(43, 33, 24, 0.12), 0 4px 10px -2px rgba(43, 33, 24, 0.06)',
      }
    },
  },
  plugins: [],
}
