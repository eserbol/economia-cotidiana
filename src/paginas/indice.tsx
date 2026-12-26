import type { ComponentType } from 'react'
import { Marco } from '../componentes/Marco'
import { Inicio } from './Inicio'
import { PrimeraSesion } from './PrimeraSesion'
import { TuMes } from './TuMes'
import { AvisoLegal, Ayudas, ComoTrabajo, Cookies, NoEncontrada, Preguntas, Privacidad, QuienSoy } from './Fijas'

const RUTAS: Record<string, ComponentType> = {
  '/': Inicio, '/tu-mes/': TuMes, '/como-trabajo/': ComoTrabajo, '/quien-soy/': QuienSoy, '/preguntas/': Preguntas,
  '/ayudas/': Ayudas, '/primera-sesion/': PrimeraSesion, '/aviso-legal/': AvisoLegal, '/privacidad/': Privacidad, '/cookies/': Cookies,
}
export function Web({ ruta }: { ruta: string }) {
  const P = RUTAS[ruta] ?? NoEncontrada
  return <Marco ruta={ruta}><P /></Marco>
}
