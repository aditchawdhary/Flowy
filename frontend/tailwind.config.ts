import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sidebar: '#1a1a2e',
        canvas: '#f0f0f0',
        accent: '#ff6d5a',
      },
    },
  },
  plugins: [],
};

export default config;
