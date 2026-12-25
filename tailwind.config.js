/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#a860b9',
          hover: '#864d94',
          light: '#f6eff8',
          soft: '#f2e7f5',
          border: '#e4cee9',
          tint: '#fbebff',
          'hover-bg': '#fcefff',
          accent: '#c79bd4',
        },
        rust: {
          DEFAULT: '#a75707',
          dot: '#e07000',
          tint: '#fff6ed',
          border: '#f6eee6',
        },
        ink: {
          DEFAULT: '#192839',
          body: '#323232',
          secondary: '#545454',
          muted: '#6b6e78',
          faint: '#777777',
          footer: '#0a0d12',
        },
        surface: {
          1: '#fafafa',
          2: '#f9fafb',
          3: '#f2f2f2',
        },
        status: {
          valid: '#1f8a5b',
          'valid-bg': '#ecfdf3',
          'valid-border': '#abefc6',
          warn: '#b26b00',
          'warn-bg': '#fff6ed',
          'warn-border': '#fed7aa',
          invalid: '#b42318',
          'invalid-bg': '#fef3f2',
          'invalid-border': '#fecdca',
          info: '#3563c9',
          'info-bg': '#eff4ff',
          'info-border': '#c7d7fe',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 2px 20px 0 rgba(0, 0, 0, 0.04)',
        lifted: '0 8px 24px rgba(16, 24, 40, 0.08), 0 1px 2px rgba(16, 24, 40, 0.06)',
        popover: '0 8px 28px 0 rgba(16, 24, 40, 0.10)',
        'brand-ring': '0 0 0 3px #f2e7f5',
      },
      borderRadius: {
        control: '6px',
        field: '10px',
        card: '14px',
      },
    },
  },
  plugins: [],
};
