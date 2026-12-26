import { FRANJAS } from '../contenido/franjas'

/** Validación compartida: el navegador avisa antes; el servidor decide. */
export interface Solicitud {
  nombre: string
  telefono: string
  franja: string
  mensaje: string
  privacidad: boolean
  resultado: string
}
export type Errores = Partial<Record<keyof Solicitud, string>>

const texto = (x: unknown, max: number) =>
  // Fuera los caracteres de control, salvo el salto de línea.
  (typeof x === 'string' ? x : '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max)

/** Devuelve el teléfono limpio, o null. España: 9 cifras. De fuera: con prefijo. */
export function leerTelefono(x: unknown): string | null {
  const t = texto(x, 40).replace(/[\s().-]/g, '').replace(/^00/, '+')
  const es = t.replace(/^\+34/, '')
  if (/^[6789]\d{8}$/.test(es)) return es
  return /^\+(?!34)[1-9]\d{7,14}$/.test(t) ? t : null
}

export function validar(x: any): { datos: Solicitud; errores: Errores } {
  const telefono = leerTelefono(x?.telefono)
  const datos: Solicitud = {
    nombre: texto(x?.nombre, 80).replace(/\n/g, ' '),
    telefono: telefono ?? '',
    franja: FRANJAS.find((f) => f.id === x?.franja)?.id ?? '',
    mensaje: texto(x?.mensaje, 1000),
    privacidad: x?.privacidad === true,
    resultado: texto(x?.resultado, 2000),
  }
  const errores: Errores = {}
  if (datos.nombre.length < 2) errores.nombre = 'Escribe tu nombre.'
  if (!telefono) errores.telefono = 'Revisa el teléfono. Son 9 cifras.'
  if (!datos.franja) errores.franja = 'Elige cuándo te viene bien.'
  if (!datos.privacidad) errores.privacidad = 'Marca esta casilla para poder llamarte.'
  return { datos, errores }
}
