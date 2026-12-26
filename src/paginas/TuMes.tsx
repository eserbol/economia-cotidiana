import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { euros, type Cents } from '../calculo/dinero'
import { alMes, estimar, PARTIDAS, type DefPartida, type PartidaId } from '../calculo/casa'
import { menosReal, RECORTABLES } from '../calculo/medidas'
import { planSemana } from '../calculo/plan'
import { resumenTexto, titular } from '../calculo/resumen'
import type { ResultadoMes } from '../calculo/mes'
import { CampoEuros, ElegirDia, ListaAyudas } from '../componentes/Comunes'
import { Formulario } from '../componentes/Formulario'
import { guardarPlan } from '../componentes/guardarPlan'
import { Dibujo, objetoDe } from '../componentes/Objetos'
import { MesEnLista, Tablero } from '../componentes/Tablero'
import { colorSemana } from '../componentes/Baldosa'
import { useCasa, type Estado } from '../estado'

const PASOS = [
  { id: 'casa', nombre: 'Tu casa' }, { id: 'mes', nombre: 'El mes' }, { id: 'dias', nombre: 'Gana días' },
  { id: 'plan', nombre: 'Tu plan' }, { id: 'llamada', nombre: 'Llamada' },
] as const

export function TuMes() {
  const e = useCasa()
  const [paso, ponPaso] = useState(0)
  const [viaje, ponViaje] = useState(0)
  const titulo = useRef<HTMLHeadingElement>(null)
  const mueveFoco = useRef(false)

  useEffect(() => {
    const lee = () => {
      const n = PASOS.findIndex((p) => p.id === location.hash.slice(1))
      // Otros enlaces internos («Ir al contenido») no cambian de paso.
      if (n >= 0) ponPaso(n)
      else if (!location.hash) ponPaso(0)
      return n >= 0
    }
    // El foco solo se mueve cuando alguien cambia de paso, no al entrar.
    const cambia = () => { mueveFoco.current = lee() }
    lee()
    addEventListener('hashchange', cambia)
    return () => removeEventListener('hashchange', cambia)
  }, [])

  useEffect(() => {
    if (paso === 1) ponViaje((v) => v + 1)
    if (!mueveFoco.current) return
    titulo.current?.focus({ preventScroll: true })
    scrollTo({ top: 0 })
  }, [paso])

  const P = [PasoCasa, PasoMes, PasoDias, PasoPlan, PasoLlamada][paso]
  return (
    <div className="marco pt-5 pb-14">
      <noscript><p className="mb-5 rounded-lg border-2 border-tinta bg-rosa p-3">Para mover el tablero hace falta activar JavaScript.</p></noscript>
      <nav aria-label="Pasos" className="no-papel mb-7">
        <ol className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {PASOS.map((p, i) => (
            <li key={p.id}>
              <a href={`#${p.id}`} aria-current={i === paso ? 'step' : undefined}
                className={`flex h-full min-h-14 flex-col items-center justify-center rounded-lg border-2 border-tinta px-0.5 py-1 text-center text-[.76rem] leading-tight text-tinta no-underline sm:flex-row sm:gap-2 sm:text-[1rem] ${i === paso ? 'border-b-[6px] bg-albero font-bold' : i < paso ? 'bg-cielo' : 'bg-blanco'}`}>
                <span className="font-rotulo text-[1.15rem]" aria-hidden="true">{i + 1}</span>{p.nombre}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {/* Hasta que la página despierta no se puede escribir: así nadie pierde lo que pone. */}
      <div inert={!e.listo} className={e.listo ? '' : 'opacity-60'}>
        <P e={e} titulo={titulo} viaje={viaje} otraVez={() => ponViaje((v) => v + 1)} />
        <Borrar e={e} />
      </div>
    </div>
  )
}

interface PropsPaso { e: Estado; titulo: React.RefObject<HTMLHeadingElement | null>; viaje: number; otraVez: () => void }

const Seguir = ({ a, children }: { a: string; children: ReactNode }) => <a href={`#${a}`} className="boton no-papel w-full sm:w-auto">{children}</a>

function AvisoEjemplo({ e }: { e: Estado }) {
  if (!e.casa.esEjemplo) return null
  return <p className="no-papel mb-4 rounded-lg border-2 border-tinta bg-cielo px-3 py-2">Estás viendo una familia inventada. <a href="#casa">Pon tus números</a>.</p>
}

/* ── 1. Tu casa ───────────────────────────── */

function Contador({ nombre, valor, min, alCambiar }: { nombre: string; valor: number; min: number; alCambiar: (n: number) => void }) {
  const b = 'grid size-12 flex-none place-items-center rounded-lg border-2 border-b-4 border-tinta bg-blanco text-[1.5rem] font-bold leading-none disabled:opacity-40'
  return (
    <div className="flex items-center justify-between gap-3 sm:justify-start" role="group" aria-label={nombre}>
      <span className="font-bold sm:w-28">{nombre}</span>
      <span className="flex items-center gap-2">
        <button type="button" className={b} disabled={valor <= min} onClick={() => alCambiar(valor - 1)} aria-label={`Quitar: ${nombre}`}>−</button>
        <output className="w-9 text-center font-rotulo text-[1.6rem]">{valor}</output>
        <button type="button" className={b} disabled={valor >= 9} onClick={() => alCambiar(valor + 1)} aria-label={`Añadir: ${nombre}`}>+</button>
      </span>
    </div>
  )
}

function Grupo({ titulo, color, children }: { titulo: string; color: string; children: ReactNode }) {
  return (
    <section className="pieza mt-6 overflow-hidden">
      <h2 className={`border-b-2 border-tinta px-4 py-2.5 text-[1.35rem] sm:px-6 ${color}`}>{titulo}</h2>
      <div className="px-4 sm:px-6">{children}</div>
    </section>
  )
}

function Fila({ d, e }: { d: DefPartida; e: Estado }) {
  const x = e.casa.partidas[d.id]
  const pon = (c: Partial<typeof x>) => e.cambia((k) => ({ ...k, partidas: { ...k.partidas, [d.id]: { ...k.partidas[d.id], ...c } } }))
  const semana = x.cada === 'semana' && !x.noLoSe
  return (
    <div className="grid grid-cols-[2.8rem_1fr] items-center gap-x-3 gap-y-2 border-b-2 border-cemento py-4 last:border-0 md:grid-cols-[3rem_1fr_25rem]">
      <Dibujo que={objetoDe[d.id]} className="size-11" />
      <div>
        <label htmlFor={`g-${d.id}`} className="leading-tight font-bold">{d.nombre}</label>
        {d.ayuda && <p id={`h-${d.id}`} className="text-[.95rem] leading-snug text-tinta2">{d.ayuda}</p>}
      </div>
      <div className="col-span-2 md:col-span-1">
        <div className="grid grid-cols-[1fr_1fr] gap-2">
          <CampoEuros id={`g-${d.id}`} describe={d.ayuda ? `h-${d.id}` : undefined} valor={x.noLoSe ? estimar(d.id, e.casa) : x.cents} alCambiar={(cents) => pon({ cents, noLoSe: false, ...(x.noLoSe ? { cada: 'mes' as const } : {}) })} />
          {d.tipo === 'fijo'
            ? <ElegirDia valor={x.dia} alCambiar={(dia) => pon({ dia })} etiqueta={`${d.nombre}: día en que se paga`} />
            : <select className="campo" aria-label={`${d.nombre}: cada cuánto`} value={semana ? 'semana' : 'mes'} onChange={(ev) => pon({ cada: ev.target.value as 'mes', ...(x.noLoSe ? { cents: estimar(d.id, e.casa), noLoSe: false } : {}) })}><option value="mes">Al mes</option><option value="semana">A la semana</option></select>}
        </div>
        <label className="mt-1 flex min-h-11 items-center gap-2.5">
          <input type="checkbox" className="casilla mt-0!" checked={x.noLoSe} onChange={(ev) => pon({ noLoSe: ev.target.checked, ...(ev.target.checked ? {} : { cents: null }) })} aria-label={`No lo sé: ${d.nombre}`} />
          <span>No lo sé</span>
          {x.noLoSe && <span className="marca">Estimación. Cámbiala si quieres</span>}
        </label>
      </div>
    </div>
  )
}

const filas = (ids: PartidaId[], e: Estado) => ids.map((id) => <Fila key={id} d={PARTIDAS.find((p) => p.id === id)!} e={e} />)

function PasoCasa({ e, titulo }: PropsPaso) {
  const { casa, cambia } = e
  const ingreso = (n: number, c: object) => cambia((k) => ({ ...k, ingresos: k.ingresos.map((i, m) => (m === n ? { ...i, ...c } : i)) }))
  const quita = (n: number) => cambia((k) => ({ ...k, ingresos: k.ingresos.filter((_, m) => m !== n) }))
  return (
    <div className="mx-auto max-w-[52rem]">
      <h1 ref={titulo} tabIndex={-1}>Tu casa</h1>
      <p className="mt-3 text-[1.1rem]">Vale con números a ojo. Lo que no sepas, marca «No lo sé».</p>
      {casa.esEjemplo && (
        <div className="mt-5 flex flex-col gap-3 rounded-xl border-2 border-tinta bg-cielo p-4 sm:flex-row sm:items-center sm:justify-between">
          <p>Hay una <strong>familia inventada</strong> puesta de ejemplo. Escribe encima o empieza en blanco.</p>
          <button type="button" className="boton boton-claro flex-none" onClick={() => e.borrar('vacia')}>Empezar en blanco</button>
        </div>
      )}
      <Grupo titulo="Quién vive y qué entra" color="bg-albero">
        <div className="grid gap-3 border-b-2 border-cemento py-4 sm:grid-cols-2">
          <Contador nombre="Adultos" valor={casa.adultos} min={1} alCambiar={(adultos) => cambia((k) => ({ ...k, adultos }))} />
          <Contador nombre="Menores" valor={casa.menores} min={0} alCambiar={(menores) => cambia((k) => ({ ...k, menores }))} />
        </div>
        {casa.ingresos.map((i, n) => (
          <fieldset key={i.id} className="border-b-2 border-cemento py-4">
            <legend className="sr-only">Cobro {n + 1}</legend>
            <div className="mb-2 flex items-center gap-3">
              <Dibujo que="sobre" className="size-11" />
              <div className="flex-1"><p className="leading-tight font-bold">{n === 0 ? 'Lo que entra al mes' : `Otro cobro`}</p>{n === 0 && <p className="text-[.95rem] leading-snug text-tinta2">Sueldo, paro, pensión, ayudas.</p>}</div>
              {casa.ingresos.length > 1 && <button type="button" className="enlace" onClick={() => quita(n)} aria-label={`Quitar el cobro ${n + 1}`}>Quitar</button>}
            </div>
            <div className="grid grid-cols-2 gap-2 md:ml-auto md:w-[25rem]">
              <CampoEuros etiqueta={`Cobro ${n + 1}: importe`} valor={i.cents} alCambiar={(cents) => ingreso(n, { cents })} />
              <ElegirDia etiqueta={`Cobro ${n + 1}: día en que llega`} valor={i.dia} alCambiar={(dia) => ingreso(n, { dia })} />
            </div>
          </fieldset>
        ))}
        {casa.ingresos.length < 4 && <button type="button" className="enlace my-2" onClick={() => cambia((k) => ({ ...k, ingresos: [...k.ingresos, { id: `i${Math.max(...k.ingresos.map((i) => Number(i.id.slice(1)))) + 1}`, cents: null, dia: 15 }] }))}>+ Añadir otro cobro</button>}
      </Grupo>
      <Grupo titulo="Lo primero" color="bg-rosa">{filas(['vivienda', 'luz', 'agua', 'comida'], e)}</Grupo>
      <Grupo titulo="El día a día" color="bg-cielo">{filas(['transporte', 'hijos', 'movil', 'suscripciones', 'deudas', 'otros'], e)}</Grupo>
      <label className="pieza mt-6 flex gap-3 p-4 sm:px-6"><input type="checkbox" className="casilla" checked={casa.impago} onChange={(ev) => cambia((k) => ({ ...k, impago: ev.target.checked }))} /><span><strong>Tenemos algún recibo sin pagar.</strong> <span className="block text-tinta2">Pasa mucho. Si lo marcas, te enseñamos ayuda gratuita.</span></span></label>
      <div className="mt-7"><Seguir a="mes">Ver mi mes</Seguir></div>
    </div>
  )
}

/* ── 2. El mes ────────────────────────────── */

function Resultado({ r, visible = true }: { r: ResultadoMes; visible?: boolean }) {
  const t = titular(r)
  return (
    <div className={visible ? '' : 'invisible'}>
      <p className="font-rotulo text-[clamp(2.1rem,8vw,3.4rem)] leading-[1.05] text-balance">{t.llegas}.</p>
      <p className="mt-1 text-[1.35rem] leading-snug font-semibold">{t.falta}.</p>
      {r.dias[0].dia !== 1 && r.diasCubiertos > 0 && r.diasCubiertos < 30 && <p className="mt-1">Son {r.diasCubiertos} días desde que cobras.</p>}
    </div>
  )
}

function AvisoAyuda({ e }: { e: Estado }) {
  if (!e.grave.grave) return null
  return (
    <aside className="mt-6 rounded-xl border-2 border-tinta bg-rosa p-4 sm:p-5">
      <h2 className="text-[1.4rem]">Primero, ayuda gratuita</h2>
      <p className="mt-2">{e.grave.esencialesSinCubrir ? `Para casa, luz, agua y comida faltan ${euros(e.grave.faltaEsencial)}. Eso no se arregla solo recortando.` : 'Con recibos sin pagar, lo mejor es pedir ayuda pronto.'} Hay ayudas públicas para esto y son un derecho.</p>
      <a className="enlace text-tinta" href="/ayudas/">Ver las ayudas</a>
    </aside>
  )
}

function PasoMes({ e, titulo, viaje, otraVez }: PropsPaso) {
  // Último viaje terminado. Mientras el monedero camina, el resultado espera.
  const [hecho, ponHecho] = useState(0)
  const llegado = hecho >= viaje
  const acaba = useCallback(() => ponHecho(viaje), [viaje])
  const t = titular(e.antes)
  return (
    <>
      <AvisoEjemplo e={e} />
      <h1 ref={titulo} tabIndex={-1} className="sr-only">El mes</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_19rem] lg:gap-9">
        <div className="lg:order-2">
          <Resultado r={e.antes} visible={llegado} />
          <p className="sr-only" role="status">{llegado ? `${t.llegas}. ${t.falta}.` : ''}</p>
          <div className="mt-3 flex flex-wrap gap-x-5">
            {llegado ? <button type="button" className="enlace" onClick={otraVez}>Ver el camino otra vez</button> : <button type="button" className="enlace" onClick={acaba}>Ir al resultado</button>}
          </div>
          <div className="mt-4 hidden lg:block"><Seguir a="dias">Ganar días</Seguir></div>
        </div>
        <div>
          <Tablero mes={e.antes} partida={llegado && viaje ? 0 : viaje} alAcabar={acaba} />
          <dl className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-lg border-2 border-tinta bg-blanco py-2"><dt>Entra</dt><dd className="font-rotulo text-[1.5rem]">{euros(e.antes.ingresos)}</dd></div>
            <div className="rounded-lg border-2 border-tinta bg-blanco py-2"><dt>Sale</dt><dd className="font-rotulo text-[1.5rem]">{euros(e.antes.gastos)}</dd></div>
          </dl>
          <MesEnLista mes={e.antes} />
        </div>
      </div>
      <AvisoAyuda e={e} />
      <div className="mt-6 lg:hidden"><Seguir a="dias">Ganar días</Seguir></div>
    </>
  )
}

/* ── 3. Gana días ─────────────────────────── */

const TEXTO: Partial<Record<PartidaId, [string, string]>> = {
  luz: ['Revisar la luz y el gas', 'Mira la potencia y la tarifa.'],
  comida: ['Planificar la compra', 'Una lista y las cenas de la semana.'],
  suscripciones: ['Cancelar suscripciones', 'Las que casi no usáis.'],
  movil: ['Revisar móvil e internet', 'Pregunta por una tarifa más baja.'],
  transporte: ['Moverse de otra forma', 'Algún trayecto andando, en bus o compartido.'],
  otros: ['Poner tope a lo suelto', 'Una cantidad fija para la semana.'],
}

const paso = (max: Cents) => (max > 100_00 ? 500 : 100)

function Ficha({ objeto, titulo, texto, children, activa }: { objeto: string; titulo: string; texto: string; children: ReactNode; activa: boolean }) {
  return (
    <li className={`grid grid-cols-[3rem_1fr] gap-x-3 border-b-2 border-tinta px-4 py-4 last:border-0 ${activa ? 'bg-[#ffe9ec]' : ''}`}>
      <Dibujo que={objeto} className="size-12" />
      <div><h2 className="text-[1.2rem]">{titulo}</h2><p className="text-[1rem] leading-snug text-tinta2">{texto}</p></div>
      <div className="col-span-2 mt-2">{children}</div>
    </li>
  )
}

function MiniTablero({ antes, despues }: { antes: ResultadoMes; despues: ResultadoMes }) {
  return <div className="mini" aria-hidden="true">{despues.dias.map((_d, i) => <span key={i} style={{ background: i < despues.diasCubiertos ? (i >= antes.diasCubiertos ? '#ffb3be' : colorSemana(i + 1)) : '#ddd8cd' }} />)}</div>
}

function PasoDias({ e, titulo }: PropsPaso) {
  const { casa, medidas: m, ponMedidas, antes, despues } = e
  const gana = despues.diasCubiertos - antes.diasCubiertos
  const t = titular(despues)
  const recibos = PARTIDAS.filter((d) => d.tipo === 'fijo' && alMes(casa, d.id) > 0)
  const [mueve, ponMueve] = useState<PartidaId | ''>('')
  const elegido = mueve || recibos.find((d) => m.dias[d.id] !== undefined)?.id || recibos.find((d) => d.id !== 'vivienda')?.id || recibos[0]?.id
  const movidos = recibos.filter((d) => m.dias[d.id] !== undefined && m.dias[d.id] !== casa.partidas[d.id].dia)
  const frase = gana > 0 ? `Ganas ${gana} ${gana === 1 ? 'día' : 'días'}` : gana < 0 ? `Así son ${-gana} ${gana === -1 ? 'día' : 'días'} menos` : e.cambios ? 'De momento, los mismos días' : antes.diasCubiertos === 30 ? 'Ya llegas a fin de mes' : 'Mueve una ficha y mira'
  return (
    <>
      <AvisoEjemplo e={e} />
      <h1 ref={titulo} tabIndex={-1}>Gana días</h1>
      <p className="mt-3 max-w-[40rem] text-[1.1rem]">Prueba ideas. Los importes los pones tú, con lo que veas posible. Son pruebas, no promesas.</p>
      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[1fr_27rem]">
        <div className="sticky top-0 z-20 -mx-4 border-y-2 border-tinta bg-cal px-4 py-3 sm:mx-0 sm:rounded-xl sm:border-2 lg:top-4 lg:bg-transparent lg:border-0 lg:p-0">
          <p className="flex flex-wrap items-baseline justify-between gap-x-3 leading-tight"><strong className="font-rotulo text-[1.5rem] lg:text-[2.4rem]">{frase}</strong></p>
          <p className="mb-2 text-[1.05rem] leading-snug lg:mb-4 lg:text-[1.25rem]">{t.llegas}. <strong>{t.falta}.</strong></p>
          <div className="lg:hidden"><MiniTablero antes={antes} despues={despues} /></div>
          <div className="hidden lg:block"><Tablero mes={despues} antes={antes.diasCubiertos} /></div>
          <p className="sr-only" role="status">{e.cambios ? `${frase}. ${t.llegas}. ${t.falta}.` : ''}</p>
        </div>
        <div>
          <ul className="pieza overflow-hidden">
            {RECORTABLES.filter((id) => alMes(casa, id) > 0).map((id) => {
              const max = alMes(casa, id), v = menosReal(casa, m, id), s = paso(max)
              const [ti, tx] = TEXTO[id]!
              const pon = (c: Cents) => ponMedidas((k) => ({ ...k, menos: { ...k.menos, [id]: Math.max(0, Math.min(max, c)) } }))
              return (
                <Ficha key={id} objeto={id === 'comida' ? 'cesta' : objetoDe[id]} titulo={ti} texto={`${tx} Ahora: ${euros(max)} al mes.`} activa={v > 0}>
                  <div className="grid grid-cols-[1fr_8.2rem] items-center gap-3">
                    <input type="range" className="deslizador" min={0} max={Math.ceil(max / s) * s} step={s} value={v} style={{ '--v': `${(v / (Math.ceil(max / s) * s)) * 100}%` } as React.CSSProperties} aria-label={`${ti}: euros menos al mes`} aria-valuetext={`${euros(v)} menos al mes`} onChange={(ev) => pon(Number(ev.target.value))} />
                    <CampoEuros etiqueta={`${ti}: importe exacto, menos al mes`} valor={v} alCambiar={(c) => pon(c ?? 0)} />
                  </div>
                </Ficha>
              )
            })}
            {elegido && (
              <Ficha objeto="calendario" titulo="Cambiar la fecha de un recibo" texto="No baja el gasto, pero puede darte aire a mitad de mes." activa={movidos.length > 0}>
                <div className="grid grid-cols-[1.4fr_1fr] gap-2">
                  <select className="campo" aria-label="Recibo que quieres mover" value={elegido} onChange={(ev) => ponMueve(ev.target.value as PartidaId)}>{recibos.map((d) => <option key={d.id} value={d.id}>{d.corto} ({euros(alMes(casa, d.id))})</option>)}</select>
                  <ElegirDia etiqueta="Nuevo día de cobro del recibo" valor={m.dias[elegido] ?? casa.partidas[elegido].dia} alCambiar={(dia) => { ponMueve(elegido); ponMedidas((k) => { const dias = { ...k.dias, [elegido]: dia }; if (dia === casa.partidas[elegido].dia) delete dias[elegido]; return { ...k, dias } }) }} />
                </div>
                {movidos.length > 0 && <p className="mt-2 text-[1rem]">Has movido: {movidos.map((d) => `${d.corto.toLowerCase()} al día ${m.dias[d.id]}`).join(', ')}.</p>}
              </Ficha>
            )}
            <Ficha objeto="telefono" titulo="Pedir ayudas" texto="Tardan y no siempre se conceden. Prueba qué pasaría si llegara." activa={m.ayuda.cents > 0}>
              <div className="grid grid-cols-2 gap-2">
                <CampoEuros etiqueta="Ayuda: importe al mes" valor={m.ayuda.cents} alCambiar={(c) => ponMedidas((k) => ({ ...k, ayuda: { ...k.ayuda, cents: c ?? 0 } }))} />
                <ElegirDia etiqueta="Ayuda: día en que llegaría" valor={m.ayuda.dia} alCambiar={(dia) => ponMedidas((k) => ({ ...k, ayuda: { ...k.ayuda, dia } }))} />
              </div>
              <a className="enlace" href="/ayudas/">Qué ayudas hay</a>
            </Ficha>
          </ul>
          <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Seguir a="plan">Ver mi plan</Seguir>
            {e.cambios && <button type="button" className="enlace" onClick={() => ponMedidas({ menos: {}, dias: {}, ayuda: { cents: 0, dia: 10 } })}>Quitar todas las pruebas</button>}
          </div>
        </div>
      </div>
    </>
  )
}

/* ── 4. Plan de esta semana ───────────────── */

function PasoPlan({ e, titulo }: PropsPaso) {
  const pasos = planSemana(e.casa, e.medidas)
  const t = titular(e.antes)
  const cabecera = e.antes.sinDatos ? 'Tres pasos para empezar.' : e.cambios ? `Hoy: ${t.llegas.toLowerCase()}. Con tus cambios: ${titular(e.despues).llegas.toLowerCase()}.` : `${t.llegas}. ${t.falta}.`
  const [fallo, ponFallo] = useState(false)
  return (
    <div className="mx-auto max-w-[46rem]">
      <AvisoEjemplo e={e} />
      <h1 ref={titulo} tabIndex={-1}>Plan de esta semana</h1>
      <p className="mt-3 text-[1.1rem]">{cabecera}</p>
      <p className="mt-1">Tres pasos, por orden. Con el primero ya vale para hoy.</p>
      <ol className="mt-6 grid gap-4">
        {pasos.map((p, i) => (
          <li key={p.id} className="pieza grid grid-cols-[3.4rem_1fr] overflow-hidden sm:grid-cols-[4.4rem_1fr_6.5rem]">
            <span className={`grid place-items-center border-r-2 border-tinta font-rotulo text-[2.2rem] ${['bg-albero', 'bg-rosa', 'bg-cielo'][i]}`}>{i + 1}</span>
            <div className="p-4 sm:p-5">
              <h2 className="text-[1.4rem]">{p.titulo}</h2>
              <p className="mt-1.5">{p.detalle}</p>
              {p.enlaceAyuda && <a className="enlace no-papel" href={`/ayudas/${p.id === 'bono-social' || p.id === 'servicios-sociales' ? '#' + p.id : ''}`}>Cómo se pide</a>}
            </div>
            <Dibujo que={p.objeto} className="m-auto hidden size-16 sm:block" />
          </li>
        ))}
      </ol>
      <p className="solo-papel mt-6">Economía Cotidiana · Emilio</p>
      <div className="no-papel mt-6 flex flex-wrap gap-3">
        <button type="button" className="boton boton-claro" onClick={() => print()}>Imprimir</button>
        <button type="button" className="boton boton-claro" onClick={() => guardarPlan(pasos, cabecera).then(() => ponFallo(false), () => ponFallo(true))}>Guardar como imagen</button>
      </div>
      {fallo && <p role="alert" className="mt-3 font-semibold">Este navegador no deja guardar la imagen. Haz una captura de pantalla o usa «Imprimir».</p>}
      <div className="no-papel"><AvisoAyuda e={e} /></div>
      <div className="no-papel mt-8 border-t-2 border-tinta pt-6"><p className="mb-3 text-[1.15rem]">¿Prefieres hacerlo con alguien al lado?</p><Seguir a="llamada">¿Lo miramos juntos?</Seguir></div>
    </div>
  )
}

/* ── 5. Llamada ───────────────────────────── */

function PasoLlamada({ e, titulo }: PropsPaso) {
  const grave = e.grave.grave
  // Si la situación es grave, la ayuda es el título de la página y va por delante de la llamada.
  const T = grave ? 'h2' : 'h1'
  return (
    <div className="mx-auto max-w-[46rem]">
      {grave && (
        <section className="mb-12">
          <h1 ref={titulo} tabIndex={-1}>Primero, ayuda gratuita</h1>
          <p className="mt-3 mb-6 text-[1.1rem]">Antes de llamarme a mí, mira esto. Son ayudas públicas. Informarte y pedirlas es gratis.</p>
          <div className="pieza px-5 pb-6 sm:px-7"><ListaAyudas nivel={2} /></div>
        </section>
      )}
      <T ref={grave ? undefined : titulo} tabIndex={grave ? undefined : -1} id="hablamos">¿Lo miramos juntos?</T>
      <p className="mt-3 text-[1.2rem]"><strong>La primera sesión es gratis.</strong> Deja tu teléfono y te llamo yo, Emilio. Miramos tus números con calma y decides tú.</p>
      <div className="mt-6"><Formulario resultado={e.casa.esEjemplo || e.antes.sinDatos ? null : resumenTexto(e.casa, e.antes, e.cambios ? e.despues : null)} /></div>
    </div>
  )
}

/* ── Borrar ───────────────────────────────── */

function Borrar({ e }: { e: Estado }) {
  const [pregunta, ponPregunta] = useState(false)
  const [hecho, ponHecho] = useState(false)
  return (
    <div className="no-papel mt-12 border-t-2 border-cemento pt-4 text-[1rem]">
      <p>Tus números se quedan en este navegador. Nadie más los ve.</p>
      {pregunta
        ? <p className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2"><strong>¿Borrar todo lo que has puesto?</strong>
          <button type="button" autoFocus className="boton boton-claro" onClick={() => { e.borrar('ejemplo'); ponPregunta(false); ponHecho(true); location.hash = 'casa' }}>Sí, borrar</button>
          <button type="button" className="enlace" onClick={() => ponPregunta(false)}>No, dejarlo</button></p>
        : <button type="button" className="enlace" onClick={() => { ponPregunta(true); ponHecho(false) }}>Borrar mis datos</button>}
      <p role="status">{hecho && !pregunta ? 'Borrado. Vuelve a estar la familia de ejemplo.' : ''}</p>
    </div>
  )
}
