import { useCallback, useEffect, useRef, useState } from 'react'
import { casaDeEjemplo, escenario } from '../calculo/casa'
import { simularMes } from '../calculo/mes'
import { titular } from '../calculo/resumen'
import { Dibujo, Escena } from '../componentes/Objetos'
import { Tablero } from '../componentes/Tablero'
import { Tique } from '../componentes/Tique'

const mes = simularMes(escenario(casaDeEjemplo()))
const t = titular(mes)

export function Inicio() {
  const [viaje, ponViaje] = useState(0)
  const [hecho, ponHecho] = useState(0)
  const llegado = hecho >= viaje
  const caja = useRef<HTMLDivElement>(null)
  // El monedero sale cuando el tablero está a la vista, no antes.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const o = new IntersectionObserver((v) => { if (v[0].isIntersecting) { ponViaje(1); o.disconnect() } }, { threshold: .45 })
    o.observe(caja.current!)
    return () => o.disconnect()
  }, [])
  const acaba = useCallback(() => ponHecho(1), [])
  return (
    <>
      <section className="overflow-hidden bg-verde text-blanco">
        <div className="marco grid grid-cols-1 items-center gap-x-8 pt-10 lg:grid-cols-[25rem_1fr] lg:py-10">
          <div className="relative z-10">
            <h1 className="text-[clamp(2.9rem,12.5vw,4.7rem)]! leading-[1]!">¿A qué día llegas?</h1>
            <p className="mt-5 text-[1.2rem] leading-relaxed text-blanco/90">Pon lo que entra y lo que sale. En dos minutos ves dónde se acaba el dinero y qué puedes mover.</p>
            <a href="/tu-mes/" className="boton boton-albero mt-7 w-full text-[1.1rem]! sm:w-auto">Ver mi mes</a>
            <p className="mt-3 text-blanco/90">Gratis, sin registro y sin notas.</p>
          </div>
          <Escena que="tablero" w={1400} h={927} primera sizes="(min-width: 58rem) 52vw, 100vw" className="-mx-4 mt-3 w-[calc(100%+2rem)] max-w-none lg:mt-0 lg:-mr-16 lg:ml-0 lg:w-[calc(100%+4rem)]" />
        </div>
      </section>

      <section className="marco py-14 lg:py-20">
        <h2>No es que lo hagas mal. Es que no cuadra.</h2>
        <p className="mt-4 max-w-[38rem] text-[1.15rem]">Cuando el dinero no llega, apretar los dientes no lo arregla. Verlo en un tablero sí ayuda: sabes qué día se acaba, cuánto falta y por dónde empezar.</p>
        <ol className="mt-9 grid gap-y-7 lg:grid-cols-3 lg:gap-x-10">
          {[['nevera', 'Pones tu casa', 'Lo que entra y lo que sale, a ojo. Lo que no sepas, lo dejas en «no lo sé».'], ['monedero', 'El dinero camina', 'Cada baldosa es un día. El monedero paga y se para donde se acaba.'], ['cesta', 'Ganas días', 'Pruebas ideas, ves cuántos días sumas y te llevas tres pasos para esta semana.']].map(([o, a, b]) => (
            <li key={a} className="grid grid-cols-[5.5rem_1fr] items-center gap-4"><Dibujo que={o} className="size-[5.5rem]" /><div><h3>{a}</h3><p className="mt-1">{b}</p></div></li>
          ))}
        </ol>
      </section>

      <section className="bg-suave">
        <div className="marco grid grid-cols-1 items-center gap-x-14 gap-y-7 py-14 lg:grid-cols-[19rem_1fr] lg:py-20">
          <div>
            <h2>Así se ve un mes</h2>
            <p className="mt-4">Es una familia inventada: entran 1.500 € y salen 1.650 €. Cada baldosa es un día pagado.</p>
            <p className={`mt-5 font-rotulo text-[1.7rem] leading-tight font-extrabold text-verde ${llegado ? '' : 'invisible'}`}>{t.llegas}.<br />{t.falta}.</p>
          </div>
          <div ref={caja} className="rounded-2xl bg-blanco p-3.5 shadow-pieza sm:p-6"><Tablero mes={mes} partida={viaje} alAcabar={acaba} /></div>
        </div>
      </section>

      <section className="marco grid grid-cols-1 items-center gap-x-16 gap-y-10 py-14 lg:grid-cols-[1fr_25rem] lg:py-20">
        <div>
          <Escena que="llamada" w={1100} h={733} sizes="(min-width: 58rem) 36rem, 100vw" className="-ml-3 mb-3 w-full max-w-[34rem]" />
          <h2>Y si quieres, lo miramos juntos</h2>
          <p className="mt-4 text-[1.1rem]">Me llamo Emilio. La primera sesión es gratis: hablamos por teléfono, vemos tus números y te digo por dónde empezaría yo.</p>
          <p className="mt-3 text-[1.1rem]">Después no tienes que contratar nada. Si ahí ya te vale, perfecto.</p>
          <a href="/primera-sesion/" className="boton mt-6 w-full sm:w-auto">Pedir mi sesión gratis</a>
        </div>
        <Tique />
      </section>

      <section className="bg-rosa">
        <div className="marco grid grid-cols-1 items-center gap-5 py-10 sm:grid-cols-[5.5rem_1fr_auto]">
          <Dibujo que="bombilla" className="size-24" />
          <div><h2 className="text-[1.7rem]!">¿Hay recibos sin pagar o falta para comer?</h2><p className="mt-2">Hay ayudas públicas para eso. Te cuento cuáles son y cómo se piden.</p></div>
          <a href="/ayudas/" className="boton boton-claro">Ver ayudas gratuitas</a>
        </div>
      </section>
    </>
  )
}
