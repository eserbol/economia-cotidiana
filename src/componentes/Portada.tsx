import { useEffect, useRef, useState } from 'react'
import type { Escena } from './portada3d'
import { imagen } from './Objetos'

/**
 * Foto primero, siempre. En ordenadores, después, la misma escena en 3D: al bajar,
 * la cámara se acerca y las seis baldosas que faltan se van colocando.
 */
export function Portada() {
  const zona = useRef<HTMLElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const [en3d, pon3d] = useState(false)
  const [acto, ponActo] = useState(0)

  useEffect(() => {
    let escena: Escena | null = null
    let fuera = false
    const mira = () => {
      const z = zona.current!
      const largo = z.offsetHeight - (z.firstElementChild as HTMLElement).offsetHeight
      const p = largo > 0 ? Math.min(1, Math.max(0, (scrollY - z.offsetTop - Math.max(0, z.firstElementChild!.clientHeight - innerHeight)) / largo)) : 0
      escena?.avance(p)
      ponActo(p < .12 ? 0 : p < .42 ? 1 : 2)
    }
    const empieza = async () => {
      const m = await import('./portada3d')
      if (fuera || !m.conviene()) return
      const e = await m.monta(lienzo.current!, (que) => {
        if (fuera) return
        if (que === 'fuera') { removeEventListener('scroll', mira); ponActo(0); pon3d(false) }
        // Si ya ha empezado a bajar, no se le mueve la página.
        else if (scrollY < 8) { pon3d(true); addEventListener('scroll', mira, { passive: true }) }
      }).catch(() => null)
      if (fuera) e?.cierra(); else escena = e
    }
    const grande = matchMedia('(min-width: 58rem)').matches
    const cuando = () => { if (grande) ('requestIdleCallback' in window ? requestIdleCallback(empieza, { timeout: 2500 }) : setTimeout(empieza, 600)) }
    if (document.readyState === 'complete') cuando(); else addEventListener('load', cuando, { once: true })
    return () => { fuera = true; removeEventListener('scroll', mira); removeEventListener('load', cuando); escena?.cierra() }
  }, [])

  return (
    <section ref={zona} className={`portada ${en3d ? 'portada-3d' : ''}`} data-acto={acto}>
      <div className="portada-cuadro">
        <div className="marco relative z-10 pt-7 pb-6 lg:pt-32">
          <div className="relative">
            <h1 className="portada-titulo text-[clamp(3.2rem,20vw,8.6rem)]! leading-[.93]! lg:text-[clamp(6rem,9.6vw,9.4rem)]! lg:leading-[.84]!">¿A qué día llegas?</h1>
            {en3d && <div aria-hidden="true" className="portada-frases font-rotulo"><p>El día 24 se acaba el dinero.</p><p>Aquí pruebas qué puedes mover.</p></div>}
          </div>
          <div className="mt-6 lg:mt-8 lg:flex lg:items-center lg:gap-8">
            <a href="/tu-mes/" className="boton w-full px-9! py-4! text-[1.15rem]! sm:w-auto">Ver mi mes</a>
            <p className="portada-texto mt-4 max-w-[25rem] text-[1.12rem] leading-snug lg:mt-0">Pon lo que entra y lo que sale en casa, y mira hasta qué día alcanza. Son dos minutos, es gratis y no hay que registrarse.</p>
          </div>
        </div>
        <picture>
          <source media="(min-width: 58rem)" srcSet={`${imagen('ancha-p')} 1500w, ${imagen('ancha-g')} 2400w`} sizes="100vw" width={2400} height={1500} />
          <img src={imagen('alta-p')} srcSet={`${imagen('alta-p')} 800w, ${imagen('alta-g')} 1000w`} sizes="100vw" width={1000} height={1160} alt="" fetchPriority="high" className="aspect-[10/9] w-full object-cover object-[50%_22%] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full lg:object-bottom" />
        </picture>
        <canvas ref={lienzo} aria-hidden="true" className="portada-lienzo" />
      </div>
    </section>
  )
}
