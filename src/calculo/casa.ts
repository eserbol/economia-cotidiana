import type { Cents } from './dinero'
import { diaValido, type Escenario } from './mes'

export type PartidaId =
  | 'vivienda' | 'luz' | 'agua' | 'comida' | 'transporte' | 'hijos'
  | 'movil' | 'suscripciones' | 'deudas' | 'otros'

export interface Partida {
  /** null: sin rellenar. Cuenta como 0. */
  cents: Cents | null
  dia: number
  cada: 'mes' | 'semana'
  /** true: "no lo sé". El importe sale de `estimar`. */
  noLoSe: boolean
}

export interface Ingreso { id: string; cents: Cents | null; dia: number }

export interface Casa {
  adultos: number
  menores: number
  ingresos: Ingreso[]
  partidas: Record<PartidaId, Partida>
  /** ¿Hay algún recibo sin pagar? */
  impago: boolean
  /** Sigue con los números de la familia inventada. */
  esEjemplo: boolean
}

export interface DefPartida { id: PartidaId; nombre: string; corto: string; ayuda?: string; tipo: 'fijo' | 'diario' }

export const PARTIDAS: DefPartida[] = [
  { id: 'vivienda', nombre: 'Alquiler o hipoteca', corto: 'Casa', tipo: 'fijo' },
  { id: 'luz', nombre: 'Luz y gas', corto: 'Luz y gas', tipo: 'fijo' },
  { id: 'agua', nombre: 'Agua', corto: 'Agua', tipo: 'fijo', ayuda: 'Si viene cada dos meses, pon la mitad.' },
  { id: 'comida', nombre: 'Comida y limpieza', corto: 'Comida', tipo: 'diario' },
  { id: 'transporte', nombre: 'Transporte', corto: 'Transporte', tipo: 'diario', ayuda: 'Gasolina, bus, metro.' },
  { id: 'hijos', nombre: 'Gastos de los hijos', corto: 'Hijos', tipo: 'fijo', ayuda: 'Comedor, material, actividades.' },
  { id: 'movil', nombre: 'Móvil e internet', corto: 'Móvil', tipo: 'fijo' },
  { id: 'suscripciones', nombre: 'Suscripciones', corto: 'Suscripciones', tipo: 'fijo', ayuda: 'Tele, música, gimnasio, aplicaciones.' },
  { id: 'deudas', nombre: 'Cuotas y deudas', corto: 'Deudas', tipo: 'fijo', ayuda: 'Lo que pagas al mes, todo junto.' },
  { id: 'otros', nombre: 'Todo lo demás', corto: 'Otros', tipo: 'diario', ayuda: 'Farmacia, ropa, un café, imprevistos.' },
]

export const defPartida = (id: string) => PARTIDAS.find((p) => p.id === id)

/** Lo primero que se paga: techo, luz, agua y comida. */
export const ESENCIALES: PartidaId[] = ['vivienda', 'luz', 'agua', 'comida']

const p = (euros: number | null, dia: number): Partida => ({
  cents: euros === null ? null : euros * 100, dia, cada: 'mes', noLoSe: false,
})

/** Familia inventada: 1.500 € entran, 900 € en recibos y 25 €/día. */
export function casaDeEjemplo(): Casa {
  return {
    adultos: 2, menores: 1, impago: false, esEjemplo: true,
    ingresos: [{ id: 'i1', cents: 1500_00, dia: 1 }],
    partidas: {
      vivienda: p(560, 1), luz: p(75, 8), agua: p(20, 12), comida: p(480, 1), transporte: p(90, 1),
      hijos: p(60, 10), movil: p(45, 15), suscripciones: p(25, 5), deudas: p(115, 5), otros: p(180, 1),
    },
  }
}

export function casaVacia(): Casa {
  const partidas = {} as Record<PartidaId, Partida>
  const dias = casaDeEjemplo().partidas
  for (const d of PARTIDAS) partidas[d.id] = p(null, dias[d.id].dia)
  return { adultos: 1, menores: 0, impago: false, esEjemplo: false, ingresos: [{ id: 'i1', cents: null, dia: 1 }], partidas }
}

/**
 * Puntos de partida para "no lo sé", al mes. No son estadísticas ni un "deberías":
 * son cifras redondas que la persona ve marcadas y puede cambiar.
 */
export function estimar(id: PartidaId, casa: Pick<Casa, 'adultos' | 'menores'>): Cents {
  const a = Math.max(1, casa.adultos)
  const m = Math.max(0, casa.menores)
  const personas = a + m
  const euros: Record<PartidaId, number> = {
    vivienda: 550 + 50 * Math.min(personas - 1, 4),
    luz: 45 + 12 * personas,
    agua: 8 + 5 * personas,
    comida: 180 * a + 110 * m,
    transporte: 45 * a,
    hijos: 55 * m,
    movil: 25 + 8 * a,
    suscripciones: 20,
    deudas: 100,
    otros: 40 + 30 * personas,
  }
  return euros[id] * 100
}

/** Importe al mes, con estimación si hace falta. Una semana son 7 de los 30 días. */
export function alMes(casa: Casa, id: PartidaId): Cents {
  const x = casa.partidas[id]
  if (x.noLoSe) return estimar(id, casa)
  const c = x.cents ?? 0
  return x.cada === 'semana' ? Math.round((c * 30) / 7) : c
}

export function escenario(casa: Casa): Escenario {
  return {
    ingresos: casa.ingresos.map((i) => ({ id: i.id, cents: i.cents ?? 0, dia: i.dia })),
    fijos: PARTIDAS.filter((d) => d.tipo === 'fijo').map((d) => ({
      id: d.id, cents: alMes(casa, d.id), dia: diaValido(casa.partidas[d.id].dia),
    })),
    diarios: PARTIDAS.filter((d) => d.tipo === 'diario').map((d) => ({ id: d.id, cents: alMes(casa, d.id) })),
  }
}

export interface Gravedad { grave: boolean; esencialesSinCubrir: boolean; impago: boolean; faltaEsencial: Cents }

/** Grave: ni pagando primero techo, suministros y comida alcanza, o ya hay recibos sin pagar. */
export function gravedad(casa: Casa): Gravedad {
  const entra = casa.ingresos.reduce((s, i) => s + (i.cents ?? 0), 0)
  const esencial = ESENCIALES.reduce((s, id) => s + alMes(casa, id), 0)
  const faltaEsencial = Math.max(0, esencial - entra)
  return { grave: faltaEsencial > 0 || casa.impago, esencialesSinCubrir: faltaEsencial > 0, impago: casa.impago, faltaEsencial }
}

const esNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)
const cents = (n: unknown) => (esNum(n) && n >= 0 ? Math.min(100_000_00, Math.round(n)) : null)
const entre = (n: unknown, min: number, max: number, def: number) => (esNum(n) ? Math.min(max, Math.max(min, Math.round(n))) : def)

/** Lee lo guardado en el navegador sin fiarse de su forma. */
export function sanearCasa(x: any): Casa | null {
  if (!x || typeof x !== 'object' || !x.partidas || !Array.isArray(x.ingresos)) return null
  const base = casaVacia()
  for (const d of PARTIDAS) {
    const q = x.partidas[d.id]
    if (q) base.partidas[d.id] = { cents: cents(q.cents), dia: entre(q.dia, 1, 30, 1), cada: q.cada === 'semana' ? 'semana' : 'mes', noLoSe: q.noLoSe === true }
  }
  const ingresos = x.ingresos.slice(0, 4).map((i: any, n: number) => ({ id: `i${n + 1}`, cents: cents(i?.cents), dia: entre(i?.dia, 1, 30, 1) }))
  return {
    ...base, adultos: entre(x.adultos, 1, 9, 1), menores: entre(x.menores, 0, 9, 0),
    impago: x.impago === true, esEjemplo: x.esEjemplo === true,
    ingresos: ingresos.length ? ingresos : base.ingresos,
  }
}
