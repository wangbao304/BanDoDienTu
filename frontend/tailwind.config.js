import colors from 'tailwindcss/colors'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // Màu chủ đạo của cả site. Muốn đổi theme chỉ cần sửa dòng này (vd: colors.emerald).
      colors: {
        primary: colors.blue,
      },
      screens: {
        'xs': '375px',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      keyframes: {
        slideUp: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          from: { opacity: '0', transform: 'translateX(-30px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) scale(1)' },
          '50%': { transform: 'translateY(-6px) scale(1.03)' },
        },
        growUp: {
          from: { transform: 'scaleY(0)', transformOrigin: 'bottom' },
          to: { transform: 'scaleY(1)', transformOrigin: 'bottom' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        orbPulse: {
          '0%, 100%': { boxShadow: '0 8px 24px rgba(37,99,235,0.3)' },
          '50%': { boxShadow: '0 12px 40px rgba(37,99,235,0.6), 0 0 0 8px rgba(37,99,235,0.08)' },
        },
        countUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          from: { opacity: '0', transform: 'translateX(20px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        barGrow: {
          from: { height: '0px' },
          to: { height: 'var(--bar-h)' },
        },
      },
      animation: {
        'slide-up': 'slideUp 0.6s ease-out both',
        'slide-in-left': 'slideInLeft 0.8s ease-out both',
        'slide-in-right': 'slideInRight 0.6s ease-out both',
        'fade-in': 'fadeIn 0.8s ease-out both',
        'scale-in': 'scaleIn 0.5s ease-out both',
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'floatSlow 4s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'grow-up': 'growUp 0.6s cubic-bezier(0.34,1.56,0.64,1) both',
        'shimmer': 'shimmer 2s linear infinite',
        'orb-pulse': 'orbPulse 2.5s ease-in-out infinite',
        'count-up': 'countUp 0.5s ease-out both',
      },
    },
  },
  plugins: [],
}
