// Genera public/og/*.png. Antes: CONSERVAR_SSR=1 npm run build
import { createRequire } from 'node:module'
import { readdirSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const { chromium } = createRequire(import.meta.url)('playwright')
const { cartel, PAGINAS } = await import(pathToFileURL('.ssr/entrada-servidor.js'))
const css = readdirSync('dist/assets').filter((f) => f.endsWith('.css')).map((f) => readFileSync(`dist/assets/${f}`, 'utf8')).join('\n')
  .replace(/url\((['"]?)\/assets\/([^)'"]+)\1\)/g, (_, _c, f) => `url(data:font/woff2;base64,${readFileSync(`dist/assets/${f}`).toString('base64')})`)
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1200, height: 630 } })
for (const x of PAGINAS) {
  const html = cartel(x).replace(/src="\/(img\/[^"]+)"/g, (_, f) => `src="data:image/webp;base64,${readFileSync(`public/${f}`).toString('base64')}"`)
  await p.setContent(`<style>${css}</style>${html}`, { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: `public/og/${x.archivo}.png` })
}
await b.close()
