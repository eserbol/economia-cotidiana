import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FRANJAS } from '../contenido/franjas'
import { validar, type Errores } from '../servidor/validar'
import { CLAVE_BORRADOR, guardado } from '../estado'
import { Dibujo } from './Objetos'

const vacio = { nombre: '', telefono: '', franja: '', mensaje: '', privacidad: false, adjuntar: false }
type Campos = typeof vacio

export function Formulario({ resultado }: { resultado: string | null }) {
  const [v, pon] = useState<Campos>(vacio)
  const [errores, ponErrores] = useState<Errores>({})
  const [estado, ponEstado] = useState<'quieto' | 'enviando' | 'bien' | 'mal'>('quieto')
  const [aviso, ponAviso] = useState('')
  const [web, ponWeb] = useState('')
  const [listo, ponListo] = useState(false)
  const inicio = useRef(0)
  const caja = useRef<HTMLDivElement>(null)
  const forma = useRef<HTMLFormElement>(null)

  useEffect(() => {
    inicio.current = performance.now()
    ponListo(true)
    const b = guardado.lee(CLAVE_BORRADOR, 'sessionStorage')
    // Las casillas no se recuerdan: siempre salen sin marcar.
    if (b && typeof b === 'object') pon((x) => ({ ...x, nombre: String(b.nombre ?? ''), telefono: String(b.telefono ?? ''), franja: String(b.franja ?? ''), mensaje: String(b.mensaje ?? '') }))
  }, [])

  const cambia = (c: Partial<Campos>) => {
    const n = { ...v, ...c }
    pon(n)
    guardado.pon(CLAVE_BORRADOR, { nombre: n.nombre, telefono: n.telefono, franja: n.franja, mensaje: n.mensaje }, 'sessionStorage')
    const k = Object.keys(c)[0] as keyof Errores
    if (errores[k]) ponErrores(({ [k]: _fuera, ...resto }) => resto)
  }

  const falla = (texto: string, e: Errores = {}) => {
    ponErrores(e); ponAviso(texto); ponEstado('mal')
    const primero = Object.keys(e)[0]
    requestAnimationFrame(() => (primero ? forma.current?.querySelector<HTMLElement>(`[name="${primero}"]`) : caja.current)?.focus())
  }

  async function enviar(ev: FormEvent) {
    ev.preventDefault()
    if (estado === 'enviando') return
    const cuerpo = { ...v, resultado: v.adjuntar && resultado ? resultado : '', web, tardado: Math.round(performance.now() - inicio.current) }
    const { errores: e } = validar(cuerpo)
    if (Object.keys(e).length) return falla('Falta algún dato. Te lo marcamos abajo.', e)
    ponEstado('enviando'); ponAviso('')
    try {
      const r = await fetch('/api/contacto', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...cuerpo, adjuntar: undefined }), signal: AbortSignal.timeout?.(20_000),
      })
      const j: any = await r.json().catch(() => null)
      if (r.ok && j?.ok === true) {
        ponEstado('bien'); guardado.quita(CLAVE_BORRADOR, 'sessionStorage')
        requestAnimationFrame(() => caja.current?.focus())
        return
      }
      falla(j?.mensaje ?? 'No hemos podido enviar tu petición. Lo que has escrito sigue aquí. Prueba otra vez en un momento.', j?.errores ?? {})
    } catch {
      falla('No hay conexión o va muy lenta. Lo que has escrito sigue aquí. Prueba otra vez cuando tengas señal.')
    }
  }

  if (estado === 'bien')
    return (
      <div ref={caja} tabIndex={-1} role="status" className="pieza bg-verde! p-6 text-blanco">
        <Dibujo que="telefono" className="size-16" />
        <h3 className="mt-3 text-[1.7rem]">Hecho, {v.nombre.trim()}.</h3>
        <p className="mt-2">Emilio te llamará al <strong className="whitespace-nowrap">{v.telefono.trim()}</strong>. No tienes que preparar nada.</p>
      </div>
    )

  const error = (k: keyof Errores) => errores[k] && <p id={`e-${k}`} className="mt-1 font-semibold text-almagre">{errores[k]}</p>
  const attrs = (k: keyof Errores) => ({ name: k, 'aria-invalid': errores[k] ? true : undefined, 'aria-describedby': errores[k] ? `e-${k}` : undefined })

  return (
    <form ref={forma} onSubmit={enviar} noValidate inert={!listo} method="post" className="pieza p-5 sm:p-7" aria-label="Pedir la primera sesión gratuita">
      <div ref={caja} tabIndex={-1} role="alert" className={estado === 'mal' ? 'mb-5 rounded-lg border border-almagre bg-cal p-3 font-semibold' : ''}>{estado === 'mal' && aviso}</div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-bold" htmlFor="nombre">Tu nombre</label>
          <input id="nombre" className="campo" autoComplete="given-name" maxLength={80} value={v.nombre} onChange={(e) => cambia({ nombre: e.target.value })} {...attrs('nombre')} />
          {error('nombre')}
        </div>
        <div>
          <label className="mb-1 block font-bold" htmlFor="telefono">Tu teléfono</label>
          <input id="telefono" className="campo" type="tel" autoComplete="tel" maxLength={30} value={v.telefono} onChange={(e) => cambia({ telefono: e.target.value })} {...attrs('telefono')} />
          {error('telefono')}
        </div>
      </div>
      <fieldset className="mt-5" aria-describedby={errores.franja ? 'e-franja' : undefined}>
        <legend className="mb-1 font-bold">¿Cuándo te llamo?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {FRANJAS.map((f) => (
            <label key={f.id} className="flex min-h-12 items-center gap-2 rounded-lg border border-borde px-3 py-1.5 leading-tight has-checked:border-verde has-checked:bg-suave has-checked:font-semibold has-checked:ring-1 has-checked:ring-verde">
              <input type="radio" className="size-5 flex-none accent-verde" value={f.id} checked={v.franja === f.id} onChange={() => cambia({ franja: f.id })} name="franja" />{f.texto}
            </label>
          ))}
        </div>
        {error('franja')}
      </fieldset>
      <div className="mt-5">
        <label className="mb-1 block font-bold" htmlFor="mensaje">¿Quieres contarme algo? <span className="font-normal">(si te apetece)</span></label>
        <textarea id="mensaje" className="campo min-h-24" rows={3} maxLength={1000} value={v.mensaje} onChange={(e) => cambia({ mensaje: e.target.value })} {...attrs('mensaje')} />
        {error('mensaje')}
      </div>
      {/* Trampa para programas automáticos. Nadie la ve ni llega con el teclado. */}
      <div className="absolute -left-[999rem]" aria-hidden="true"><label>No rellenes esto<input tabIndex={-1} autoComplete="off" name="web" value={web} onChange={(e) => ponWeb(e.target.value)} /></label></div>
      {resultado && (
        <div className="mt-5">
          <label className="flex gap-3"><input type="checkbox" name="adjuntar" className="casilla" checked={v.adjuntar} onChange={(e) => cambia({ adjuntar: e.target.checked })} /><span>Adjuntar mi resultado para que Emilio lo vea antes de llamar. <span className="text-tinta2">Es opcional.</span></span></label>
          <details className="mt-1 ml-9"><summary className="enlace">Ver qué se enviaría</summary><pre className="mt-1 rounded-lg border border-linea bg-cal p-3 font-sans text-[.95rem] whitespace-pre-wrap">{resultado}</pre></details>
        </div>
      )}
      <div className="mt-5">
        <label className="flex gap-3"><input type="checkbox" className="casilla" checked={v.privacidad} onChange={(e) => cambia({ privacidad: e.target.checked })} {...attrs('privacidad')} /><span>He leído la <a href="/privacidad/" target="_blank">política de privacidad<span className="sr-only"> (se abre en otra pestaña)</span></a> y acepto que Emilio use estos datos para llamarme.</span></label>
        {error('privacidad')}
      </div>
      <button className="boton mt-6 w-full sm:w-auto" disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Pedir mi sesión gratis'}</button>
      <p className="mt-3 text-[1rem]">Es gratis y no te obliga a nada.</p>
      <noscript><p className="mt-3 font-bold">Para enviar el formulario hace falta activar JavaScript.</p></noscript>
    </form>
  )
}
