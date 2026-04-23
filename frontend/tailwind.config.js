/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        'heading-en': ['"Cormorant Garamond"', 'serif'],
        'heading-ko': ['"Noto Serif KR"', 'serif'],
        'body': ['"Noto Sans KR"', 'sans-serif'],
      },
      colors: {
        moo: {
          ivory: '#F5F0E8',
          milk: '#FAF7F2',
          gold: '#C4A46C',
          brown: '#5C4033',
          'brown-light': '#7A6655',
          sage: '#7A8B6F',
          ranch: '#4A5D44',
          'ranch-light': '#5E7356',
          'ivory-dark': '#E8E0D2',
          'gold-light': '#D4BC8E',
          'gold-muted': 'rgba(196, 164, 108, 0.15)',
          'sage-muted': 'rgba(122, 139, 111, 0.15)',
          'ranch-muted': 'rgba(74, 93, 68, 0.15)',
        },
      },
      borderRadius: {
        'moo': '16px',
        'moo-sm': '12px',
        'pill': '100px',
      },
      spacing: {
        'moo-sm': '24px',
        'moo-md': '40px',
        'moo-lg': '64px',
      },
    },
  },
  plugins: [],
};
