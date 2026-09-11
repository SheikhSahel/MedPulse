import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'oklch(var(--color-primary) / <alpha-value>)',
        neutral: 'oklch(var(--color-neutral) / <alpha-value>)',
        success: 'oklch(var(--color-success) / <alpha-value>)',
        warning: 'oklch(var(--color-warning) / <alpha-value>)',
        danger: 'oklch(var(--color-danger) / <alpha-value>)',
        info: 'oklch(var(--color-info) / <alpha-value>)',
        surface: 'oklch(var(--color-surface) / <alpha-value>)',
        'surface-muted': 'oklch(var(--color-surface-muted) / <alpha-value>)',
        outline: 'oklch(var(--color-outline) / <alpha-value>)',
      },
    },
  },
  plugins: [],
};

export default config;
