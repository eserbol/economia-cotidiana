/** Objetos de casa en 3D, modelados en arte/objetos.py. */
export const imagen = (n: string) => `${import.meta.env.BASE_URL}img/${n}.webp`

export function Dibujo({ que, className = '', pronto = false }: { que: string; className?: string; pronto?: boolean }) {
  return <img src={imagen(`${que}-128`)} srcSet={`${imagen(`${que}-128`)} 128w, ${imagen(`${que}-256`)} 256w`} sizes="80px" width={128} height={128} alt="" loading={pronto ? undefined : 'lazy'} decoding="async" draggable={false} className={`object-contain ${className}`} />
}

/** Composición grande. Es ambiente: no aporta datos, así que no lleva texto alternativo. */
export function Escena({ que, w, h, className = '', sizes, primera = false }: { que: string; w: number; h: number; className?: string; sizes: string; primera?: boolean }) {
  return <img src={imagen(`${que}-p`)} srcSet={`${imagen(`${que}-p`)} 720w, ${imagen(`${que}-g`)} ${w}w`} sizes={sizes} width={w} height={h} alt="" loading={primera ? undefined : 'lazy'} fetchPriority={primera ? 'high' : undefined} decoding="async" className={`${primera ? '' : 'funde'} ${className}`} />
}

export const objetoDe: Record<string, string> = {
  vivienda: 'llaves', luz: 'bombilla', agua: 'grifo', comida: 'nevera', transporte: 'bus', hijos: 'mochila',
  movil: 'movil', suscripciones: 'tele', deudas: 'recibo', otros: 'monedero', cobro: 'sobre', ayuda: 'telefono',
}
