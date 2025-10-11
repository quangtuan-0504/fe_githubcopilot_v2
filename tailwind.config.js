/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'gpt-dark-main': '#343541',
        'gpt-dark-sidebar': '#202123',
        'gpt-dark-light': '#40414F',
        'gpt-gray': '#8E8EA0',
        'gpt-white': '#ECECF1',
      },
    },
  },
  plugins: [],
}
