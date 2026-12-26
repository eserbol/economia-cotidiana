// Hace de servicio de correo en local. No envía nada: guarda lo que llega.
// GET /  -> lo recibido.  POST /modo {"falla":true} -> empieza a fallar.
import { createServer } from 'node:http'
const recibidos = []
let falla = false
createServer(async (q, r) => {
  let b = ''
  for await (const t of q) b += t
  const di = (s, x) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(x)) }
  if (q.url === '/modo') { falla = JSON.parse(b).falla; return di(200, { falla }) }
  if (q.method === 'GET') return di(200, recibidos)
  if (falla) return di(500, { error: 'fallo simulado' })
  recibidos.push(JSON.parse(b)); console.log('Correo simulado:\n' + JSON.parse(b).text); di(200, { id: 'simulado' })
}).listen(9099, '127.0.0.1', () => console.log('Correo simulado en http://127.0.0.1:9099'))
