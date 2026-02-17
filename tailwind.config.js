/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          0: '#050505',
          1: '#0A0A0B',
          2: '#111113',
          3: '#19191D',
          4: '#222228',
        },
        accent: {
          DEFAULT: '#00FFD1',
          dim: 'rgba(0, 255, 209, 0.12)',
          border: 'rgba(0, 255, 209, 0.2)',
          glow: 'rgba(0, 255, 209, 0.08)',
        },
        stroke: {
          DEFAULT: 'rgba(255, 255, 255, 0.07)',
          hover: 'rgba(255, 255, 255, 0.13)',
          focus: 'rgba(0, 255, 209, 0.35)',
        },
        txt: {
          1: '#F0F0F2',
          2: 'rgba(255, 255, 255, 0.55)',
          3: 'rgba(255, 255, 255, 0.3)',
          4: 'rgba(255, 255, 255, 0.15)',
        },
        danger: '#FF4545',
        success: '#00E676',
        warn: '#FFB800',
      },
      fontFamily: {
        display: ['"Outfit"', 'system-ui', 'sans-serif'],
        body: ['"General Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        '2xl': '14px',
        '3xl': '18px',
        '4xl': '24px',
      },
      boxShadow: {
        glow: '0 0 40px rgba(0, 255, 209, 0.06), 0 0 80px rgba(0, 255, 209, 0.03)',
        'glow-lg': '0 0 60px rgba(0, 255, 209, 0.1), 0 0 120px rgba(0, 255, 209, 0.05)',
        card: '0 1px 3px rgba(0,0,0,0.5), 0 8px 30px rgba(0,0,0,0.3)',
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out forwards',
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-in': 'slideIn 0.3s ease-out forwards',
        'float': 'float 8s ease-in-out infinite',
        'pulse-slow': 'pulse 4s ease-in-out infinite',
        'grid-move': 'gridMove 20s linear infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideIn: {
          from: { opacity: '0', transform: 'translateX(-12px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '33%': { transform: 'translateY(-12px) rotate(1deg)' },
          '66%': { transform: 'translateY(6px) rotate(-1deg)' },
        },
        gridMove: {
          '0%': { transform: 'translate(0, 0)' },
          '100%': { transform: 'translate(40px, 40px)' },
        },
      },
    },
  },
  plugins: [],
};
