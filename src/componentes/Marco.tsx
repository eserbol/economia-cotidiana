import type { ReactNode } from 'react'
import { Baldosa } from './Baldosa'

const MENU = [['/tu-mes/', 'Tu mes'], ['/como-trabajo/', 'Cómo trabajo'], ['/quien-soy/', 'Quién soy'], ['/preguntas/', 'Preguntas'], ['/ayudas/', 'Ayudas']]

export function Marca() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid size-10 flex-none grid-cols-2 overflow-hidden rounded-md border-2 border-tinta" aria-hidden="true"><Baldosa tipo={0} /><Baldosa tipo={3} /><Baldosa tipo={2} /><span className="bg-cemento" /></span>
      <span className="font-rotulo text-[1.2rem] leading-[1] font-extrabold">Economía<br />Cotidiana</span>
    </span>
  )
}

export function Marco({ ruta, children }: { ruta: string; children: ReactNode }) {
  const enlaces = (c: string) => MENU.map(([a, t]) => <li key={a}><a href={a} aria-current={ruta === a ? 'page' : undefined} className={`${c} text-tinta ${ruta === a ? 'font-bold underline decoration-almagre decoration-4' : 'no-underline hover:underline'}`}>{t}</a></li>)
  return (
    <>
      <a href="#contenido" className="absolute -top-24 left-3 z-50 rounded-b-lg bg-tinta px-4 py-3 text-blanco focus:top-0">Ir al contenido</a>
      <header className={`border-b-2 border-tinta ${ruta === '/' ? 'bg-albero' : 'bg-cal'}`}>
        <div className="marco flex flex-wrap items-center justify-between py-3">
          <a href="/" className="text-tinta no-underline" aria-label="Economía Cotidiana, inicio"><Marca /></a>
          <nav aria-label="Principal" className="hidden lg:block"><ul className="flex items-center gap-5">{enlaces('inline-flex min-h-11 items-center')}<li><a className="boton min-h-11! py-1.5!" href="/primera-sesion/">Sesión gratis</a></li></ul></nav>
          <details className="group contents lg:hidden">
            <summary className="ml-auto flex min-h-11 list-none items-center rounded-lg border-2 border-b-4 border-tinta bg-blanco px-4 font-bold lg:hidden [&::-webkit-details-marker]:hidden"><span className="group-open:hidden">Menú</span><span className="hidden group-open:inline">Cerrar</span></summary>
            <nav aria-label="Principal, en el móvil" className="w-full basis-full pt-3 lg:hidden"><ul className="grid">{enlaces('flex min-h-12 items-center border-t-2 border-tinta text-[1.1rem]')}<li className="border-t-2 border-tinta py-3"><a className="boton w-full" href="/primera-sesion/">Pedir sesión gratis</a></li></ul></nav>
          </details>
        </div>
      </header>
      <main id="contenido" tabIndex={-1}>{children}</main>
      <footer className="border-t-2 border-tinta bg-tinta text-blanco">
        <div className="marco grid gap-8 py-10 md:grid-cols-[1.3fr_1fr_1fr]">
          <div><p className="font-rotulo text-[1.5rem] leading-tight">Economía Cotidiana</p><p>por Emilio</p><p className="mt-3 max-w-[24rem] text-[1rem]">Educación y organización del dinero de casa. Aquí no se venden préstamos, seguros ni inversiones.</p></div>
          <ul>{MENU.map(([a, t]) => <li key={a}><a className="inline-flex min-h-10 items-center text-blanco" href={a}>{t}</a></li>)}<li><a className="inline-flex min-h-10 items-center text-blanco" href="/primera-sesion/">Primera sesión gratis</a></li></ul>
          <ul><li><a className="inline-flex min-h-10 items-center text-blanco" href="/aviso-legal/">Aviso legal</a></li><li><a className="inline-flex min-h-10 items-center text-blanco" href="/privacidad/">Privacidad</a></li><li><a className="inline-flex min-h-10 items-center text-blanco" href="/cookies/">Cookies</a></li></ul>
        </div>
      </footer>
    </>
  )
}
