import { Formulario } from '../componentes/Formulario'
import { Escena } from '../componentes/Objetos'
import { resumenTexto } from '../calculo/resumen'
import { useCasa } from '../estado'

export function PrimeraSesion() {
  const e = useCasa()
  return (
    <div className="marco grid grid-cols-1 items-start gap-x-14 gap-y-8 py-10 lg:grid-cols-[22rem_1fr] lg:py-14">
      <div>
        <h1>¿Lo miramos juntos?</h1>
        <p className="mt-4 text-[1.2rem]"><strong>La primera sesión es gratis.</strong> Deja tu teléfono y te llamo yo, Emilio.</p>
        <ul className="mt-5 grid gap-2">{['No tienes que preparar nada.', 'No te obliga a nada.', 'No pido datos del banco.'].map((x) => <li key={x} className="border-l-2 border-verde pl-3">{x}</li>)}</ul>
        <Escena que="llamada" w={1100} h={733} sizes="24rem" className="mt-6 hidden w-full lg:block" />
        {e.grave.grave && <p className="mt-6 rounded-xl border border-linea bg-rosa p-4">Por lo que has puesto, mira primero las <a className="text-tinta" href="/ayudas/">ayudas gratuitas</a>.</p>}
      </div>
      <Formulario resultado={!e.listo || e.casa.esEjemplo || e.antes.sinDatos ? null : resumenTexto(e.casa, e.antes, e.cambios ? e.despues : null)} />
    </div>
  )
}

