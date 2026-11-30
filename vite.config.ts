import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Forhåndslast fontene som brukes over bretten, så LCP blir raskere. */
function preloadFonts(patterns: RegExp[]): Plugin {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml(html, ctx) {
      const files = Object.keys(ctx.bundle ?? {}).filter((f) => patterns.some((p) => p.test(f)))
      return {
        html,
        tags: files.map((f) => ({
          tag: 'link',
          attrs: { rel: 'preload', href: `/${f}`, as: 'font', type: 'font/woff2', crossorigin: '' },
          injectTo: 'head' as const,
        })),
      }
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    preloadFonts([/caveat-latin-700-normal-.*\.woff2$/, /archivo-narrow-latin-700-normal-.*\.woff2$/, /archivo-narrow-latin-500-normal-.*\.woff2$/]),
  ],
})
