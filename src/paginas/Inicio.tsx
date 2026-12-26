import { useCallback, useEffect, useState } from 'react'
import { casaDeEjemplo, escenario } from '../calculo/casa'
import { simularMes } from '../calculo/mes'
import { titular } from '../calculo/resumen'
import { Dibujo } from '../componentes/Objetos'
import { Tablero } from '../componentes/Tablero'
import { Tique } from '../componentes/Tique'

const mes = simularMes(escenario(casaDeEjemplo()))
const t = titular(mes)

export function Inicio() {
  const [viaje, ponViaje] = useState(0)
  const [hecho, ponHecho] = useState(0)
  const llegado = hecho >= viaje
  useEffect(() => ponViaje(1), [])
  const acaba = useCallback(() => ponHecho(1), [])
  return (
    <>
      <section className="border-b-2 border-tinta bg-albero">
        <div className="marco grid grid-cols-1 items-center gap-x-12 gap-y-8 pt-8 pb-12 lg:grid-cols-[24rem_1fr] lg:pt-14 lg:pb-16">
          <div>
            <h1 className="text-[clamp(3.1rem,14vw,5.6rem)]! leading-[.95]!">¿A qué día llegas?</h1>
            <p className="mt-7 text-[1.25rem] leading-snug">Pon lo que entra y lo que sale. En dos minutos ves dónde se acaba el dinero y qué puedes mover.</p>
            <a href="/tu-mes/" className="boton mt-6 w-full text-[1.2rem]! sm:w-auto">Ver mi mes</a>
            <p className="mt-3">Gratis, sin registro y sin notas.</p>
          </div>
          <div>
            <p className="mb-3 flex flex-wrap items-baseline gap-x-3"><span className="marca">Familia inventada</span></p>
            <Tablero mes={mes} partida={viaje} alAcabar={acaba} />
            <p className={`mt-3 font-rotulo text-[clamp(1.5rem,5.5vw,2rem)] leading-tight ${llegado ? '' : 'invisible'}`}>{t.llegas}. {t.falta}.</p>
          </div>
        </div>
      </section>

      <section className="marco py-14 lg:py-20">
        <h2>No es que lo hagas mal. Es que no cuadra.</h2>
        <p className="mt-4 max-w-[38rem] text-[1.15rem]">Cuando el dinero no llega, apretar los dientes no lo arregla. Verlo en un tablero sí ayuda: sabes qué día se acaba, cuánto falta y por dónde empezar.</p>
        <ol className="mt-9 grid gap-y-7 lg:grid-cols-3 lg:gap-x-10">
          {[['nevera', 'Pones tu casa', 'Lo que entra y lo que sale, a ojo. Lo que no sepas, lo dejas en «no lo sé».'], ['monedero', 'El dinero camina', 'Cada baldosa es un día. El monedero paga y se para donde se acaba.'], ['cesta', 'Ganas días', 'Pruebas ideas, ves cuántos días sumas y te llevas tres pasos para esta semana.']].map(([o, a, b]) => (
            <li key={a} className="grid grid-cols-[4.5rem_1fr] items-start gap-4 border-t-2 border-tinta pt-5"><Dibujo que={o} className="size-[4.5rem]" /><div><h3>{a}</h3><p className="mt-1">{b}</p></div></li>
          ))}
        </ol>
      </section>

      <section className="border-y-2 border-tinta bg-verde">
        <div className="marco grid grid-cols-1 items-center gap-10 py-14 lg:grid-cols-[1fr_26rem] lg:py-20">
          <div className="text-blanco">
            <h2>Y si quieres, lo miramos juntos</h2>
            <p className="mt-4 text-[1.15rem]">Me llamo Emilio. La primera sesión es gratis: hablamos por teléfono, vemos tus números y te digo por dónde empezaría yo.</p>
            <p className="mt-3 text-[1.15rem]">Después no tienes que contratar nada. Si ahí ya te vale, perfecto.</p>
            <a href="/primera-sesion/" className="boton mt-6 w-full bg-albero! text-tinta! sm:w-auto">Pedir mi sesión gratis</a>
          </div>
          <Tique />
        </div>
      </section>

      <section className="border-b-2 border-tinta bg-rosa">
        <div className="marco grid grid-cols-1 items-center gap-5 py-10 sm:grid-cols-[5.5rem_1fr_auto]">
          <Dibujo que="bombilla" className="size-20" />
          <div><h2 className="text-[1.7rem]!">¿Hay recibos sin pagar o falta para comer?</h2><p className="mt-2">Hay ayudas públicas para eso. Te cuento cuáles son y cómo se piden.</p></div>
          <a href="/ayudas/" className="boton boton-claro">Ver ayudas gratuitas</a>
        </div>
      </section>
    </>
  )
}
