/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#6C63FF',
        secondary: '#4ECDC4',
        background: '#F8F9FA',
        cardBg: '#FFFFFF',
        text: '#2D3436',
        textLight: '#636E72',
        success: '#00D2A0',
        letters: '#FF6B9D',
        numbers: '#4ECDC4',
        phonics: '#FFE66D',
        words: '#95E1D3',
        pastelPink: '#FFE5EC',
        pastelBlue: '#E0F4FF',
        pastelYellow: '#FFF9E6',
        pastelGreen: '#E8F8F5',
        error: '#E74C3C',
      },
      fontFamily: {
        'heading': ['System'],
        'body': ['System'],
      },
    },
  },
  plugins: [],
}
