/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0E14',
        surface: '#11161F',
        surface2: '#161D29',
        border: '#212935',
        text: {
          primary: '#E7ECF3',
          secondary: '#8C99AC',
          muted: '#566074',
        },
        accent: {
          DEFAULT: '#00D4B8',
          soft: '#0A2E2A',
        },
        warning: '#F5A623',
        critical: '#FF5470',
        healthy: '#34D399',
        info: '#5B8DEF',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -8px rgba(0,0,0,0.5)',
      },
      animation: {
        pulse_slow: 'pulse 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
