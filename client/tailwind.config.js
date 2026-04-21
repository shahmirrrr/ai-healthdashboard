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
        primary: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7c3aed',
          800: '#6d28d9',
          900: '#5b21b6',
        },
        secondary: {
          500: '#3b82f6',
          600: '#2563eb',
        },
        accent: {
          pink: '#ec4899',
          orange: '#f97316',
          green: '#10b981',
          cyan: '#06b6d4',
          yellow: '#eab308',
        },
        dark: {
          900: '#0a0a0f',
          800: '#13131f',
          700: '#1a1a2e',
          600: '#1e1e35',
          500: '#252540',
          400: '#2d2d50',
          300: '#3a3a65',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'hero-gradient': 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(59,130,246,0.1) 100%)',
        'purple-gradient': 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
        'blue-gradient': 'linear-gradient(135deg, #3B82F6 0%, #06B6D4 100%)',
        'pink-gradient': 'linear-gradient(135deg, #EC4899 0%, #F97316 100%)',
        'green-gradient': 'linear-gradient(135deg, #10B981 0%, #34D399 100%)',
        'orange-gradient': 'linear-gradient(135deg, #F97316 0%, #EAB308 100%)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 8s linear infinite',
        'bounce-slow': 'bounce 3s infinite',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      },
      boxShadow: {
        'glow': '0 0 20px rgba(139,92,246,0.4)',
        'glow-blue': '0 0 20px rgba(59,130,246,0.4)',
        'glow-pink': '0 0 20px rgba(236,72,153,0.4)',
        'glow-green': '0 0 20px rgba(16,185,129,0.4)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        'card': '0 4px 24px rgba(0,0,0,0.15)',
        'card-dark': '0 4px 24px rgba(0,0,0,0.5)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
