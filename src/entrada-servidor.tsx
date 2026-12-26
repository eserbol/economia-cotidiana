import { renderToString } from 'react-dom/server'
import { imagen } from './componentes/Objetos'
import { NO_ENCONTRADA, PAGINAS, type Pagina } from './contenido/paginas'
import { Web } from './paginas/indice'

export { PAGINAS, NO_ENCONTRADA }
export const pintar = (ruta: string) => renderToString(<Web ruta={ruta} />)

/** Cartel de 1200 × 630 para compartir. Lo fotografía scripts/imagenes.mjs. */
export const cartel = (p: Pagina) => renderToString(
  <div className="relative flex h-[630px] w-[1200px] overflow-hidden bg-verde text-blanco">
    <div className="relative z-10 flex w-[640px] flex-none flex-col justify-between py-16 pl-16">
      <p className="font-rotulo text-[36px] leading-none font-extrabold">Economía Cotidiana</p>
      <p className="font-rotulo text-[92px] leading-none font-extrabold tracking-tight text-balance">{p.cartel}</p>
      <p className="text-[29px]">por Emilio · La primera sesión es gratis</p>
    </div>
    {p.objeto === 'monedero' || p.objeto === 'calendario'
      ? <img src={imagen('tablero-g')} alt="" className="absolute top-[40px] -right-[150px] w-[790px] max-w-none" />
      : <img src={imagen(`${p.objeto}-512`)} alt="" className="absolute top-[85px] right-[40px] w-[460px]" />}
  </div>,
)
