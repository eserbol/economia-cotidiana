// Capturas a 390, 768 y 1440 px. Antes: npm run build && npm run previa
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const U = process.env.URL_WEB || 'http://localhost:8788'
const dir = process.env.DIR || 'capturas', escala = Number(process.env.ESCALA || 2)
const filtro = process.argv[2] ? new RegExp(process.argv[2]) : /./
const vistas = [
  ['inicio', '/'], ['1-casa', '/tu-mes/'], ['2-mes', '/tu-mes/#mes'], ['3-gana-dias', '/tu-mes/#dias', 'medidas'], ['4-plan', '/tu-mes/#plan', 'medidas'],
  ['5-llamada', '/tu-mes/#llamada', 'medidas'], ['5-llamada-grave', '/tu-mes/#llamada', 'grave'], ['2-mes-grave', '/tu-mes/#mes', 'grave'],
  ['como-trabajo', '/como-trabajo/'], ['quien-soy', '/quien-soy/'], ['preguntas', '/preguntas/'], ['ayudas', '/ayudas/'], ['primera-sesion', '/primera-sesion/'],
  ['aviso-legal', '/aviso-legal/'], ['privacidad', '/privacidad/'], ['no-encontrada', '/nada/'],
].filter((v) => filtro.test(v[0]))
const p = (e, dia) => ({ cents: e * 100, dia, cada: 'mes', noLoSe: false })
const casa = (extra) => ({ adultos: 2, menores: 1, impago: false, esEjemplo: false, ingresos: [{ id: 'i1', cents: 150000, dia: 1 }],
  partidas: { vivienda: p(560, 1), luz: p(75, 8), agua: p(20, 12), comida: p(480, 1), transporte: p(90, 1), hijos: p(60, 10), movil: p(45, 15), suscripciones: p(25, 5), deudas: p(115, 5), otros: p(180, 1) }, ...extra })
const medidas = { menos: { luz: 1000, comida: 2500, suscripciones: 2500 }, dias: {}, ayuda: { cents: 0, dia: 10 } }
const datos = { medidas: { casa: casa(), medidas }, grave: { casa: casa({ impago: true, ingresos: [{ id: 'i1', cents: 98000, dia: 1 }] }), medidas: { menos: {}, dias: {}, ayuda: { cents: 0, dia: 10 } } } }
const b = await chromium.launch()
let fallos = 0
await Promise.all([390, 768, 1440].map(async (w) => {
  for (const [n, ruta, d] of vistas) {
    const c = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, deviceScaleFactor: escala, reducedMotion: 'reduce', locale: 'es-ES' })
    const q = await c.newPage()
    q.on('pageerror', (e) => { fallos++; console.log(n, w, 'ERROR', e.message) })
    q.on('console', (m) => { if (m.type() === 'error' && n !== 'no-encontrada') { fallos++; console.log(n, w, m.text()) } })
    if (d) await q.addInitScript((x) => localStorage.setItem('economia-cotidiana:v1', JSON.stringify(x)), datos[d])
    await q.goto(U + ruta, { waitUntil: 'networkidle' })
    await q.evaluate(() => document.fonts.ready)
    // Las imágenes de más abajo cargan al acercarse: se recorren antes de la foto.
    await q.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) } scrollTo(0, 0); await Promise.all([...document.images].filter((i) => i.offsetParent).map((i) => Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]))) })
    const ancho = await q.evaluate(() => document.documentElement.scrollWidth)
    if (ancho > w) { fallos++; console.log(n, w, 'se sale:', ancho) }
    await q.screenshot({ path: `${dir}/${n}-${w}.png`, fullPage: true })
    await c.close()
  }
}))
await b.close()
console.log(fallos ? `${fallos} problemas` : 'Capturas sin problemas')
