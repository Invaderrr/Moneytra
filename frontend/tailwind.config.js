/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#18211d',
        muted: '#78817c',
        paper: '#f7f8f6',
        line: '#e9ece8',
        brand: { DEFAULT: '#34785b', dark: '#285e46', soft: '#e8f2eb' },
        coral: '#ef7966'
      },
      boxShadow: {
        card: '0 12px 35px rgba(30, 48, 37, .055)',
        float: '0 16px 42px rgba(34, 57, 43, .14)'
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] }
    }
  },
  plugins: []
};
