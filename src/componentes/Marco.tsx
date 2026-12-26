import type { ReactNode } from 'react'
import { Baldosa } from './Baldosa'

const MENU = [['/tu-mes/', 'Tu mes'], ['/como-trabajo/', 'Cómo trabajo'], ['/quien-soy/', 'Quién soy'], ['/preguntas/', 'Preguntas'], ['/ayudas/', 'Ayudas']]

export function Marca() {
  return (
    <span className="inline-flex items-center gap-3">
      <span className="block size-8 flex-none" aria-hidden="true"><Baldosa tipo={3} /></span>
      <span className="font-rotulo text-[1.35rem] leading-none">Economía Cotidiana</span>
    </span>
  )
}

export function Marco({ ruta, children }: { ruta: string; children: ReactNode }) {
  const enlaces = (c: string) => MENU.map(([a, t]) => <li key={a}><a href={a} aria-current={ruta === a ? 'page' : undefined} className={`${c} text-tinta ${ruta === a ? 'font-semibold underline decoration-azul decoration-2 underline-offset-8' : 'no-underline hover:underline'}`}>{t}</a></li>)
  return (
    <>
      <a href="#contenido" className="absolute -top-24 left-3 z-50 rounded-b-lg bg-tinta px-4 py-3 text-blanco focus:top-0">Ir al contenido</a>
      <header className={ruta === '/' ? 'relative z-20 lg:absolute lg:inset-x-0 lg:top-0' : 'border-b border-linea'}>
        <div className="marco flex flex-wrap items-center justify-between py-4">
          <a href="/" className="text-tinta no-underline" aria-label="Economía Cotidiana, inicio"><Marca /></a>
          <nav aria-label="Principal" className="hidden lg:block"><ul className="flex items-center gap-7">{enlaces('inline-flex min-h-11 items-center')}<li><a className="boton min-h-11! px-5! py-1.5!" href="/primera-sesion/">Pedir sesión gratis</a></li></ul></nav>
          <details className="group contents lg:hidden">
            <summary className="ml-auto flex min-h-11 list-none items-center rounded-lg border border-borde bg-blanco px-4 font-semibold lg:hidden [&::-webkit-details-marker]:hidden"><span className="group-open:hidden">Menú</span><span className="hidden group-open:inline">Cerrar</span></summary>
            <nav aria-label="Principal, en el móvil" className="w-full basis-full pt-3 lg:hidden"><ul className="grid">{enlaces('flex min-h-12 items-center border-t border-linea text-[1.1rem]')}<li className="border-t border-linea py-3"><a className="boton w-full" href="/primera-sesion/">Pedir sesión gratis</a></li></ul></nav>
          </details>
        </div>
      </header>
      <main id="contenido" tabIndex={-1}>{children}</main>
      <footer className="bg-azul text-blanco">
        <div className="marco grid gap-x-10 gap-y-10 pt-14 pb-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <p className="max-w-[26rem]"><span className="block font-rotulo text-[2.1rem] leading-none">Economía Cotidiana</span><span className="mt-4 block">Educación y organización del dinero de casa, por Emilio. Aquí no se venden préstamos, seguros ni inversiones.</span></p>
          <ul>{[...MENU, ['/primera-sesion/', 'Primera sesión gratis']].map(([a, t]) => <li key={a}><a className="inline-flex min-h-10 items-center text-blanco" href={a}>{t}</a></li>)}</ul>
          <ul>{[['/aviso-legal/', 'Aviso legal'], ['/privacidad/', 'Privacidad'], ['/cookies/', 'Cookies']].map(([a, t]) => <li key={a}><a className="inline-flex min-h-10 items-center text-blanco" href={a}>{t}</a></li>)}</ul>
        </div>
      </footer>
    </>
  )
}
