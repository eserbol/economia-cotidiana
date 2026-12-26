import { useCallback, useEffect, useRef, useState } from 'react'
import { casaDeEjemplo, escenario } from '../calculo/casa'
import { simularMes } from '../calculo/mes'
import { titular } from '../calculo/resumen'
import { Foto, imagen } from '../componentes/Objetos'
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
      <section className="relative lg:h-[min(62.5vw,58rem)] lg:min-h-[40rem]">
        <div className="marco relative z-10 pt-7 pb-6 lg:pt-32">
          <h1 className="text-[clamp(3.2rem,20vw,8.6rem)]! leading-[.93]! lg:leading-[.84]! lg:text-[clamp(6rem,9.6vw,9.4rem)]!">¿A qué día llegas?</h1>
          <div className="mt-6 lg:mt-8 lg:flex lg:items-center lg:gap-8">
            <a href="/tu-mes/" className="boton w-full px-9! py-4! text-[1.15rem]! sm:w-auto">Ver mi mes</a>
            <p className="mt-4 max-w-[25rem] text-[1.12rem] leading-snug lg:mt-0">Pon lo que entra y lo que sale en casa, y mira hasta qué día alcanza. Son dos minutos, es gratis y no hay que registrarse.</p>
          </div>
        </div>
        <picture>
          <source media="(min-width: 58rem)" srcSet={`${imagen('ancha-p')} 1500w, ${imagen('ancha-g')} 2400w`} sizes="100vw" width={2400} height={1500} />
          <img src={imagen('alta-p')} srcSet={`${imagen('alta-p')} 800w, ${imagen('alta-g')} 1000w`} sizes="100vw" width={1000} height={1160} alt="" fetchPriority="high" className="aspect-[10/9] w-full object-cover object-[50%_22%] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full lg:object-bottom" />
        </picture>
      </section>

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
