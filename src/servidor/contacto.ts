import { FRANJAS } from '../contenido/franjas'
import { validar, type Solicitud } from './validar'

export interface Entorno {
  RESEND_API_KEY?: string
  CORREO_DESTINO?: string
  CORREO_REMITENTE?: string
  /** Solo para pruebas: servidor de correo simulado. */
  CORREO_API_URL?: string
  /** Opcional. KV para limitar envíos por conexión. */
  LIMITE?: { get(k: string): Promise<string | null>; put(k: string, v: string, o: { expirationTtl: number }): Promise<void> }
}

const MAX_BYTES = 16_000
const MAX_POR_HORA = 5
const MIN_MS = 3000

const FALLO = 'No hemos podido enviar tu petición. Lo que has escrito sigue aquí. Prueba otra vez en un momento.'

const json = (status: number, cuerpo: object) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
  })

export async function recibirSolicitud(req: Request, env: Entorno, pedir: typeof fetch = fetch): Promise<Response> {
  const origen = req.headers.get('origin')
  if (!origen || origen !== new URL(req.url).origin) return json(403, { ok: false, mensaje: FALLO })
  if (!req.headers.get('content-type')?.startsWith('application/json')) return json(415, { ok: false, mensaje: FALLO })

  const bruto = await req.text()
  if (new TextEncoder().encode(bruto).length > MAX_BYTES) return json(413, { ok: false, mensaje: 'El mensaje es demasiado largo. Acórtalo un poco.' })
  let x: any
  try { x = JSON.parse(bruto) } catch { return json(400, { ok: false, mensaje: FALLO }) }

  // Antispam. Nunca se finge un envío correcto: si una persona cae aquí por error, tiene que saberlo.
  if (x?.web) return json(400, { ok: false, mensaje: FALLO })
  if (!(typeof x?.tardado === 'number' && x.tardado >= MIN_MS))
    return json(429, { ok: false, mensaje: 'Ha ido demasiado rápido. Espera unos segundos y pulsa otra vez.' })

  const { datos, errores } = validar(x)
  if (Object.keys(errores).length) return json(422, { ok: false, errores, mensaje: 'Falta algún dato. Te lo marcamos abajo.' })
  if ((datos.mensaje.match(/https?:\/\/|www\./gi) ?? []).length > 1)
    return json(422, { ok: false, errores: { mensaje: 'Quita los enlaces del mensaje, por favor.' }, mensaje: 'Revisa el mensaje.' })

  if (await pasaDelLimite(req, env))
    return json(429, { ok: false, mensaje: 'Hemos recibido varias peticiones seguidas desde tu conexión. Prueba dentro de una hora.' })

  if (!env.RESEND_API_KEY || !env.CORREO_DESTINO || !env.CORREO_REMITENTE) {
    console.error('Faltan variables de entorno del correo')
    return json(500, { ok: false, mensaje: FALLO })
  }
  try {
    const r = await pedir(env.CORREO_API_URL || 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: env.CORREO_REMITENTE,
        to: [env.CORREO_DESTINO],
        subject: `Primera sesión: llamar a ${datos.nombre}`,
        text: cuerpoCorreo(datos),
      }),
      signal: AbortSignal.timeout(10_000),
    })
    // Sin datos personales en los registros.
    if (!r.ok) { console.error('El correo ha respondido', r.status); return json(502, { ok: false, mensaje: FALLO }) }
  } catch {
    console.error('El correo no responde')
    return json(502, { ok: false, mensaje: FALLO })
  }
  return json(200, { ok: true })
}

/** Texto plano a propósito: nada de lo que escriba alguien puede ejecutarse ni maquetarse. */
export function cuerpoCorreo(d: Solicitud): string {
  return [
    'Una familia pide su primera sesión gratuita.', '',
    `Nombre: ${d.nombre}`,
    `Teléfono: ${d.telefono}`,
    `Cuándo llamar: ${FRANJAS.find((f) => f.id === d.franja)?.texto}`, '',
    'Mensaje:', d.mensaje || '(sin mensaje)', '',
    'Resultado de "¿A qué día llegas?":', d.resultado || '(ha preferido no adjuntarlo)', '',
    'Ha aceptado la política de privacidad.',
  ].join('\n')
}

async function pasaDelLimite(req: Request, env: Entorno): Promise<boolean> {
  const ip = req.headers.get('cf-connecting-ip')
  if (!env.LIMITE || !ip) return false
  try {
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${env.RESEND_API_KEY}:${ip}`))
    const k = 'l:' + [...new Uint8Array(h)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('')
    const n = Number(await env.LIMITE.get(k)) || 0
    if (n >= MAX_POR_HORA) return true
    await env.LIMITE.put(k, String(n + 1), { expirationTtl: 3600 })
  } catch { console.error('KV no disponible') } // Mejor dejar pasar que perder a una familia.
  return false
}
