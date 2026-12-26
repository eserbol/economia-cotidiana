import { renderToString } from 'react-dom/server'
import { Baldosa } from './componentes/Baldosa'
import { Dibujo } from './componentes/Objetos'
import { NO_ENCONTRADA, PAGINAS, type Pagina } from './contenido/paginas'
import { Web } from './paginas/indice'

export { PAGINAS, NO_ENCONTRADA }
export const pintar = (ruta: string) => renderToString(<Web ruta={ruta} />)

/** Cartel de 1200 × 630 para compartir. Lo fotografía scripts/imagenes.mjs. */
export const cartel = (p: Pagina) => renderToString(
  <div className="flex h-[630px] w-[1200px] bg-albero">
    <div className="flex flex-1 flex-col justify-between p-16">
      <p className="font-rotulo text-[40px] leading-none font-extrabold">Economía Cotidiana</p>
      <p className="font-rotulo text-[112px] leading-[.95] font-extrabold text-balance">{p.cartel}</p>
      <p className="text-[32px] font-semibold">por Emilio · La primera sesión es gratis</p>
    </div>
    <div className="grid w-[420px] grid-cols-2 grid-rows-3 border-l-4 border-tinta">
      {[0, 2, 3, -1, 4, 1].map((t, i) => <span key={i} className="relative overflow-hidden border-2 border-tinta">{t < 0 ? <span className="absolute inset-0 bg-cal p-8"><Dibujo que={p.objeto} className="size-full" /></span> : <Baldosa tipo={t} />}</span>)}
    </div>
  </div>,
)
