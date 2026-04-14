/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        ink: { DEFAULT: '#0f0e0d', soft: '#1c1a18', muted: '#3a3733' },
        parchment: { DEFAULT: '#f5f1ea', dark: '#e8e2d6', deeper: '#d4ccc0' },
        accent: '#c8382a',
        verdict: {
          trust: '#1a6b3c',
          suspicious: '#8b5a00',
          misleading: '#7a2020',
          deceptive: '#4a0808',
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease forwards',
        'stamp-in': 'stampIn 0.4s cubic-bezier(0.175,0.885,0.32,1.275) forwards',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        stampIn: {
          from: { opacity: '0', transform: 'scale(1.4) rotate(-8deg)' },
          to: { opacity: '1', transform: 'scale(1) rotate(-6deg)' },
        },
      },
    },
  },
  plugins: [],
}
