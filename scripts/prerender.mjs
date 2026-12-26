// Escribe el HTML de cada página. Las que no necesitan JavaScript no lo cargan.
import { mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { pathToFileURL } from 'node:url'

const { pintar, PAGINAS, NO_ENCONTRADA } = await import(pathToFileURL('.ssr/entrada-servidor.js'))
const base = readFileSync('dist/index.html', 'utf8')
const sitio = (process.env.SITE_URL || process.env.CF_PAGES_URL || '').replace(/\/$/, '')
const indexar = process.env.INDEXAR === 'si'
if (!sitio) console.warn('Aviso: falta SITE_URL. Las imágenes para compartir necesitan la dirección final.')
const origen = sitio || 'http://localhost:8788'
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const letras = readdirSync('dist/assets').filter((f) => /sansita|asap/.test(f) && f.endsWith('.woff2'))

for (const p of [...PAGINAS, NO_ENCONTRADA]) {
  const url = origen + p.ruta, img = `${origen}/og/${p.archivo}.png`
  const cabeza = [
    `<title>${esc(p.titulo)}</title>`,
    `<meta name="description" content="${esc(p.descripcion)}" />`,
    `<link rel="canonical" href="${url}" />`,
    !indexar || p.borrador ? '<meta name="robots" content="noindex" />' : '',
    '<meta property="og:type" content="website" />', '<meta property="og:locale" content="es_ES" />', '<meta property="og:site_name" content="Economía Cotidiana" />',
    `<meta property="og:title" content="${esc(p.titulo)}" />`, `<meta property="og:description" content="${esc(p.descripcion)}" />`, `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`, '<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />', `<meta property="og:image:alt" content="${esc(p.cartel || p.titulo)}. Economía Cotidiana" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    ...letras.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`),
  ].filter(Boolean).join('\n    ')
  let html = base.replace('<!--cabeza-->', () => cabeza).replace('<!--cuerpo-->', () => pintar(p.ruta))
  if (!p.viva) html = html.replace(/\s*<script type="module"[^>]*><\/script>/g, '').replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
  const f = p.ruta.endsWith('.html') ? `dist${p.ruta}` : `dist${p.ruta}index.html`
  mkdirSync(dirname(f), { recursive: true })
  writeFileSync(f, html)
}
writeFileSync('dist/robots.txt', indexar ? `User-agent: *\nAllow: /\nSitemap: ${origen}/sitemap.xml\n` : 'User-agent: *\nAllow: /\n')
if (indexar) writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${PAGINAS.filter((p) => !p.borrador).map((p) => `<url><loc>${origen}${p.ruta}</loc></url>`).join('')}</urlset>\n`)
if (!process.env.CONSERVAR_SSR) rmSync('.ssr', { recursive: true, force: true })
console.log(`${PAGINAS.length + 1} páginas escritas`)
