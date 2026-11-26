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
        canvas: '#FBF7F0',
        warm: {
          DEFAULT: '#E3D7C5',
          light: '#F5F0E8',
        },
        spruce: {
          DEFAULT: '#0D7377',
          light: '#F0FDFA',
        },
        saffron: {
          DEFAULT: '#B45309',
          light: '#FEF3C7',
          hover: '#92400E',
        },
        teal: {
          50: '#F0FDFA',
          100: '#CCFBF1',
          500: '#0D7377',
          600: '#0A5C5F',
          700: '#074547',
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
          50: '#F0FDFA',
          100: '#CCFBF1',
          500: '#0D7377',
          600: '#0A5C5F',
          700: '#074547',
        },
        marigold: {
          DEFAULT: '#B45309',
          light: '#FDE68A',
          hover: '#92400E',
        },
        terracotta: {
          DEFAULT: '#B91C1C',
          light: '#FEE2E2',
          hover: '#991B1B',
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
        jakarta: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        fraunces: ['"Fraunces"', 'Georgia', 'serif'],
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
