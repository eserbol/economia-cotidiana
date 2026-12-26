import type { Cents } from './dinero'
import { alMes, escenario, PARTIDAS, type Casa, type PartidaId } from './casa'
import { diaValido, type Escenario, type ResultadoMes } from './mes'

/** Lo que la persona prueba en "Gana días". Todo empieza a cero: los importes los pone ella. */
export interface Medidas {
  /** Euros menos al mes en cada gasto. */
  menos: Partial<Record<PartidaId, Cents>>
  /** Nuevo día de cobro de un recibo. */
  dias: Partial<Record<PartidaId, number>>
  ayuda: { cents: Cents; dia: number }
}

export const sinMedidas = (): Medidas => ({ menos: {}, dias: {}, ayuda: { cents: 0, dia: 10 } })

export const RECORTABLES: PartidaId[] = ['luz', 'comida', 'movil', 'suscripciones', 'transporte', 'otros']

/** Nunca se puede quitar más de lo que se gasta. */
export const menosReal = (casa: Casa, m: Medidas, id: PartidaId): Cents =>
  Math.min(alMes(casa, id), Math.max(0, m.menos[id] ?? 0))

export function aplicarMedidas(casa: Casa, m: Medidas): Escenario {
  const e = escenario(casa)
  return {
    ingresos: m.ayuda.cents > 0 ? [...e.ingresos, { id: 'ayuda', cents: m.ayuda.cents, dia: diaValido(m.ayuda.dia) }] : e.ingresos,
    fijos: e.fijos.map((f) => {
      const id = f.id as PartidaId
      return { ...f, cents: f.cents - menosReal(casa, m, id), dia: diaValido(m.dias[id] ?? f.dia) }
    }),
    diarios: e.diarios.map((g) => ({ ...g, cents: g.cents - menosReal(casa, m, g.id as PartidaId) })),
  }
}

export const diasGanados = (antes: ResultadoMes, despues: ResultadoMes) => despues.diasCubiertos - antes.diasCubiertos

export const hayMedidas = (casa: Casa, m: Medidas) =>
  m.ayuda.cents > 0 ||
  PARTIDAS.some((d) => menosReal(casa, m, d.id) > 0 || (m.dias[d.id] !== undefined && m.dias[d.id] !== casa.partidas[d.id].dia))

export function sanearMedidas(x: any): Medidas {
  const m = sinMedidas()
  if (!x || typeof x !== 'object') return m
  for (const d of PARTIDAS) {
    const c = x.menos?.[d.id]
    if (typeof c === 'number' && c > 0 && Number.isFinite(c)) m.menos[d.id] = Math.round(c)
    const dia = x.dias?.[d.id]
    if (typeof dia === 'number' && Number.isFinite(dia)) m.dias[d.id] = diaValido(dia)
  }
  const a = x.ayuda
  if (typeof a?.cents === 'number' && a.cents > 0 && Number.isFinite(a.cents)) m.ayuda.cents = Math.min(100_000_00, Math.round(a.cents))
  if (typeof a?.dia === 'number') m.ayuda.dia = diaValido(a.dia)
  return m
}
