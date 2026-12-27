import { useCallback, useEffect, useRef, useState } from 'react'
import { casaDeEjemplo, escenario } from '../calculo/casa'
import { simularMes } from '../calculo/mes'
import { titular } from '../calculo/resumen'
import { Portada } from '../componentes/Portada'
import { Foto } from '../componentes/Objetos'
import { Tablero } from '../componentes/Tablero'
import { Servicios } from '../componentes/Tique'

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
      <Portada />

      <section className="marco grid grid-cols-1 gap-x-16 gap-y-10 py-16 lg:grid-cols-[1fr_20rem] lg:py-28">
        <div ref={caja}><Tablero mes={mes} partida={viaje} alAcabar={acaba} /></div>
        <div className="-order-1 lg:order-none">
          <h2 className={`transition-opacity ${llegado ? '' : 'opacity-0'}`}><span className="block text-[1.7rem]">Llegas al día</span><span className="block text-[9.5rem] leading-[.8] tracking-[-.04em]">{mes.llegaAl}</span></h2>
          <p className={`mt-5 text-[1.35rem] font-semibold ${llegado ? '' : 'opacity-0'}`}>{t.falta}.</p>
          <p className="mt-5 border-t border-linea pt-4">Esta familia es inventada: entran 1.500 € y salen 1.650 €. El monedero cruza el mes, paga cada recibo y se para donde se acaba el dinero.</p>
          <p className="mt-3">Después puedes mover gastos y fechas, y ver cuántos días ganas.</p>
        </div>
      </section>

      <section className="grid grid-cols-1 items-stretch bg-yeso lg:grid-cols-[1.15fr_1fr]">
        <Foto que="mesa" w={1500} h={1000} sizes="(min-width: 58rem) 54vw, 100vw" className="h-full max-h-[26rem] w-full lg:max-h-none lg:min-h-[38rem]" />
        <div className="w-[min(100%-2.2rem,33rem)] justify-self-center py-12 lg:w-auto lg:max-w-[35rem] lg:self-center lg:justify-self-start lg:px-16 lg:py-20">
          <h2>Si quieres, lo miramos juntos</h2>
          <div className="carta mt-6 grid gap-4">
            <p>Soy Emilio. La primera vez hablamos por teléfono y es gratis. Me cuentas lo que entra, lo que sale y lo que más te preocupa, y te digo por dónde empezaría yo.</p>
            <p>Si con eso te vale, ahí se queda. No tienes que contratar nada ni darme explicaciones.</p>
          </div>
          <a href="/primera-sesion/" className="boton mt-8 w-full sm:w-auto">Pedir mi sesión gratis</a>
        </div>
      </section>

      <section className="marco py-16 lg:py-28">
        <h2 className="mb-8">Servicios y precios</h2>
        <Servicios />
        <p className="mt-10 max-w-[44rem] text-[1.12rem]"><strong>Si hay recibos sin pagar o no llega para comer,</strong> empieza por las ayudas públicas. He reunido las principales, con sus enlaces oficiales: <a href="/ayudas/">qué ayudas hay y cómo se piden</a>.</p>
      </section>
    </>
  )
}
