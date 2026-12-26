import { describe, expect, it } from 'vitest'
import { euros, leerEuros } from '../src/calculo/dinero'
import { simularMes, type Escenario } from '../src/calculo/mes'
import { alMes, casaDeEjemplo, casaVacia, escenario, gravedad, sanearCasa } from '../src/calculo/casa'
import { aplicarMedidas, diasGanados, sinMedidas } from '../src/calculo/medidas'
import { planSemana } from '../src/calculo/plan'
import { resumenTexto, titular } from '../src/calculo/resumen'

const caso = (ingresos: number, fijos: number, alDia: number): Escenario => ({
  ingresos: [{ id: 'i', dia: 1, cents: ingresos * 100 }],
  fijos: [{ id: 'f', dia: 1, cents: fijos * 100 }],
  diarios: [{ id: 'd', cents: alDia * 30 * 100 }],
})

describe('casos del encargo: cobro y fijos el día 1, gasto diario desde ese día', () => {
  it('1.500 € de ingresos, 900 € fijos y 25 €/día: día 24 y faltan 150 €', () => {
    const r = simularMes(caso(1500, 900, 25))
    expect(r.llegaAl).toBe(24)
    expect(r.faltan).toBe(150_00)
    expect(titular(r)).toEqual({ llegas: 'Llegas al día 24', falta: 'Te faltan 150\u00a0€' })
  })
  it('con 60 € menos de fijos: día 26 y faltan 90 €', () => {
    const r = simularMes(caso(1500, 840, 25))
    expect([r.llegaAl, r.faltan]).toEqual([26, 90_00])
  })
  it('con 150 € menos de fijos: día 30 y faltan 0 €', () => {
    const r = simularMes(caso(1500, 750, 25))
    expect([r.llegaAl, r.faltan, r.sobran, r.bache]).toEqual([30, 0, 0, 0])
  })
})

describe('casos límite', () => {
  it('ingresos 0', () => {
    const r = simularMes(caso(0, 900, 25))
    expect([r.llegaAl, r.diasCubiertos, r.faltan]).toEqual([null, 0, 1650_00])
    expect(titular(r).llegas).toBe('Este mes no entra dinero')
  })
  it('todo vacío no rompe nada', () => {
    const r = simularMes(escenario(casaVacia()))
    expect([r.sinDatos, r.faltan, r.sobran, r.dias.length]).toEqual([true, 0, 0, 30])
  })
  it('fijos mayores que los ingresos', () => {
    const r = simularMes(caso(800, 900, 10))
    expect([r.llegaAl, r.diasCubiertos, r.faltan]).toEqual([null, 0, 400_00])
  })
  it('varios cobros: suma los dos y no se para entre medias si alcanza', () => {
    const e = caso(1000, 600, 25)
    e.ingresos.push({ id: 'i2', dia: 15, cents: 500_00 })
    expect(simularMes(e)).toMatchObject({ llegaAl: 30, faltan: 0, sobran: 150_00 })
  })
  it('varios cobros: el mes cuadra pero hay un bache antes del segundo', () => {
    const e = caso(800, 600, 25)
    e.ingresos.push({ id: 'i2', dia: 15, cents: 700_00 })
    const r = simularMes(e)
    expect([r.llegaAl, r.faltan, r.bache, r.sobran]).toEqual([8, 0, 150_00, 150_00])
    expect(r.dias[14].cubierto).toBe(true)
    expect(titular(r).falta).toContain('bache')
  })
  it('cobro a final de mes: cuenta desde ese día y da el día del calendario', () => {
    const e = caso(1500, 900, 25)
    e.ingresos[0].dia = 28
    e.fijos[0].dia = 28
    const r = simularMes(e)
    expect([r.diasCubiertos, r.llegaAl, r.faltan]).toEqual([24, 21, 150_00])
  })
  it('números raros: NaN, negativos y días fuera de rango', () => {
    const r = simularMes({ ingresos: [{ id: 'i', dia: 31, cents: 100_00 }], fijos: [{ id: 'f', dia: NaN, cents: -5 }], diarios: [{ id: 'd', cents: NaN }] })
    expect([r.diasCubiertos, r.ingresos, r.gastos]).toEqual([30, 100_00, 0])
  })
  it('el reparto diario no pierde céntimos', () => {
    const r = simularMes({ ingresos: [], fijos: [], diarios: [{ id: 'd', cents: 1000_01 }] })
    expect(r.dias.reduce((s, d) => s + d.gastoDiario, 0)).toBe(1000_01)
  })
})

describe('casa', () => {
  it('la familia de ejemplo llega al día 24 y le faltan 150 €', () => {
    expect(simularMes(escenario(casaDeEjemplo()))).toMatchObject({ llegaAl: 24, faltan: 150_00 })
  })
  it('"no lo sé" usa una estimación y cambia con las personas', () => {
    const c = casaVacia()
    c.partidas.comida.noLoSe = true
    const una = alMes(c, 'comida')
    c.menores = 2
    expect(una).toBeGreaterThan(0)
    expect(alMes(c, 'comida')).toBeGreaterThan(una)
  })
  it('una cantidad por semana se pasa al mes', () => {
    const c = casaVacia()
    c.partidas.comida = { ...c.partidas.comida, cents: 70_00, cada: 'semana' }
    expect(alMes(c, 'comida')).toBe(300_00)
  })
  it('grave solo si no cubre lo esencial o hay impagos', () => {
    const c = casaDeEjemplo()
    expect(gravedad(c).grave).toBe(false)
    expect(gravedad({ ...c, impago: true }).grave).toBe(true)
    expect(gravedad({ ...c, ingresos: [{ id: 'i1', dia: 1, cents: 1134_00 }] })).toMatchObject({ grave: true, faltaEsencial: 1_00 })
    expect(gravedad({ ...c, ingresos: [{ id: 'i1', dia: 1, cents: 1135_00 }] }).grave).toBe(false)
  })
  it('lo guardado se lee aunque esté dañado', () => {
    expect(sanearCasa(null)).toBeNull()
    expect(sanearCasa('x')).toBeNull()
    const c = sanearCasa({ ingresos: [{ cents: 'NaN', dia: 99 }], partidas: { luz: { cents: -4 } } })!
    expect([c.ingresos[0].cents, c.ingresos[0].dia, c.partidas.luz.cents]).toEqual([null, 30, null])
    expect(sanearCasa(JSON.parse(JSON.stringify(casaDeEjemplo())))).toEqual(casaDeEjemplo())
  })
})

describe('gana días', () => {
  const casa = casaDeEjemplo()
  const base = simularMes(escenario(casa))
  it('sin medidas no cambia nada', () => {
    expect(simularMes(aplicarMedidas(casa, sinMedidas()))).toEqual(base)
  })
  it('60 € menos son 2 días más', () => {
    const r = simularMes(aplicarMedidas(casa, { ...sinMedidas(), menos: { luz: 20_00, movil: 15_00, suscripciones: 25_00 } }))
    expect([diasGanados(base, r), r.llegaAl, r.faltan]).toEqual([2, 26, 90_00])
  })
  it('nunca se quita más de lo que se gasta', () => {
    const r = simularMes(aplicarMedidas(casa, { ...sinMedidas(), menos: { suscripciones: 9999_00 } }))
    expect(r.gastos).toBe(base.gastos - 25_00)
  })
  it('mover un recibo gana días, pero no cambia lo que falta', () => {
    const r = simularMes(aplicarMedidas(casa, { ...sinMedidas(), dias: { deudas: 29 } }))
    expect(diasGanados(base, r)).toBe(4)
    expect(r.faltan).toBe(base.faltan)
  })
  it('una ayuda suma como un cobro más', () => {
    const r = simularMes(aplicarMedidas(casa, { ...sinMedidas(), ayuda: { cents: 150_00, dia: 10 } }))
    expect([r.llegaAl, r.faltan]).toEqual([30, 0])
  })
})

describe('plan de la semana', () => {
  it('siempre hay entre 1 y 3 pasos, incluso vacío', () => {
    for (const c of [casaDeEjemplo(), casaVacia(), { ...casaDeEjemplo(), impago: true }])
      expect(planSemana(c, sinMedidas())).toHaveLength(3)
  })
  it('orden: vivienda, suministros, comida', () => {
    expect(planSemana(casaDeEjemplo(), sinMedidas()).map((p) => p.id)).toEqual(['aparta-casa', 'mira-luz', 'lista'])
  })
  it('suministros y comida van antes que lo demás', () => {
    const m = { ...sinMedidas(), menos: { suscripciones: 25_00, comida: 40_00, luz: 10_00, movil: 5_00 } }
    expect(planSemana(casaDeEjemplo(), m).map((p) => p.id)).toEqual(['luz', 'comida', 'suscripciones'])
  })
  it('si es grave, primero los servicios sociales', () => {
    expect(planSemana({ ...casaDeEjemplo(), impago: true }, sinMedidas())[0].id).toBe('servicios-sociales')
  })
})

describe('dinero', () => {
  it('escribe como en España', () => {
    expect([euros(123456), euros(15000), euros(0), euros(150000), euros(1234567890), euros(5), euros(-250)])
      .toEqual(['1.234,56\u00a0€', '150\u00a0€', '0\u00a0€', '1.500\u00a0€', '12.345.678,90\u00a0€', '0,05\u00a0€', '−2,50\u00a0€'])
  })
  it('lee lo que escribe la gente', () => {
    expect(['1.234,56', '1234.5', '1.200', '60 €', '', 'abc', '-5', '12,'].map(leerEuros))
      .toEqual([123456, 123450, 120000, 6000, null, null, null, 1200])
  })
  it('el resumen para el correo marca lo estimado', () => {
    const c = casaDeEjemplo()
    c.partidas.agua.noLoSe = true
    const t = resumenTexto(c, simularMes(escenario(c)), null)
    expect(t).toMatch(/Agua: .*\(estimado\)/)
  })
})
