import plugin from 'tailwindcss/plugin'

// Theme colours live in CSS variables (src/index.css) so one set of classes serves both themes.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // `white` is the foreground: white in dark mode, dark pine ink in light mode, so every
        // text-white, border-white/10 and bg-white/5 follows the theme.
        white: token('fg'),
        page: { DEFAULT: token('page'), 2: token('page-2'), 3: token('page-3') },
        panel: token('panel'),
        accent: { DEFAULT: token('accent'), soft: token('accent-soft'), hi: token('accent-hi') },
      },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      // `light:` for the few one-off tweaks the tokens don't cover.
      addVariant('light', 'html[data-theme="light"] &')
      // `roomy:` for tablets and desktops with height to spare; phones and short laptop windows keep the tighter layout.
      addVariant('roomy', '@media (min-width: 640px) and (min-height: 721px)')
    }),
  ],
}
