import { renderToString } from 'react-dom/server'
import { imagen } from './componentes/Objetos'
import { NO_ENCONTRADA, PAGINAS, type Pagina } from './contenido/paginas'
import { Web } from './paginas/indice'

export { PAGINAS, NO_ENCONTRADA }
export const pintar = (ruta: string) => renderToString(<Web ruta={ruta} />)

/** Cartel de 1200 × 630 para compartir. Lo fotografía scripts/imagenes.mjs. */
export const cartel = (p: Pagina) => renderToString(
  <div className="relative h-[630px] w-[1200px] overflow-hidden">
    <img src={imagen('ancha-g')} alt="" className="absolute inset-0 size-full object-cover object-bottom" />
    <div className="relative px-14 pt-9">
      <p className="font-rotulo text-[34px] leading-none">Economía Cotidiana</p>
      <p className="mt-5 font-rotulo text-[104px] leading-[.86]">{p.cartel}</p>
    </div>
  </div>,
)
