import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { euros } from '../calculo/dinero'
import { defPartida } from '../calculo/casa'
import type { DiaMes, ResultadoMes } from '../calculo/mes'
import { Baldosa, GANADA } from './Baldosa'
import { Dibujo, objetoDe } from './Objetos'

const lugar = (n: number, c: number) => {
  const y = Math.floor(n / c)
  const x = y % 2 ? c - 1 - (n % c) : n % c
  const d = n === 29 ? 'n' : n % c === c - 1 ? 'b' : y % 2 ? 'l' : 'r'
  return { x, y, d }
}
const variables = (n: number) => {
  const a = lugar(n, 6), b = lugar(n, 10)
  return { '--x6': a.x, '--y6': a.y, '--x10': b.x, '--y10': b.y } as CSSProperties
}

const nombre = (id: string) => (id === 'ayuda' ? 'Ayuda' : defPartida(id)?.corto ?? id)

export function frase(d: DiaMes): string {
  const l = [`Día ${d.dia}.`]
  if (d.entra) l.push(`Entran ${euros(d.entra)}.`)
  for (const p of d.pagos) l.push(`${nombre(p.id)}: ${euros(p.cents)}.`)
  if (!d.entra && !d.pagos.length) l.push(d.gastoDiario ? `Comida y día a día: ${euros(d.gastoDiario)}.` : 'Sin gastos.')
  return l.join(' ')
}

/** Paradas en días con movimiento; paso ligero en los demás. */
const espera = (d: DiaMes) => 110 + (d.entra ? 550 : 0) + (d.pagos.length ? 420 : 0)

interface Props {
  mes: ResultadoMes
  /** Días cubiertos antes de los cambios: los nuevos salen en rosa. */
  antes?: number
  /** Si cambia, el monedero vuelve a hacer el camino. 0: sin animación. */
  partida?: number
  alAcabar?: () => void
}

export function Tablero({ mes, antes, partida = 0, alAcabar }: Props) {
  const [paso, setPaso] = useState<number | null>(null)
  const fin = useRef(alAcabar)
  fin.current = alAcabar
  const tope = mes.diasCubiertos

  useEffect(() => {
    if (!partida) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setPaso(null); fin.current?.(); return }
    let n = 0
    let t: ReturnType<typeof setTimeout>
    const anda = () => {
      if (n >= tope) { setPaso(null); fin.current?.(); return }
      n++
      setPaso(n)
      t = setTimeout(anda, espera(mes.dias[n - 1]))
    }
    setPaso(0)
    t = setTimeout(anda, 350)
    return () => { clearTimeout(t); setPaso(null) }
    // Solo se reinicia cuando lo pide quien mira.
    // eslint-disable-next-line
  }, [partida])

  const visto = paso ?? tope
  const donde = Math.max(0, visto - 1)
  const dia = mes.dias[donde]

  return (
    <div className="tablero-caja">
      <ol className="tablero" aria-hidden="true">
        {mes.dias.map((d, i) => {
          const puesta = i < visto || (paso === null && d.cubierto && i >= tope && !mes.sinDatos)
          const ganada = antes !== undefined && i >= antes && i < tope
          const objetos = [...(d.entra ? ['cobro'] : []), ...d.pagos.map((p) => p.id)]
          return (
            <li key={i} className="dia" style={variables(i)} data-puesta={puesta ? 'si' : 'no'} data-d6={lugar(i, 6).d} data-d10={lugar(i, 10).d}>
              <span className="cemento"><span className="num">{d.dia}</span></span>
              <span className="loseta">{/* Los días con recibos llevan una baldosa lisa, para que se lea el objeto. */}
                {objetos.length ? <span className={`lisa ${ganada ? 'lisa-ganada' : ''}`} /> : <Baldosa tipo={ganada ? GANADA : Math.floor(i / 7)} />}<span className="num">{d.dia}</span></span>
              {objetos.length > 0 && <span className="obj"><Dibujo que={objetoDe[objetos[0]] ?? 'recibo'} className="size-full" pronto /></span>}
              {objetos.length > 1 && <span className="mas">+{objetos.length - 1}</span>}
            </li>
          )
        })}
        <li className="monedero" style={variables(donde)}><Dibujo que="monedero" pronto /></li>
      </ol>
      <p className="mt-3 min-h-[3.2rem] text-[1.05rem] leading-snug" aria-hidden="true">
        {mes.sinDatos ? 'Pon algún número en «Tu casa» para mover el monedero.'
          : paso === null
            ? tope === 30 ? `Fin de mes. En el monedero: ${euros(mes.dias[29].saldo)}.`
              : tope === 0 ? 'El monedero no puede salir de la primera casilla.'
              : <>En el monedero quedan {euros(dia.saldo)}. El día {mes.dias[tope].dia} hacen falta {euros(mes.dias[tope].gastoDiario + mes.dias[tope].pagos.reduce((s, p) => s + p.cents, 0))}.</>
            : paso === 0 ? 'Empieza el mes…' : <>{frase(dia)} <strong>Quedan {euros(dia.saldo)}.</strong></>}
      </p>
    </div>
  )
}

/** El mismo mes, en lista: para quien prefiere leerlo o usa lector de pantalla. */
export function MesEnLista({ mes }: { mes: ResultadoMes }) {
  return (
    <details className="mt-3">
      <summary className="enlace">Ver el mes en una lista</summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-left text-[1rem]">
          <caption className="sr-only">Movimientos de cada día</caption>
          <thead><tr className="border-b border-linea"><th scope="col" className="py-1 pr-3">Día y movimientos</th><th scope="col" className="py-1 text-right">Queda</th></tr></thead>
          <tbody>
            {mes.dias.map((d) => (
              <tr key={d.orden} className="border-b border-linea align-top">
                <td className="py-1.5 pr-3">{frase(d)}</td>
                <td className="py-1.5 text-right whitespace-nowrap">{d.saldo < 0 ? <>faltan {euros(-d.saldo)}</> : euros(d.saldo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
