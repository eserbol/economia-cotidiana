import { euros } from './dinero'
import { alMes, PARTIDAS, type Casa } from './casa'
import type { ResultadoMes } from './mes'

/** El titular, igual en pantalla, en el papel y en el correo. */
export function titular(r: ResultadoMes): { llegas: string; falta: string } {
  if (r.sinDatos) return { llegas: 'Aún no hay números', falta: 'Pon alguno y verás tu mes.' }
  const llegas =
    r.ingresos === 0 ? 'Este mes no entra dinero'
    : r.llegaAl === null ? 'El dinero se va el mismo día que entra'
    : r.diasCubiertos === 30 ? 'Llegas a fin de mes'
    : `Llegas al día ${r.llegaAl}`
  const falta =
    r.faltan > 0 ? `Te faltan ${euros(r.faltan)}`
    : r.diasCubiertos < 30 ? `El mes cuadra, pero hay un bache de ${euros(r.bache)}`
    : r.sobran > 0 ? `Te quedan ${euros(r.sobran)}`
    : `Te faltan ${euros(0)}`
  return { llegas, falta }
}

/** Texto que se adjunta al formulario solo si la persona marca la casilla. */
export function resumenTexto(casa: Casa, antes: ResultadoMes, despues: ResultadoMes | null): string {
  const t = titular(antes)
  const l = [
    `${t.llegas}. ${t.falta}.`,
    `En casa: ${casa.adultos} ${casa.adultos === 1 ? 'adulto' : 'adultos'} y ${casa.menores} ${casa.menores === 1 ? 'menor' : 'menores'}.`,
    `Entra al mes: ${euros(antes.ingresos)}. Sale: ${euros(antes.gastos)}.`,
    ...PARTIDAS.map((d) => `- ${d.nombre}: ${euros(alMes(casa, d.id))}${casa.partidas[d.id].noLoSe ? ' (estimado)' : ''}`),
    `Recibos sin pagar: ${casa.impago ? 'sí' : 'no'}.`,
  ]
  if (despues) {
    const d = titular(despues)
    l.push(`Con los cambios que ha probado: ${d.llegas.toLowerCase()}. ${d.falta}.`)
  }
  return l.join('\n')
}
