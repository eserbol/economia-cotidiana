// Pasa los dibujos de las baldosas a PNG, para usarlos como textura en Blender.
import { createRequire } from 'node:module'
import { createServer } from 'vite'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
const { chromium } = createRequire(import.meta.url)('playwright')
const v = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { Baldosa } = await v.ssrLoadModule('/src/componentes/Baldosa.tsx')
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 512, height: 512 } })
for (let i = 0; i < 6; i++) { await p.setContent(`<style>body{margin:0}svg{display:block;width:512px;height:512px}</style>${renderToString(createElement(Baldosa, { tipo: i }))}`); await p.screenshot({ path: `arte/texturas/${i}.png` }) }
await b.close(); await v.close()
