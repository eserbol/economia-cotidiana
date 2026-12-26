import type { Paso } from '../calculo/plan'

/** Pinta el plan en una imagen, para guardarla en el móvil. No sale del navegador. */
export async function guardarPlan(pasos: Paso[], cabecera: string) {
  await document.fonts?.ready
  const W = 1080, M = 80
  const c = document.createElement('canvas')
  const x = c.getContext('2d')!
  const parte = (t: string, letra: string, ancho: number) => {
    x.font = letra
    const l: string[] = []
    let linea = ''
    for (const p of t.split(' ')) { const n = linea ? `${linea} ${p}` : p; if (x.measureText(n).width > ancho && linea) { l.push(linea); linea = p } else linea = n }
    return [...l, linea]
  }
  const T = '800 50px "Red Hat Display Variable"', D = '400 36px "Red Hat Text Variable"'
  const bloques = pasos.map((p) => ({ t: parte(p.titulo, T, W - M * 2 - 130), d: parte(p.detalle, D, W - M * 2 - 130) }))
  const cab = parte(cabecera, D, W - M * 2)
  const alto = 330 + cab.length * 46 + bloques.reduce((s, b) => s + b.t.length * 56 + b.d.length * 48 + 70, 0)
  c.width = W; c.height = alto
  x.fillStyle = '#eef5f1'; x.fillRect(0, 0, W, alto)
  x.fillStyle = '#14332c'; x.textBaseline = 'top'
  x.font = '800 78px "Red Hat Display Variable"'; x.fillText('Plan de esta semana', M, 70)
  x.font = D; cab.forEach((l, i) => x.fillText(l, M, 172 + i * 46))
  let y = 220 + cab.length * 46
  bloques.forEach((b, i) => {
    x.strokeStyle = '#14332c'; x.lineWidth = 2; x.fillStyle = '#ffffff'
    x.beginPath(); x.rect(M, y, 92, 92); x.fill(); x.stroke()
    x.fillStyle = '#14332c'; x.font = '800 60px "Red Hat Display Variable"'; x.textAlign = 'center'; x.fillText(String(i + 1), M + 46, y + 18); x.textAlign = 'left'
    x.font = T; for (const l of b.t) { x.fillText(l, M + 130, y); y += 56 }
    x.font = D; y += 6; for (const l of b.d) { x.fillText(l, M + 130, y); y += 48 }
    y += 64
  })
  x.font = '600 30px "Red Hat Text Variable"'; x.fillText('Economía Cotidiana · Emilio', M, alto - 70)
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'))
  if (!blob) throw new Error('sin imagen')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = 'plan-de-esta-semana.png'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
