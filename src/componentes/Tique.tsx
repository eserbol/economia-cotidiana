import { Pendiente } from './Pendiente'

export function Tique() {
  return (
    <div className="tique my-3 text-tinta">
      <p className="text-center font-rotulo text-[1.5rem] leading-tight">Economía Cotidiana</p>
      <p className="border-b-2 border-dashed border-tinta pb-3 text-center">por Emilio</p>
      <dl>
        {[['Primera sesión', '0\u00a0€', 'Por teléfono. No obliga a nada.'], ['Diagnóstico', null, 'Un solo pago.'], ['Acompañamiento', null, 'Cada mes.'], ['Talleres', null, 'En grupo.']].map(([a, p, d], i) => (
          <div key={a} className={`flex flex-wrap items-baseline justify-between gap-x-3 border-b-2 border-dashed border-tinta py-3 ${i === 0 ? '-mx-3 bg-albero px-3' : ''}`}>
            <dt className="font-bold">{a}</dt><dd className="text-right font-bold">{p ?? <Pendiente />}</dd><dd className="w-full text-[1rem]">{d}</dd>
          </div>
        ))}
      </dl>
      <p className="pt-3 text-center text-[1rem]">Solo se paga lo que se decide después.</p>
    </div>
  )
}

