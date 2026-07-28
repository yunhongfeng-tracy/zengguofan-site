/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["selector", "[data-theme='dark']"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        /* design.md §2 色彩 token（CSS 变量，随 data-theme 切换） */
        paper: 'var(--paper)',
        'paper-2': 'var(--paper-2)',
        'paper-3': 'var(--paper-3)',
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        'ink-3': 'var(--ink-3)',
        cinnabar: 'var(--cinnabar)',
        'cinnabar-hi': 'var(--cinnabar-hi)',
        teal: 'var(--teal)',
        'teal-soft': 'var(--teal-soft)',
        gold: 'var(--gold)',
        'gold-deep': 'var(--gold-deep)',
        line: 'var(--line)',
        'line-strong': 'var(--line-strong)',
        /* shadcn/ui 语义色 */
        border: "hsl(var(--border) / 0.14)",
        input: "hsl(var(--input) / 0.2)",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Source Han Serif SC"', '"Source Han Serif CN"', 'STSong', '"Songti SC"', 'SimSun', 'serif'],
        sans: ['"Noto Sans SC"', '-apple-system', '"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', 'sans-serif'],
      },
      borderRadius: {
        card: '6px',
        tag: '3px',
        seal: '2px',
      },
      transitionTimingFunction: {
        /* design.md §5.1 缓动 */
        'enter': 'cubic-bezier(.22,.61,.36,1)',
        'exit': 'cubic-bezier(.55,.06,.68,.19)',
        'time-flow': 'cubic-bezier(.65,.05,.36,1)',
      },
      maxWidth: {
        page: '1200px',
        reading: '720px',
        map: '1440px',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
