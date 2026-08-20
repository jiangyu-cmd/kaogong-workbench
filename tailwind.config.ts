import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        page: '#f6f4f0',
        card: '#fdfbf7',
        nested: '#f8f5ef',
        border: '#ece8df',
        'border-input': '#ddd8cd',
        text: '#2c2925',
        'text-secondary': '#7a7469',
        'text-tertiary': '#a69e8f',
        accent: '#5a5248',
        'accent-muted': '#ede8df',
        'on-accent': '#fdfbf7',
        'module-1': '#6f8f6a',
        'module-2': '#5f7a99',
        'module-3': '#bd8a4e',
        'module-4': '#b5715a',
        'module-5': '#7d7195',
        danger: '#c25d4f',
        'danger-muted': '#f6ece9',
        drawer: '#2c2925',
        'drawer-top': '#37332d',
      },
      borderRadius: {
        control: '8px',
        tile: '12px',
        card: '16px',
        sheet: '22px',
      },
      fontFamily: {
        sans: ['-apple-system', 'PingFang SC', 'Microsoft YaHei', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
