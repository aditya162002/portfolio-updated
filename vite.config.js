import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// The site is one static page, public/site/index.html, served untouched by Vite: at "/" in dev,
// and copied to dist/index.html on build. The 3D studio stays at /studio/.
const EMPTY = 'virtual:empty'

function studioHome() {
  let outDir, building
  const home = (server) => {
    server.middlewares.use((req, _res, next) => {
      const [path, query] = (req.url || '').split('?')
      if (path === '/' || path === '/index.html') req.url = '/site/index.html' + (query ? '?' + query : '')
      else if (path === '/studio' || path === '/studio/') req.url = '/studio/index.html' + (query ? '?' + query : '')
      next()
    })
  }
  return {
    name: 'studio-home',
    configResolved(c) { outDir = resolve(c.root, c.build.outDir); building = c.command === 'build' },
    configureServer: home,
    configurePreviewServer: home,
    resolveId: (id) => (id === EMPTY ? id : null),
    load: (id) => (id === EMPTY ? 'export {}' : null),
    generateBundle(_o, bundle) { for (const f of Object.keys(bundle)) delete bundle[f] },
    closeBundle() { if (building) copyFileSync(resolve(outDir, 'site/index.html'), resolve(outDir, 'index.html')) },
  }
}

export default defineConfig({
  plugins: [studioHome()],
  build: { rollupOptions: { input: EMPTY } },
})
