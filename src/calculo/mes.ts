import type { Cents } from './dinero'

export const DIAS_MES = 30

export interface Movimiento { id: string; dia: number; cents: Cents }
/** Gasto que se reparte por igual entre los 30 días. `cents` es el total del mes. */
export interface GastoDiario { id: string; cents: Cents }

export interface Escenario {
  ingresos: Movimiento[]
  fijos: Movimiento[]
  diarios: GastoDiario[]
}

export interface DiaMes {
  /** 1..30, contado desde el día de cobro principal. */
  orden: number
  /** Día del calendario, 1..30. */
  dia: number
  entra: Cents
  pagos: Movimiento[]
  gastoDiario: Cents
  saldo: Cents
  cubierto: boolean
}

export interface ResultadoMes {
  dias: DiaMes[]
  /** Días seguidos cubiertos desde el cobro, 0..30. */
  diasCubiertos: number
  /** Día del calendario al que se llega. null si no se cubre ni el primero. */
  llegaAl: number | null
  faltan: Cents
  sobran: Cents
  /** Lo que falta en el peor momento del mes, aunque luego entre dinero. */
  bache: Cents
  ingresos: Cents
  gastos: Cents
  sinDatos: boolean
}

const limpio = (c: Cents) => (Number.isFinite(c) && c > 0 ? Math.round(c) : 0)
export const diaValido = (d: number) =>
  Number.isFinite(d) ? Math.min(DIAS_MES, Math.max(1, Math.round(d))) : 1

/** El mes empieza el día del cobro más grande. */
export function diaDeInicio(ingresos: Movimiento[]): number {
  let mejor: Movimiento | null = null
  for (const i of ingresos) if (limpio(i.cents) > 0 && (!mejor || i.cents > mejor.cents)) mejor = i
  return mejor ? diaValido(mejor.dia) : 1
}

export function simularMes(e: Escenario): ResultadoMes {
  const ingresos = e.ingresos.map((m) => ({ ...m, dia: diaValido(m.dia), cents: limpio(m.cents) }))
  const fijos = e.fijos
    .map((m) => ({ ...m, dia: diaValido(m.dia), cents: limpio(m.cents) }))
    .filter((m) => m.cents > 0)
  const totalDiario = e.diarios.reduce((s, g) => s + limpio(g.cents), 0)
  const inicio = diaDeInicio(ingresos)

  const dias: DiaMes[] = []
  let saldo = 0
  let peor = 0
  for (let orden = 1; orden <= DIAS_MES; orden++) {
    const dia = ((inicio - 1 + orden - 1) % DIAS_MES) + 1
    const entra = ingresos.reduce((s, m) => (m.dia === dia ? s + m.cents : s), 0)
    const pagos = fijos.filter((m) => m.dia === dia)
    // Reparto sin perder céntimos: la suma de los 30 días es el total exacto.
    const gastoDiario =
      Math.floor((totalDiario * orden) / DIAS_MES) - Math.floor((totalDiario * (orden - 1)) / DIAS_MES)
    saldo += entra - pagos.reduce((s, m) => s + m.cents, 0) - gastoDiario
    peor = Math.min(peor, saldo)
    dias.push({ orden, dia, entra, pagos, gastoDiario, saldo, cubierto: saldo >= 0 })
  }

  const primero = dias.findIndex((d) => !d.cubierto)
  const diasCubiertos = primero === -1 ? DIAS_MES : primero
  const totalIngresos = ingresos.reduce((s, m) => s + m.cents, 0)
  const totalGastos = fijos.reduce((s, m) => s + m.cents, 0) + totalDiario
  return {
    dias,
    diasCubiertos,
    llegaAl: diasCubiertos ? dias[diasCubiertos - 1].dia : null,
    faltan: Math.max(0, totalGastos - totalIngresos),
    sobran: Math.max(0, totalIngresos - totalGastos),
    bache: -peor || 0,
    ingresos: totalIngresos,
    gastos: totalGastos,
    sinDatos: totalIngresos === 0 && totalGastos === 0,
  }
}
