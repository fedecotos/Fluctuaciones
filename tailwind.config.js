/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Tiempos Text"', '"Georgia"', 'serif'],
        mono: ['"Berkeley Mono"', '"Fira Code"', 'monospace'],
        display: ['"Tiempos Headline"', '"Georgia"', 'serif'],
      },
      colors: {
        // Anthropic palette
        sand: {
          50:  '#fdfcf9',
          100: '#f9f6ef',
          200: '#f0ead8',
          300: '#e6dcc2',
          400: '#d4c49a',
          500: '#bfa97a',
          600: '#a08a5a',
          700: '#7d6b43',
          800: '#5a4d30',
          900: '#3a3020',
        },
        clay: {
          50:  '#fdf8f5',
          100: '#f9ede4',
          200: '#f0d4bf',
          300: '#e4b591',
          400: '#d4906a',
          500: '#c26e47',
          600: '#a8522d',
          700: '#883d1e',
          800: '#652c13',
          900: '#421c0c',
        },
        slate: {
          50:  '#f7f7f6',
          100: '#edede9',
          200: '#d8d8d0',
          300: '#b8b8ad',
          400: '#94948a',
          500: '#74746a',
          600: '#5a5a52',
          700: '#44443e',
          800: '#2e2e2a',
          900: '#1a1a17',
        },
      },
    },
  },
  plugins: [],
}
