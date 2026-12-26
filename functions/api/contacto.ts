import { recibirSolicitud, type Entorno } from '../../src/servidor/contacto'

export const onRequestPost = (c: { request: Request; env: Entorno }) => recibirSolicitud(c.request, c.env)

export const onRequest = () => new Response('Método no permitido', { status: 405, headers: { allow: 'POST' } })
