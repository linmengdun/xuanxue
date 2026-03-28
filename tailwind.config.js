/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#0b0f1a',
          primary: '#00E5FF',
          secondary: '#7C3AED',
          accent: '#22D3EE'
        }
      }
    },
  },
  plugins: [],
}
