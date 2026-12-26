import { useCallback, useEffect, useMemo, useState } from 'react'
import { casaDeEjemplo, casaVacia, escenario, gravedad, sanearCasa, type Casa } from './calculo/casa'
import { aplicarMedidas, hayMedidas, sanearMedidas, sinMedidas, type Medidas } from './calculo/medidas'
import { simularMes } from './calculo/mes'

const CLAVE = 'economia-cotidiana:v1'
export const CLAVE_BORRADOR = 'economia-cotidiana:formulario'

/** El navegador puede tener el almacenamiento bloqueado: nunca debe romper la web. */
export const guardado = {
  lee(k: string, a: 'localStorage' | 'sessionStorage' = 'localStorage'): any { try { return JSON.parse(window[a].getItem(k) ?? 'null') } catch { return null } },
  pon(k: string, v: unknown, a: 'localStorage' | 'sessionStorage' = 'localStorage') { try { window[a].setItem(k, JSON.stringify(v)) } catch { /* sin sitio o bloqueado */ } },
  quita(k: string, a: 'localStorage' | 'sessionStorage' = 'localStorage') { try { window[a].removeItem(k) } catch { /* bloqueado */ } },
}

export function useCasa() {
  const [casa, ponCasa] = useState<Casa>(casaDeEjemplo)
  const [medidas, ponMedidas] = useState<Medidas>(sinMedidas)
  const [listo, ponListo] = useState(false)

  useEffect(() => {
    const g = guardado.lee(CLAVE)
    const c = sanearCasa(g?.casa)
    if (c) { ponCasa(c); ponMedidas(sanearMedidas(g?.medidas)) }
    ponListo(true)
  }, [])

  useEffect(() => {
    if (!listo) return
    // El ejemplo sin tocar no es dato de nadie: no se guarda.
    if (casa.esEjemplo && !hayMedidas(casa, medidas)) guardado.quita(CLAVE)
    else guardado.pon(CLAVE, { casa, medidas })
  }, [casa, medidas, listo])

  const cambia = useCallback((f: (c: Casa) => Casa) => ponCasa((c) => ({ ...f(c), esEjemplo: false })), [])
  const borrar = useCallback((a: 'vacia' | 'ejemplo') => {
    ponCasa(a === 'vacia' ? casaVacia() : casaDeEjemplo())
    ponMedidas(sinMedidas())
    guardado.quita(CLAVE_BORRADOR, 'sessionStorage')
  }, [])

  const calculo = useMemo(() => {
    const antes = simularMes(escenario(casa))
    const cambios = hayMedidas(casa, medidas)
    return { antes, despues: cambios ? simularMes(aplicarMedidas(casa, medidas)) : antes, cambios, grave: gravedad(casa) }
  }, [casa, medidas])

  return { casa, cambia, medidas, ponMedidas, borrar, listo, ...calculo }
}
export type Estado = ReturnType<typeof useCasa>
