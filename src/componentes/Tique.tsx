import { Pendiente } from './Pendiente'

const SERVICIOS: [string, string, string | null][] = [
  ['Primera sesión', 'Hablamos por teléfono y miramos tus números. No obliga a nada.', 'Gratis'],
  ['Diagnóstico', 'Repasamos juntos todos los gastos de casa, recibo a recibo. Te llevas un plan por escrito. Un solo pago.', null],
  ['Acompañamiento', 'Cada mes vemos qué ha pasado y qué toca ahora.', null],
  ['Talleres', 'Para asociaciones, colegios y vecinos. Economía de casa contada en claro.', null],
]

/** Tabla de servicios. Se usa en la portada y en «Cómo trabajo». */
export function Servicios() {
  return (
    <dl className="border-t-2 border-tinta">
      {SERVICIOS.map(([a, d, p]) => (
        <div key={a} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-1.5 border-b border-linea py-5 md:grid-cols-[17rem_1fr_9rem]">
          <dt className="font-rotulo text-[1.65rem] leading-tight">{a}</dt>
          <dd className="order-last col-span-2 max-w-[34rem] md:order-none md:col-span-1">{d}</dd>
          <dd className="text-right text-[1.1rem] font-semibold">{p ?? <Pendiente />}</dd>
        </div>
      ))}
    </dl>
  )
}
