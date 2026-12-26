import { useEffect, useId, useState } from 'react'
import { leerEuros, numero, type Cents } from '../calculo/dinero'
import { AYUDAS, CONSULTA } from '../contenido/ayudas'
import { Dibujo } from './Objetos'

export function CampoEuros({ valor, alCambiar, etiqueta, id, placeholder = '0', describe }: {
  valor: Cents | null; alCambiar: (c: Cents | null) => void; etiqueta?: string; id?: string; placeholder?: string; describe?: string
}) {
  const [texto, ponTexto] = useState(valor === null ? '' : numero(valor))
  const [dentro, ponDentro] = useState(false)
  const [mal, ponMal] = useState(false)
  const propio = useId()
  useEffect(() => { if (!dentro) { ponTexto(valor === null ? '' : numero(valor)); ponMal(false) } }, [valor, dentro])
  return (
    <div>
      <div className="relative">
        <input
          id={id} className="campo pr-9 text-right font-semibold" inputMode="decimal" autoComplete="off" placeholder={placeholder}
          aria-label={etiqueta} aria-invalid={mal || undefined} aria-describedby={[mal ? propio : '', describe ?? ''].join(' ').trim() || undefined}
          value={texto} onFocus={(e) => { ponDentro(true); e.target.select() }}
          onChange={(e) => {
            ponTexto(e.target.value)
            const c = leerEuros(e.target.value)
            const malo = c === null && e.target.value.trim() !== ''
            ponMal(malo)
            if (!malo) alCambiar(c)
          }}
          onBlur={() => ponDentro(false)}
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2" aria-hidden="true">€</span>
      </div>
      {mal && <p id={propio} className="mt-1 text-[.9rem] font-semibold text-almagre">Solo números. Por ejemplo: 45,50</p>}
    </div>
  )
}

export function ElegirDia({ valor, alCambiar, etiqueta }: { valor: number; alCambiar: (d: number) => void; etiqueta: string }) {
  return (
    <select className="campo" aria-label={etiqueta} value={valor} onChange={(e) => alCambiar(Number(e.target.value))}>
      {Array.from({ length: 30 }, (_, i) => <option key={i} value={i + 1}>Día {i + 1}{i === 29 ? ' o 31' : ''}</option>)}
    </select>
  )
}

export function ListaAyudas({ nivel = 3 }: { nivel?: 2 | 3 }) {
  const H = `h${nivel}` as 'h2' | 'h3'
  return (
    <>
      <ul className="divide-y-2 divide-tinta">
        {AYUDAS.map((a) => (
          <li key={a.id} id={a.id} className="grid gap-x-5 gap-y-2 py-6 sm:grid-cols-[4.2rem_1fr]">
            <Dibujo que={a.objeto} className="size-14 sm:size-[4.2rem]" />
            <div>
              <H className="text-[1.4rem]">{a.titulo}</H>
              <p className="mt-2">{a.que}</p>
              <p className="mt-2"><strong>Para quién:</strong> {a.quien}</p>
              <p className="mt-2"><strong>Cómo pedirlo:</strong> {a.como}</p>
              {a.ojo && <p className="mt-2 border-l-4 border-almagre pl-3">{a.ojo}</p>}
              <ul className="mt-2">
                {a.enlaces.map((e) => <li key={e.url}><a className="enlace" href={e.url} rel="noopener" target="_blank">{e.texto}<span className="sr-only"> (se abre en otra pestaña)</span></a></li>)}
              </ul>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-[.95rem]">Datos consultados en webs oficiales el {CONSULTA}. Las normas cambian: confírmalo en el enlace antes de pedir nada.</p>
    </>
  )
}
