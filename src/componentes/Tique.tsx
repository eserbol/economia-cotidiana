import { Pendiente } from './Pendiente'

export function Tique() {
  return (
    <div className="pieza overflow-hidden">
      <h3 className="border-b border-linea px-5 py-4 text-[1.25rem] sm:px-6">Servicios y precios</h3>
      <dl>
        {[['Primera sesión', '0\u00a0€', 'Por teléfono. No obliga a nada.'], ['Diagnóstico', null, 'Un solo pago.'], ['Acompañamiento', null, 'Cada mes.'], ['Talleres', null, 'En grupo.']].map(([a, p, d], i) => (
          <div key={a} className={`flex flex-wrap items-baseline justify-between gap-x-3 border-b border-linea px-5 py-3.5 sm:px-6 ${i === 0 ? 'bg-verde text-blanco' : ''}`}>
            <dt className="font-semibold">{a}</dt><dd className="text-right font-semibold">{p ?? <Pendiente />}</dd><dd className="w-full text-[1rem]">{d}</dd>
          </div>
        ))}
      </dl>
      <p className="px-5 py-4 text-[1rem] text-tinta2 sm:px-6">Solo se paga lo que se decide después.</p>
    </div>
  )
}

