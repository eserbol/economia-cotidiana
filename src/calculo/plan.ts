import { euros } from './dinero'
import { alMes, defPartida, gravedad, PARTIDAS, type Casa, type PartidaId } from './casa'
import { menosReal, type Medidas } from './medidas'

export interface Paso { id: string; titulo: string; detalle: string; objeto: string; enlaceAyuda?: boolean }
interface Candidato extends Paso { rango: number }

/** Máximo tres pasos. Siempre en este orden: vivienda, suministros, comida y lo demás. */
export function planSemana(casa: Casa, m: Medidas): Paso[] {
  const g = gravedad(casa)
  const c: Candidato[] = []
  const pon = (rango: number, id: string, objeto: string, titulo: string, detalle: string, enlaceAyuda = false) =>
    c.push({ rango, id, objeto, titulo, detalle, enlaceAyuda })
  const menos = (id: PartidaId) => menosReal(casa, m, id)
  const vivienda = alMes(casa, 'vivienda')
  const comida = alMes(casa, 'comida') - menos('comida')
  const semana = euros(Math.floor((comida * 7) / 30 / 100) * 100)

  if (g.grave)
    pon(0, 'servicios-sociales', 'telefono', 'Llama a tu ayuntamiento',
      'Pide cita con servicios sociales. Di que te preocupa pagar la casa, la luz o la comida. Es gratis y es tu derecho.', true)
  if (g.grave && alMes(casa, 'luz') > 0)
    pon(1, 'bono-social', 'bombilla', 'Pregunta por el bono social de la luz',
      'Es un descuento oficial en la factura. Ten a mano tu DNI y una factura de la luz.', true)

  if (menos('luz') > 0)
    pon(1, 'luz', 'bombilla', 'Revisa la factura de la luz',
      `Mira la potencia y la tarifa. Llama y pregunta si hay otra que te encaje. Tu idea: ${euros(menos('luz'))} menos al mes.`)
  if (menos('comida') > 0)
    pon(2, 'comida', 'cesta', 'Haz la lista antes de comprar',
      `Piensa las cenas de siete días y compra solo eso. Tu tope para la semana: ${semana}.`)

  for (const d of PARTIDAS) {
    const dia = m.dias[d.id]
    if (dia !== undefined && dia !== casa.partidas[d.id].dia && alMes(casa, d.id) > 0)
      pon(d.id === 'vivienda' ? 0 : d.id === 'luz' || d.id === 'agua' ? 1 : 3, `fecha-${d.id}`, 'calendario',
        `Pide cambiar la fecha: ${defPartida(d.id)!.corto.toLowerCase()}`,
        `Llama y pregunta si te lo pueden cobrar el día ${dia}. No siempre se puede, pero preguntar es gratis.`)
  }
  if (menos('suscripciones') > 0)
    pon(4, 'suscripciones', 'tele', 'Cancela lo que no usáis',
      `Mira los cargos del último mes y da de baja uno hoy. Tu idea: ${euros(menos('suscripciones'))} menos al mes.`)
  if (menos('movil') > 0)
    pon(5, 'movil', 'movil', 'Revisa móvil e internet',
      `Mira si tienes permanencia y pide una tarifa más baja. Tu idea: ${euros(menos('movil'))} menos al mes.`)
  if (m.ayuda.cents > 0 && !g.grave)
    pon(3, 'ayudas', 'sobre', 'Pregunta qué ayudas os tocan',
      'Llama a tu ayuntamiento y pide cita. No cuentes con ese dinero hasta que lo confirmen.', true)
  if (menos('transporte') > 0)
    pon(6, 'transporte', 'zapatilla', 'Prueba otro camino dos días',
      `Elige dos trayectos de esta semana para ir andando, en bus o compartiendo coche. Tu idea: ${euros(menos('transporte'))} menos al mes.`)
  if (menos('otros') > 0)
    pon(7, 'otros', 'monedero', 'Pon un tope a los gastos sueltos',
      `Aparta en efectivo lo de esta semana. Tu idea: ${euros(menos('otros'))} menos al mes.`)

  // Si faltan pasos, se completa con lo básico, en el mismo orden.
  const relleno: Array<() => void> = []
  if (vivienda > 0)
    relleno.push(() => pon(0.5, 'aparta-casa', 'llaves', 'Aparta primero el dinero de la casa',
      `Son ${euros(vivienda)}. Sepáralo el mismo día que cobras, antes que nada.`))
  if (!c.some((x) => x.rango === 1) && alMes(casa, 'luz') > 0)
    relleno.push(() => pon(1.5, 'mira-luz', 'bombilla', 'Busca tu última factura de la luz',
      'Mira la potencia y la tarifa. Con eso ya puedes llamar y preguntar.'))
  if (!c.some((x) => x.rango === 2))
    relleno.push(() => pon(2, 'lista', 'cesta', 'Haz la lista antes de comprar',
      comida > 0 ? `Piensa las cenas de siete días y compra solo eso. Ahora gastáis unos ${semana} a la semana.` : 'Piensa las cenas de siete días y compra solo eso.'))
  relleno.push(() => pon(8, 'apunta', 'recibo', 'Apunta los recibos en un papel',
    'Nombre, importe y día. Pégalo en la nevera. Verlo todo junto ya quita peso.'))
  relleno.push(() => pon(9, 'mira', 'movil', 'Mira los cargos del último mes', 'Solo mirar. Marca los que no reconozcas.'))

  c.sort((a, b) => a.rango - b.rango)
  const elegidos = c.slice(0, 3)
  c.length = 0
  for (const r of relleno) if (elegidos.length + c.length < 3) r()
  return [...elegidos, ...c].sort((a, b) => a.rango - b.rango).map(({ rango: _r, ...paso }) => paso)
}
