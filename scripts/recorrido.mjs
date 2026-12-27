// Recorrido completo en el navegador, con correo simulado.
// Antes, en dos terminales: npm run correo-simulado  y  npm run build && npm run previa
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')
const U = process.env.URL_WEB || 'http://localhost:8788', C = 'http://127.0.0.1:9099'
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8')
const correos = () => fetch(C).then((r) => r.json())
const falla = (f) => fetch(`${C}/modo`, { method: 'POST', body: JSON.stringify({ falla: f }) })
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
let bien = 0, mal = 0
const abre = async (o = {}) => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', reducedMotion: 'reduce', ...o })
  const p = await c.newPage()
  p.errores = []
  p.on('pageerror', (e) => p.errores.push(e.message))
  p.on('console', (m) => m.type() === 'error' && !/50[02]/.test(m.text()) && p.errores.push(m.text()))
  p.setDefaultTimeout(8000)
  const va = p.goto.bind(p)
  p.goto = async (...a) => { const r = await va(...a); await despierta(p); return r }
  return p
}
const prueba = async (n, f, o) => {
  const p = await abre(o)
  try { await f(p); assert.deepEqual(p.errores, []); bien++; console.log('✓', n) } catch (e) { mal++; console.log('✗', n, '\n   ', e.message.split('\n').slice(0, 6).join('\n    ')) }
  await p.context().close()
}
const espera = async (f, v) => { for (let i = 0; i < 40; i++) { if ((await f()) === v) return; await new Promise((r) => setTimeout(r, 50)) } assert.equal(await f(), v) }
const enParalelo = []
// Una persona no puede escribir hasta que la página despierta; Playwright sí, así que aquí se espera.
const despierta = (p) => p.waitForFunction(() => !document.querySelector('[inert]'))
const ve = (p, t) => p.getByText(t).locator('visible=true').first().waitFor()
const rellena = async (p) => {
  await p.getByLabel('Tu nombre').fill('Ana Prueba'); await p.getByLabel('Tu teléfono').fill('600 11 22 33')
  await p.getByLabel('Por la tarde').check(); await p.getByLabel(/Quieres contarme/).fill('Mejor después de las seis.')
}

await falla(false)
enParalelo.push(prueba('portada: el monedero camina y se para en el día 24', async (p) => {
  await p.goto(U)
  const n = () => p.locator('.dia[data-puesta=si]').count()
  await p.locator('.tablero').scrollIntoViewIfNeeded(); await p.mouse.wheel(0, 250)
  await p.waitForFunction(() => { const k = document.querySelectorAll('.dia[data-puesta=si]').length; return k > 2 && k < 20 })
  await p.waitForFunction(() => document.querySelectorAll('.dia[data-puesta=si]').length === 24 && !document.querySelector('.invisible'), null, { timeout: 20000 })
  assert.equal(await n(), 24)
}, { reducedMotion: 'no-preference' }))

enParalelo.push(prueba('recorrido con el ejemplo: mes, ganar días, plan', async (p) => {
  await p.goto(U)
  await p.getByRole('link', { name: 'Ver mi mes' }).click()
  await p.getByRole('link', { name: 'Ver mi mes' }).click()
  await ve(p, 'Llegas al día 24.'); await ve(p, 'Te faltan 150 €.')
  await p.getByRole('link', { name: 'Ganar días' }).locator('visible=true').click()
  const luz = p.getByLabel('Revisar la luz y el gas: importe exacto')
  await luz.fill('60'); await ve(p, 'Ganas 2 días'); await ve(p, 'Te faltan 90 €.')
  await p.getByLabel('Pedir ayudas').count()
  await p.getByLabel('Ayuda: importe al mes').fill('90'); await ve(p, 'Ganas 6 días'); await ve(p, 'Llegas a fin de mes')
  await p.getByLabel('Ayuda: importe al mes').fill('')
  const s = p.getByLabel('Cancelar suscripciones: euros menos al mes'); await s.focus(); await p.keyboard.press('End')
  assert.equal(await s.inputValue(), '2500')
  await p.getByRole('link', { name: 'Ver mi plan' }).click()
  await espera(() => p.locator('ol > li.pieza').count(), 3)
  const pasos = await p.locator('ol > li.pieza').allInnerTexts(); assert.match(pasos[0], /casa/); assert.match(pasos[1], /luz/); assert.match(pasos[2], /Cancela/)
  const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Guardar como imagen' }).click()])
  assert.equal(d.suggestedFilename(), 'plan-de-esta-semana.png')
  if (process.env.DIR) { await d.saveAs(`${process.env.DIR}/plan-guardado.png`); await p.pdf({ path: `${process.env.DIR}/plan-impreso.pdf`, format: 'A4' }) }
}))

enParalelo.push(prueba('en blanco, «no lo sé», dos cobros, guardado y borrado', async (p) => {
  await p.goto(U + '/tu-mes/')
  await p.getByRole('button', { name: 'Empezar en blanco' }).click()
  await p.goto(U + '/tu-mes/#mes'); await ve(p, 'Aún no hay números')
  await p.goto(U + '/tu-mes/#casa')
  await p.getByLabel('Cobro 1: importe').fill('1.234,56')
  await p.getByRole('button', { name: '+ Añadir otro cobro' }).click()
  await p.getByLabel('Cobro 2: importe').fill('300')
  await p.getByLabel('No lo sé: Comida').check()
  await ve(p, 'Estimación. Cámbiala si quieres')
  const comida = p.getByLabel('Comida y limpieza', { exact: true })
  await espera(() => comida.inputValue(), '180')
  await p.getByRole('button', { name: 'Añadir: Menores' }).click()
  await espera(() => comida.inputValue(), '290')
  await comida.fill('250'); assert.equal(await p.getByLabel('No lo sé: Comida').isChecked(), false)
  await p.getByLabel('Agua', { exact: true }).fill('abc'); await ve(p, 'Solo números')
  await p.reload(); await p.locator('main [inert]').waitFor({ state: 'detached' })
  assert.equal(await p.getByLabel('Cobro 1: importe').inputValue(), '1.234,56')
  await p.goto(U + '/tu-mes/#mes'); await ve(p, 'Llegas a fin de mes'); await ve(p, '1.534,56 €')
  await p.getByRole('button', { name: 'Borrar mis datos' }).click(); await p.getByRole('button', { name: 'Sí, borrar' }).click()
  await ve(p, 'Borrado.')
  assert.equal(await p.evaluate(() => localStorage.length + sessionStorage.length), 0)
}))

enParalelo.push(prueba('solo con teclado: saltar al contenido, mover una ficha y verlo', async (p) => {
  await p.goto(U + '/tu-mes/#dias'); await p.waitForLoadState('networkidle')
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Ir al contenido')
  await p.keyboard.press('Enter'); await espera(() => p.evaluate(() => document.activeElement.id), 'contenido')
  for (let i = 0; i < 12 && !(await p.evaluate(() => document.activeElement.type === 'range')); i++) await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'solid')
  await p.keyboard.press('End'); await ve(p, 'Ganas 3 días')
}))
enParalelo.push(prueba('portada en 3D: baja, coloca las baldosas y el botón sigue ahí', async (p) => {
  await p.goto(U + '/?3d=si'); await p.waitForSelector('.portada-3d', { timeout: 30000 })
  assert.equal(await p.locator('.portada').getAttribute('data-acto'), '0')
  await p.evaluate(() => scrollTo(0, 330)); await espera(() => p.locator('.portada').getAttribute('data-acto'), '1')
  await p.evaluate(() => scrollTo(0, 1000)); await espera(() => p.locator('.portada').getAttribute('data-acto'), '2')
  const c = await p.locator('.portada .boton').boundingBox(); assert.ok(c.y > 0 && c.y < 800)
  await p.locator('.portada .boton').click(); await p.getByRole('heading', { name: 'Tu casa' }).waitFor()
}, { viewport: { width: 1440, height: 810 }, reducedMotion: 'no-preference' }))
for (const [n, o] of [['móvil', { reducedMotion: 'no-preference' }], ['movimiento reducido', { viewport: { width: 1440, height: 810 } }]]) enParalelo.push(prueba(`portada sin 3D: ${n} se queda con la foto y no descarga nada más`, async (p) => {
  const pedido = []; p.on('request', (r) => /fondo|malla/.test(r.url()) && pedido.push(r.url()))
  await p.goto(U); await p.waitForTimeout(3500)
  assert.deepEqual(pedido, []); assert.equal(await p.locator('.portada-3d').count(), 0)
}, o))
enParalelo.push(prueba('ingresos 0 y fijos mayores que los ingresos', async (p) => {
  await p.goto(U + '/tu-mes/')
  await p.getByLabel('Cobro 1: importe').fill('0'); await p.goto(U + '/tu-mes/#mes'); await ve(p, 'Este mes no entra dinero')
  await p.goto(U + '/tu-mes/#casa'); await p.getByLabel('Cobro 1: importe').fill('500'); await p.goto(U + '/tu-mes/#mes')
  await ve(p, 'El dinero se va el mismo día que entra')
}))

enParalelo.push(prueba('situación grave: la ayuda va antes que la llamada', async (p) => {
  await p.goto(U + '/tu-mes/#llamada'); assert.equal(await p.getByRole('heading', { name: 'Primero, ayuda gratuita' }).count(), 0)
  await p.goto(U + '/tu-mes/#casa'); await p.getByLabel(/recibo sin pagar/).check()
  await p.goto(U + '/tu-mes/#llamada')
  const y = async (l) => (await l.boundingBox()).y
  assert.ok(await y(p.getByRole('heading', { name: 'Ingreso Mínimo Vital' })) < await y(p.getByRole('form')))
  for (const t of ['Servicios sociales de tu ayuntamiento', 'Bono social eléctrico', 'Ley de Segunda Oportunidad']) await p.getByRole('heading', { name: t }).waitFor()
}))

await prueba('formulario: casillas sin marcar, errores y envío correcto sin adjuntar', async (p) => {
  await p.goto(U + '/tu-mes/'); await p.getByLabel('Cobro 1: importe').fill('1400'); await p.goto(U + '/tu-mes/#llamada')
  assert.equal(await p.locator('input[type=checkbox]:checked').count(), 0)
  await p.getByRole('button', { name: 'Pedir mi sesión gratis' }).click()
  await ve(p, 'Escribe tu nombre.'); await ve(p, 'Marca esta casilla')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'nombre')
  await rellena(p); await p.getByLabel(/He leído/).check(); await p.waitForTimeout(3100)
  const antes = (await correos()).length
  await p.getByRole('button', { name: 'Pedir mi sesión gratis' }).click()
  await ve(p, 'Hecho, Ana Prueba.')
  const c = await correos(); assert.equal(c.length, antes + 1)
  assert.match(c.at(-1).text, /600112233[\s\S]*tarde[\s\S]*después de las seis[\s\S]*no adjuntarlo/)
})

await prueba('formulario: adjuntar el resultado si se marca', async (p) => {
  await p.goto(U + '/tu-mes/'); await p.getByLabel('Cobro 1: importe').fill('1400'); await p.goto(U + '/primera-sesion/')
  await rellena(p); await p.getByLabel(/Adjuntar mi resultado/).check(); await p.getByLabel(/He leído/).check(); await p.waitForTimeout(3100)
  await p.getByRole('button', { name: 'Pedir mi sesión gratis' }).click(); await ve(p, 'Hecho')
  assert.match((await correos()).at(-1).text, /Llegas al día 20\. Te faltan 250/)
})

await falla(true)
await prueba('formulario: si el correo falla, avisa y conserva lo escrito; luego sale', async (p) => {
  await p.goto(U + '/primera-sesion/'); await rellena(p); await p.getByLabel(/He leído/).check(); await p.waitForTimeout(3100)
  const boton = p.getByRole('button', { name: 'Pedir mi sesión gratis' })
  await boton.click(); await ve(p, 'No hemos podido enviar')
  assert.equal(await p.getByLabel('Tu nombre').inputValue(), 'Ana Prueba'); assert.equal(await p.getByLabel(/He leído/).isChecked(), true)
  if (process.env.DIR) await p.screenshot({ path: `${process.env.DIR}/formulario-fallo-390.png`, fullPage: true })
  await p.context().setOffline(true); await boton.click(); await ve(p, 'No hay conexión'); await p.context().setOffline(false)
  p.errores.length = 0
  await p.reload(); await p.locator('form[inert]').waitFor({ state: 'detached' }); assert.equal(await p.getByLabel(/Quieres contarme/).inputValue(), 'Mejor después de las seis.')
  assert.equal(await p.getByLabel(/He leído/).isChecked(), false)
  await falla(false); await p.getByLabel(/He leído/).check(); await p.waitForTimeout(3100); await boton.click(); await ve(p, 'Hecho')
  if (process.env.DIR) await p.screenshot({ path: `${process.env.DIR}/formulario-enviado-390.png`, fullPage: true })
}, { deviceScaleFactor: 2 })

const rutas = ['/', '/tu-mes/', '/tu-mes/#mes', '/tu-mes/#dias', '/tu-mes/#plan', '/tu-mes/#llamada', '/como-trabajo/', '/quien-soy/', '/preguntas/', '/ayudas/', '/primera-sesion/', '/aviso-legal/', '/privacidad/', '/cookies/']
for (const width of [320, 1440]) enParalelo.push(prueba(`accesibilidad automática (axe, WCAG 2.2 AA) y sin desbordes a ${width} px`, async (p) => {
  for (const r of rutas) {
    await p.goto(U + r); await p.reload({ waitUntil: 'networkidle' })
    const x = await p.evaluate(() => ({ ancho: document.documentElement.scrollWidth, h1: document.querySelectorAll('h1').length }))
    assert.ok(x.ancho <= width, `${r} mide ${x.ancho}`); assert.equal(x.h1, 1, `${r} h1`)
    await p.evaluate(axe)
    const v = await p.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }))
    assert.deepEqual(v.violations.map((i) => `${r} ${i.id}: ${i.nodes.slice(0, 3).map((n) => n.target + ' ' + (n.any[0]?.message ?? '')).join(' | ')}`), [])
  }
}, { viewport: { width, height: 800 } }))

enParalelo.push(prueba('metadatos únicos y páginas fijas sin JavaScript', async () => {
  const vistos = new Set()
  for (const r of rutas.filter((x) => !x.includes('#'))) {
    const h = await fetch(U + r).then((x) => x.text())
    const t = h.match(/<title>(.*?)</)[1], img = h.match(/og:image" content="(.*?)"/)[1]
    assert.ok(!vistos.has(t) && !vistos.has(img)); vistos.add(t).add(img)
    assert.match(h, /name="description" content=".{30,}"/)
    assert.equal((await fetch(U + new URL(img).pathname)).headers.get('content-type'), 'image/png')
    assert.equal(/<script/.test(h), ['/', '/tu-mes/', '/primera-sesion/'].includes(r))
    assert.doesNotMatch(h, /asesor financiero|revolving|reunifica|ej[eé]rcito/i)
  }
}))
await Promise.all(enParalelo)
await b.close()
console.log(`\n${bien} bien, ${mal} mal`)
process.exit(mal ? 1 : 0)
