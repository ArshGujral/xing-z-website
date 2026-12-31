import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Where the site lives. Link previews (WhatsApp, Google) need full addresses, written as %SITE% in the pages' <head>;
// change this one line if the site moves to its own domain.
const SITE = 'https://arshgujral.github.io/xing-z-website/'
const site = {
  name: 'xingz-site',
  // First, because Vite reads the pages' link addresses itself and stops at a placeholder.
  transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%SITE%', SITE) },
}

// The house typeface, fetched along with the page rather than after its stylesheet (the same file as in src/index.css).
const FONT = 'https://db.onlinewebfonts.com/t/08e020de1811ec4489f82d1247a42c09.woff2'

// What every page shares: the loading screen and the font's head start. The loading screen carries its own styles, and
// the stylesheet moves in behind it: in the <head> it would keep slow phones on a white page until it had loaded.
const shell = {
  name: 'xingz-shell',
  transformIndexHtml: (html) => {
    const styles = []
    const page = html.replace(/\n\s*(<link rel="stylesheet"[^>]*>)/g, (_, link) => (styles.push(link), ''))
    const loader = readFileSync(resolve(__dirname, 'src/loader/loader.html'), 'utf8').trimEnd()
    return {
      html: page.replace(/<body[^>]*>/, (body) => [body, loader, ...styles].join('\n')),
      tags: [
        { tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: FONT, crossorigin: '' }, injectTo: 'head' },
      ],
    }
  },
}

export default defineConfig({
  plugins: [react(), site, shell],
  // Relative URLs, so the build works from any subfolder (GitHub Pages serves it at /<repo-name>/).
  base: './',
  // The app's session folder is a virtualized path on Windows; don't follow it.
  resolve: { preserveSymlinks: true },
  // Three pages: the home page, the 3D configurator, and the admin panel for the catalogue.
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        configurator: resolve(__dirname, 'configurator.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
})
