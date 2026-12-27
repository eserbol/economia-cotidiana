/**
 * La portada en 3D. Solo en ordenadores, después de la foto y sin librerías.
 *
 * No hay luces: la luz ya viene pintada desde Blender (arte/directo.py). El suelo y la pared
 * se cubren proyectando el render desde la misma cámara de la foto. Los objetos son mallas de verdad.
 */
import { imagen } from './Objetos'

type V3 = [number, number, number]
const FOTO = { w: 2400, h: 1500, tan: 18 / 41 }
const MARGEN = 4 / 3
const INICIO = { ojo: [-.5, -14.4, 6.1] as V3, mira: [-.1, 0, 2.34] as V3 }
const FINAL = { ojo: [2.3, -10.9, 5.5] as V3, mira: [1.3, 0, 2.2] as V3 }
const SUELO_BALDOSA = -.0585

const COMUN = `#version 300 es
precision highp float;`
const PROYECTA = `
uniform mat4 u_foto; uniform vec2 u_tan;
vec2 donde(vec3 p){ vec4 c = u_foto * vec4(p, 1.); return (c.xy / -c.z / u_tan) * .5 + .5; }`

const fondoV = `${COMUN}
in vec3 a_p; uniform mat4 u_vp; out vec3 v_p;
void main(){ v_p = a_p; gl_Position = u_vp * vec4(a_p, 1.); }`
const fondoF = `${COMUN}
in vec3 v_p; out vec4 o; uniform sampler2D u_a, u_b; uniform vec4 u_t[6]; uniform float u_puesta[6]; uniform float u_pila;
${PROYECTA}
void main(){
  vec2 q = donde(v_p); vec3 a = texture(u_a, q).rgb, b = texture(u_b, q).rgb;
  float m = 0.;
  bool suelo = v_p.z < .001;
  if (suelo && v_p.y > -1.503 && v_p.y < -.5 && v_p.x > -1. && v_p.x < 5.003) m = u_puesta[int(clamp(floor(v_p.x + 1.), 0., 5.))];
  else if (v_p.x > 5.05) m = u_pila;
  vec3 c = mix(a, b, m);
  if (suelo) for (int i = 0; i < 6; i++) {
    float h = u_t[i].z + .0585;
    if (h > .002 && u_t[i].w > 0.) { vec2 d = abs(v_p.xy - u_t[i].xy - vec2(.35, .25) * h) - .42; float s = length(max(d, 0.)); c *= 1. - .34 * u_t[i].w * smoothstep(.16 + h * .5, 0., s) / (1. + h * 1.5); }
  }
  o = vec4(c, 1.);
}`
const mallaV = `${COMUN}
in vec3 a_p; in float a_k; in vec2 a_u; uniform vec3 u_min, u_max; uniform mat4 u_vp; uniform vec3 u_c[6]; uniform vec4 u_t[6]; uniform vec2 u_g[6]; uniform float u_puesta[6];
out vec2 v_u; out vec3 v_p; out float v_m;
void main(){
  vec3 p = mix(u_min, u_max, a_p); int k = int(a_k * 65535. + .5); v_m = 0.;
  if (k > 0) {
    int i = k - 1; vec3 l = p - u_c[i]; float s = sin(u_g[i].x), c = cos(u_g[i].x), e = sin(u_g[i].y), f = cos(u_g[i].y);
    l = vec3(l.x, l.y * f - l.z * e, l.y * e + l.z * f); l.xy = mat2(c, s, -s, c) * l.xy;
    p = l + u_t[i].xyz; v_m = u_puesta[i]; if (v_m >= 1.) p.z -= 9.;
  }
  v_u = a_u; v_p = p; gl_Position = u_vp * vec4(p, 1.);
}`
const mallaF = `${COMUN}
in vec2 v_u; in vec3 v_p; in float v_m; out vec4 o; uniform sampler2D u_luz, u_b;
${PROYECTA}
void main(){ vec3 c = texture(u_luz, v_u).rgb; if (v_m > 0.) c = mix(c, texture(u_b, donde(v_p)).rgb, v_m); o = vec4(c, 1.); }`

const resta = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const punto = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unidad = (a: V3): V3 => { const n = Math.hypot(...a); return [a[0] / n, a[1] / n, a[2] / n] }
const mezcla = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const tramo = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)))
const suave = (t: number) => t * t * (3 - 2 * t)

function vista(ojo: V3, mira: V3): Float32Array {
  const z = unidad(resta(ojo, mira)), x = unidad(cruz([0, 0, 1], z)), y = cruz(z, x)
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -punto(x, ojo), -punto(y, ojo), -punto(z, ojo), 1])
}
/** Mismo encuadre que la foto con object-fit: cover y object-position: bottom. */
function lente(w: number, h: number): Float32Array {
  const s = Math.max(w / FOTO.w, h / FOTO.h), n = 1, f = 60, u = (FOTO.tan * 2) / FOTO.w
  const r = (w / s / 2) * u, ab = (-FOTO.h / 2) * u, ar = ab + (h / s) * u
  return new Float32Array([n / r, 0, 0, 0, 0, (2 * n) / (ar - ab), 0, 0, 0, (ar + ab) / (ar - ab), -(f + n) / (f - n), -1, 0, 0, (-2 * f * n) / (f - n), 0])
}
function por(a: Float32Array, b: Float32Array): Float32Array {
  const o = new Float32Array(16)
  for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++) o[c * 4 + f] = a[f] * b[c * 4] + a[4 + f] * b[c * 4 + 1] + a[8 + f] * b[c * 4 + 2] + a[12 + f] * b[c * 4 + 3]
  return o
}

/** ¿Merece la pena aquí? Pantalla grande, ratón, sin ahorro de datos ni movimiento reducido. */
export function conviene(): boolean {
  if (new URLSearchParams(location.search).get('3d') === 'si') return true
  const c = (navigator as any).connection
  return matchMedia('(min-width: 58rem) and (hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !c?.saveData && !/2g|3g/.test(c?.effectiveType ?? '') && (navigator.hardwareConcurrency ?? 4) >= 4 && 'DecompressionStream' in window
}

export interface Escena { avance(p: number): void; cierra(): void }

export async function monta(lienzo: HTMLCanvasElement, avisa: (que: 'lista' | 'fuera') => void): Promise<Escena | null> {
  const forzada = new URLSearchParams(location.search).get('3d') === 'si'
  const gl = lienzo.getContext('webgl2', { antialias: true, alpha: false, failIfMajorPerformanceCaveat: !forzada, powerPreference: 'low-power' })
  if (!gl) return null
  const foto = async (n: string) => { const r = await fetch(imagen(n)); if (!r.ok) throw new Error(n); return createImageBitmap(await r.blob(), { imageOrientation: 'flipY', colorSpaceConversion: 'none' }) }
  const datos = async () => { const r = await fetch(imagen('malla').replace('.webp', '.bin')); if (!r.ok || !r.body) throw new Error('malla'); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() }
  const [a, b, luz, bin] = await Promise.all([foto('fondo1'), foto('fondo2'), foto('malla'), datos()])

  const n = new DataView(bin).getUint32(0, true)
  const cab: { v: number; i: number; min: V3; max: V3; centros: V3[] } = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, n)))
  const ver = new Uint16Array(bin, 4 + n, cab.v * 6), ind = new Uint16Array(bin, 4 + n + cab.v * 12, cab.i)

  const programa = (v: string, f: string) => {
    const p = gl.createProgram()!
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x) }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'shader')
    const m: Record<string, WebGLUniformLocation | null> = {}
    return { p, u: (k: string) => (k in m ? m[k] : (m[k] = gl.getUniformLocation(p, k))) }
  }
  const F = programa(fondoV, fondoF), M = programa(mallaV, mallaF)
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
  ;[a, b, luz].forEach((im, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4)
    im.close()
  })
  const malla = (d: BufferSource, i: BufferSource, p: WebGLProgram, at: [string, number, number, boolean, number][], tipo: number, paso: number) => {
    const o = gl.createVertexArray(); gl.bindVertexArray(o)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW)
    for (const [k, tam, , norm, des] of at) { const l = gl.getAttribLocation(p, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, tam, tipo, norm, paso, des) }
    return o
  }
  const Y = 2.385
  const vF = malla(new Float32Array([-24, -14, 0, 24, -14, 0, 24, Y, 0, -24, Y, 0, -24, Y, 0, 24, Y, 0, 24, Y, 14, -24, Y, 14]), new Uint16Array([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]), F.p, [['a_p', 3, 0, false, 0]], gl.FLOAT, 12)
  const vM = malla(ver, ind, M.p, [['a_p', 3, 0, true, 0], ['a_k', 1, 0, true, 6], ['a_u', 2, 0, true, 8]], gl.UNSIGNED_SHORT, 12)

  // Giro con el que quedó cada baldosa en la pila, leído de una esquina.
  const giros = cab.centros.map((c, i) => {
    for (let j = 0; j < cab.v; j++) if (ver[j * 6 + 3] === i + 1) {
      const x = cab.min[0] + (ver[j * 6] / 65535) * (cab.max[0] - cab.min[0]) - c[0], y = cab.min[1] + (ver[j * 6 + 1] / 65535) * (cab.max[1] - cab.min[1]) - c[1]
      const q = Math.PI / 2, g = Math.atan2(y, x) - Math.PI / 4
      return g - Math.round(g / q) * q
    }
    return 0
  })
  const fotoM = vista(INICIO.ojo, INICIO.mira), tan = [FOTO.tan * MARGEN, FOTO.tan * MARGEN * (FOTO.h / FOTO.w)]
  gl.enable(gl.DEPTH_TEST)
  for (const P of [F, M]) {
    gl.useProgram(P.p); gl.uniformMatrix4fv(P.u('u_foto'), false, fotoM); gl.uniform2f(P.u('u_tan'), tan[0], tan[1])
    gl.uniform1i(P.u('u_a'), 0); gl.uniform1i(P.u('u_b'), 1); gl.uniform1i(P.u('u_luz'), 2)
  }
  gl.uniform3fv(M.u('u_min'), cab.min); gl.uniform3fv(M.u('u_max'), cab.max); gl.uniform3fv(M.u('u_c'), cab.centros.flat())

  let meta = 0, p = 0, rx = 0, ry = 0, mx = 0, my = 0, pide = 0, vivo = true, sucio = true, proy = lente(1, 1)
  const t = new Float32Array(24), g = new Float32Array(12), puesta = new Float32Array(6)

  const pinta = () => {
    const k = suave(tramo(p, .02, .6))
    const ojo = mezcla(INICIO.ojo, FINAL.ojo, k), mira = mezcla(INICIO.mira, FINAL.mira, k)
    ojo[0] += rx * .55; ojo[2] += ry * .22
    const vp = por(proy, vista(ojo, mira))
    for (let j = 0; j < 6; j++) {
      // Sale primero la de arriba de la pila. Hueco j = día 25 + j.
      const i = 5 - j, v = tramo(p, .3 + j * .095, .3 + j * .095 + .17), e = suave(v), c = cab.centros[i]
      const alto = c[2] + (SUELO_BALDOSA - c[2]) * suave(tramo(v, .35, 1)) + Math.sin(Math.PI * Math.min(1, v * 1.02)) * .95 * (1 - tramo(v, .9, 1))
      t.set([c[0] + (j - .5 - c[0]) * e, c[1] + (-1 - c[1]) * e, v >= 1 ? SUELO_BALDOSA : alto, tramo(v, 0, .12) * (1 - tramo(v, .93, 1))], i * 4)
      g.set([-giros[i] * e, Math.sin(Math.PI * v) * .22], i * 2)
      puesta[i] = suave(tramo(v, .86, 1))
    }
    const enHueco = new Float32Array(6); for (let j = 0; j < 6; j++) enHueco[j] = puesta[5 - j] >= 1 ? 1 : 0
    gl.viewport(0, 0, lienzo.width, lienzo.height); gl.clear(gl.DEPTH_BUFFER_BIT)
    for (const P of [F, M]) { gl.useProgram(P.p); gl.uniformMatrix4fv(P.u('u_vp'), false, vp); gl.uniform4fv(P.u('u_t'), t) }
    gl.uniform1fv(M.u('u_puesta'), puesta); gl.uniform2fv(M.u('u_g'), g)
    gl.bindVertexArray(vM); gl.drawElements(gl.TRIANGLES, cab.i, gl.UNSIGNED_SHORT, 0)
    gl.useProgram(F.p); gl.uniform1fv(F.u('u_puesta'), enHueco); gl.uniform1f(F.u('u_pila'), tramo(p, .3 + 5 * .095, .3 + 5 * .095 + .03))
    gl.bindVertexArray(vF); gl.drawElements(gl.TRIANGLES, 12, gl.UNSIGNED_SHORT, 0)
  }

  let antes = 0, lentos = 0, vistos = 0
  const paso = (ahora: number) => {
    pide = 0
    if (!vivo) return
    const dt = antes ? ahora - antes : 16
    antes = ahora
    // Si el equipo no puede, vuelve la foto. Nadie tiene que sufrir un adorno.
    if (!forzada && dt < 400 && vistos < 90) { vistos++; if (dt > 42) lentos++; if (lentos > 24) { cierra(); avisa('fuera'); return } }
    const f = 1 - Math.exp(-Math.min(dt, 60) / 110)
    p += (meta - p) * f; rx += (mx - rx) * f * .6; ry += (my - ry) * f * .6
    const quieto = Math.abs(meta - p) < .0004 && Math.abs(mx - rx) < .002 && Math.abs(my - ry) < .002
    if (quieto) p = meta
    if (!quieto || sucio) { sucio = false; pinta() }
    if (quieto) antes = 0; else mueve()
  }
  const mueve = () => { if (!pide && vivo) pide = requestAnimationFrame(paso) }
  const mide = () => {
    const d = Math.min(devicePixelRatio || 1, 1.75), w = Math.round(lienzo.clientWidth * d), h = Math.round(lienzo.clientHeight * d)
    if (!w || !h) return
    lienzo.width = w; lienzo.height = h; proy = lente(w, h); pinta()
  }
  const raton = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; mx = (e.clientX / innerWidth) * 2 - 1; my = 1 - (e.clientY / innerHeight) * 2; mueve() }
  const ro = new ResizeObserver(mide)
  const perdido = (e: Event) => { e.preventDefault(); cierra(); avisa('fuera') }
  function cierra() {
    if (!vivo) return
    vivo = false; cancelAnimationFrame(pide); ro.disconnect(); removeEventListener('pointermove', raton); lienzo.removeEventListener('webglcontextlost', perdido)
    gl!.getExtension('WEBGL_lose_context')?.loseContext()
  }
  mide(); ro.observe(lienzo); addEventListener('pointermove', raton, { passive: true }); lienzo.addEventListener('webglcontextlost', perdido)
  avisa('lista')
  return { avance(x) { if (x !== meta) { meta = x; mueve() } }, cierra }
}
