/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        rose: {
          dusty: '#A97E72',
          dustyHover: '#936A5F',
          muted: '#C8A094',
          promoStart: '#BA8E80',
          promoEnd: '#A67B6E',
        },
        blush: {
          DEFAULT: '#F0DDD7',
          soft: '#F6ECE8',
        },
        cream: {
          DEFAULT: '#FAF5F3',
          ivory: '#FDFBFB',
        },
        espresso: {
          DEFAULT: '#3E2D27',
          dark: '#2F211C',
        },
        charcoal: {
          DEFAULT: '#2E2522',
          muted: '#756863',
        },
        hairline: '#E8DBD6',
        gold: {
          warm: '#D9A441',
        },
        status: {
          sageBg: '#EBF2EC',
          sageText: '#3F6A49',
          amberBg: '#FBF3E4',
          amberText: '#9A6B16',
          redBg: '#F9EBEB',
          redText: '#A33D3A',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Lora', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 8px 30px rgba(62, 45, 39, 0.05)',
        cardHover: '0 14px 34px rgba(169, 126, 114, 0.14)',
      },
    },
  },
  plugins: [],
};
