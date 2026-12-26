import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { recibirSolicitud, type Entorno } from '../src/servidor/contacto'
import { leerTelefono } from '../src/servidor/validar'

const env: Entorno = { RESEND_API_KEY: 'k', CORREO_DESTINO: 'a@prueba.test', CORREO_REMITENTE: 'web@prueba.test' }
const bueno = { nombre: 'Ana', telefono: '600 11 22 33', franja: 'tarde', mensaje: '', privacidad: true, tardado: 9000, web: '' }
const pet = (cuerpo: unknown, h: Record<string, string> = {}) =>
  new Request('https://web.test/api/contacto', {
    method: 'POST', body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
    headers: { 'content-type': 'application/json', origin: 'https://web.test', ...h },
  })
const correo = (status = 200) => vi.fn(async (..._a: any[]) => new Response('{}', { status }))
const enviado = (f: ReturnType<typeof correo>) => JSON.parse(f.mock.calls[0][1].body)

beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}) })
afterEach(() => { vi.restoreAllMocks() })

describe('formulario en el servidor', () => {
  it('envía el correo a Emilio', async () => {
    const f = correo()
    const r = await recibirSolicitud(pet(bueno), env, f as any)
    expect(r.status).toBe(200)
    expect(enviado(f)).toMatchObject({ to: ['a@prueba.test'], subject: 'Primera sesión: llamar a Ana' })
    expect(enviado(f).text).toContain('Teléfono: 600112233')
    expect(enviado(f).text).toContain('ha preferido no adjuntarlo')
  })
  it('adjunta el resultado solo si llega', async () => {
    const f = correo()
    await recibirSolicitud(pet({ ...bueno, resultado: 'Llegas al día 24' }), env, f as any)
    expect(enviado(f).text).toContain('Llegas al día 24')
  })
  it.each([
    ['nombre', { nombre: ' ' }], ['telefono', { telefono: '123' }], ['franja', { franja: 'nunca' }],
    ['privacidad', { privacidad: false }], ['privacidad', { privacidad: 'true' }],
  ])('rechaza %s no válido', async (campo, cambio) => {
    const f = correo()
    const r = await recibirSolicitud(pet({ ...bueno, ...cambio }), env, f as any)
    expect(r.status).toBe(422)
    expect(Object.keys((await r.json() as any).errores)).toEqual([campo])
    expect(f).not.toHaveBeenCalled()
  })
  it('antispam: campo trampa, demasiado rápido, enlaces, origen, tamaño', async () => {
    const f = correo()
    const estado = async (c: unknown, h = {}) => (await recibirSolicitud(pet(c, h), env, f as any)).status
    expect(await estado({ ...bueno, web: 'x' })).toBe(400)
    expect(await estado({ ...bueno, tardado: 500 })).toBe(429)
    expect(await estado({ ...bueno, tardado: undefined })).toBe(429)
    expect(await estado({ ...bueno, mensaje: 'http://a.b https://c.d' })).toBe(422)
    expect(await estado(bueno, { origin: 'https://otra.test' })).toBe(403)
    expect(await estado({ ...bueno, mensaje: 'a'.repeat(20000) })).toBe(413)
    expect(await estado('{mal')).toBe(400)
    expect(await estado('null')).toBe(429)
    expect(f).not.toHaveBeenCalled()
  })
  it('un nombre con saltos de línea no se cuela en el asunto', async () => {
    const f = correo()
    await recibirSolicitud(pet({ ...bueno, nombre: 'Ana\r\nBcc: x@y.z' }), env, f as any)
    expect(enviado(f).subject).not.toMatch(/[\r\n]/)
  })
  it('si el correo falla, lo dice', async () => {
    expect((await recibirSolicitud(pet(bueno), env, correo(500) as any)).status).toBe(502)
    expect((await recibirSolicitud(pet(bueno), env, (async () => { throw new Error('red') }) as any)).status).toBe(502)
    expect((await recibirSolicitud(pet(bueno), {}, correo() as any)).status).toBe(500)
  })
  it('límite por conexión con KV', async () => {
    const m = new Map<string, string>()
    const LIMITE = { get: async (k: string) => m.get(k) ?? null, put: async (k: string, v: string) => { m.set(k, v) } }
    const estados = []
    for (let i = 0; i < 6; i++) estados.push((await recibirSolicitud(pet(bueno, { 'cf-connecting-ip': '1.2.3.4' }), { ...env, LIMITE }, correo() as any)).status)
    expect(estados).toEqual([200, 200, 200, 200, 200, 429])
    expect([...m.keys()].join()).not.toContain('1.2.3.4')
  })
  it('teléfonos', () => {
    expect(['600112233', '+34 600-11-22-33', '0034911223344', '+351 912 345 678', '+34123', '5001', ''].map(leerTelefono))
      .toEqual(['600112233', '600112233', '911223344', '+351912345678', null, null, null])
  })
})
