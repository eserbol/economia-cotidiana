"""Portada en 3D: dos fondos y una malla con la luz ya pintada.
Uso: python arte/directo.py SALIDA [muestras] [fondo1 fondo2 malla]

- fondo1 / fondo2: el sitio sin los objetos (pero con sus sombras), a medio poner y terminado.
  La web los proyecta sobre el suelo y la pared desde la misma cámara de la foto.
- malla.bin: los objetos y las seis baldosas de la pila. malla.png: su luz."""
import bpy, os, sys, json, struct, gzip
from math import radians as rad
from mathutils import Matrix, Vector
import objetos as O, habitacion as H

C = bpy.context
CAM = ((-.5, -14.4, 6.1), (-.1, 0, 2.34), 41)
MARGEN = 4/3   # el fondo abarca más que la foto, para que la cámara pueda moverse
TRIS = {'mochila': 3600, 'cesta': 4600, 'monedero': 5200, 'llaves': 3000, 'sobre': 700}

def monta(terminado):
    O.limpia(); H.R.seed(7)
    lugar, T, canto = H.suelo_mes(10)
    if terminado:
        for d in range(25, 31): H.baldosa(*lugar(d), T[5], canto)
    H.suelo_fuera(18, 2.4, -14, 10, 3); H.pared(2.4, 40)
    q = lambda d, dx=0, dy=0: (lugar(d)[0]+dx, lugar(d)[1]+dy, .004)
    grupos = {}
    def g(n, *a):
        antes = set(bpy.data.objects); H.coloca(n, *a); grupos[n] = [o for o in set(bpy.data.objects)-antes if o.type in ('MESH', 'CURVE')]
    g('mochila', q(10, -.1, .25), .98, -16); g('cesta', q(15, .3, .2), .86, 14); g('monedero', q(24), .62, 10)
    g('llaves', (lugar(1)[0], lugar(1)[1]-.35, .06), .5, 24, -88); g('sobre', q(5, 0, .62), .62, -4, -9)
    pila = []
    if not terminado:
        st = H.R  # el mismo azar que en la foto
        for i in range(6):
            antes = set(bpy.data.objects); H.baldosa(6.35+st.uniform(-.03, .03), .2+st.uniform(-.03, .03), T[5], canto, .12*(i+1)+.003*i, rad(12+st.uniform(-5, 5)))
            pila.append(list(set(bpy.data.objects)-antes))
    H.sol(10.5, (.80, .60, -.50), (-9, -10.6, -4.9, 3.2, 10.6, 12), .72); O.camara(*CAM)
    return grupos, pila, lugar

def fondo(ruta, terminado, n):
    grupos, pila, _ = monta(terminado)
    for l in [*grupos.values(), *pila]:
        for o in l: o.visible_camera = False
    C.scene.camera.data.lens = CAM[2]/MARGEN
    H.foto(ruta, 3200, 2000, n)

def evaluada(o):
    dg = C.evaluated_depsgraph_get(); e = o.evaluated_get(dg); m = bpy.data.meshes.new_from_object(e, depsgraph=dg); m.transform(o.matrix_world); return m

def une(nombre, mallas):
    v, f = [], []
    for m in mallas:
        b = len(v); v += [x.co.copy() for x in m.vertices]; f += [[b+i for i in p.vertices] for p in m.polygons]
    me = bpy.data.meshes.new(nombre); me.from_pydata(v, [], f); o = bpy.data.objects.new(nombre, me); C.collection.objects.link(o); return o

def solo(o):
    for x in bpy.data.objects: x.select_set(False)
    o.select_set(True); C.view_layer.objects.active = o

def malla(fuera, n):
    grupos, pila, lugar = monta(False); C.view_layer.update()
    altas = [o for l in [*grupos.values(), *pila] for o in l]
    partes = []
    for k, l in grupos.items():
        trozos = []
        total = 0; ms = [evaluada(o) for o in l]
        for m in ms: m.calc_loop_triangles(); total += len(m.loop_triangles)
        o = une(k, ms); solo(o); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, TRIS[k]/total); d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); partes.append((o, 0)); print(k, total, len(o.data.polygons))
    for i, l in enumerate(pila):
        b = min(l, key=lambda o: o.matrix_world.translation.z); m = b.matrix_world.copy(); x = .486; z = .06
        c = [m @ Vector((a, b_, z_)) for z_ in (-z, z+.0016) for a, b_ in ((-x, -x), (x, -x), (x, x), (-x, x))]
        me = bpy.data.meshes.new('t'); me.from_pydata(c, [], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); o = bpy.data.objects.new('t', me); C.collection.objects.link(o)
        partes.append((o, i+1))
    # Todo en una sola malla, recordando de qué pieza es cada vértice.
    for o, p in partes:
        a = o.data.attributes.new('pieza', 'INT', 'FACE')
        for x in a.data: x.value = p
    centros = [list(sum((o.matrix_world @ v.co for v in o.data.vertices), Vector())/8) for o, p in partes if p]
    for x in bpy.data.objects: x.select_set(False)
    for o, _ in partes: o.select_set(True)
    C.view_layer.objects.active = partes[0][0]; bpy.ops.object.join(); B = C.object
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=rad(60), island_margin=.0025, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
    TAM = int(os.environ.get('LADO', 2048)); img = bpy.data.images.new('luz', TAM, TAM, float_buffer=True)
    mt = bpy.data.materials.new('b'); mt.use_nodes = True; t = mt.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; mt.node_tree.nodes.active = t
    B.data.materials.clear(); B.data.materials.append(mt)
    s = C.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = n; s.cycles.max_bounces = 6; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .03
    bk = s.render.bake; bk.use_selected_to_active = True; bk.cage_extrusion = .035; bk.max_ray_distance = .09; bk.margin = 0; bk.view_from = 'ACTIVE_CAMERA'
    for x in bpy.data.objects: x.select_set(False)
    for o in altas: o.select_set(True)
    B.select_set(True); C.view_layer.objects.active = B
    bpy.ops.object.bake(type='COMBINED')
    # Los huecos negros entre piezas se rellenan con el color vecino: si no, se ven costuras.
    import numpy as np
    p = np.empty(TAM*TAM*4, np.float32); img.pixels.foreach_get(p); p = p.reshape(TAM, TAM, 4)
    vale = p[..., :3].sum(-1) > .012; c = p[..., :3]*vale[..., None]
    for _ in range(40):
        suma = sum(np.roll(c, d, e) for e in (0, 1) for d in (1, -1)); cuantos = sum(np.roll(vale, d, e).astype(np.float32) for e in (0, 1) for d in (1, -1))
        nuevo = ~vale & (cuantos > 0); c[nuevo] = suma[nuevo]/cuantos[nuevo][:, None]; vale |= nuevo
    p[..., :3] = c; p[..., 3] = 1; img.pixels.foreach_set(p.ravel()); img.update()
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .32
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; img.save_render(os.path.join(fuera, 'malla.png'), scene=s)
    # Exportar: posición y textura en 16 bits
    me = B.data; me.calc_loop_triangles(); uv = me.uv_layers.active.data; pz = me.attributes['pieza'].data
    mn = [min(v.co[i] for v in me.vertices) for i in range(3)]; mx = [max(v.co[i] for v in me.vertices) for i in range(3)]
    # La cara de arriba de las seis baldosas usa la luz de la primera de la pila: las demás están tapadas.
    arriba = {}
    for p in me.polygons:
        k = pz[p.index].value
        if k and p.normal.z > .9: arriba[k] = [tuple(uv[i].uv) for i in p.loop_indices]
    ind, tabla, ver = [], {}, bytearray()
    for tr in me.loop_triangles:
        k = pz[tr.polygon_index].value; pol = me.polygons[tr.polygon_index]
        for li, vi in zip(tr.loops, tr.vertices):
            u = tuple(uv[li].uv)
            if k and pol.normal.z > .9: u = arriba[6][list(pol.loop_indices).index(li)]
            q = tuple(round((me.vertices[vi].co[i]-mn[i])/(mx[i]-mn[i])*65535) for i in range(3)) + (k, round(min(1, max(0, u[0]))*65535), round(min(1, max(0, u[1]))*65535))
            if q not in tabla: tabla[q] = len(tabla); ver += struct.pack('<6H', *q)
            ind.append(tabla[q])
    assert len(tabla) < 65536
    vista = C.scene.camera.matrix_world.inverted()
    cab = json.dumps({'v': len(tabla), 'i': len(ind), 'min': mn, 'max': mx, 'centros': centros}).encode()
    cab += b' '*(-len(cab) % 4)
    with open(os.path.join(fuera, 'malla.bin'), 'wb') as f: f.write(gzip.compress(struct.pack('<I', len(cab)) + cab + ver + struct.pack(f'<{len(ind)}H', *ind), 9))
    print('vértices', len(tabla), 'triángulos', len(ind)//3, centros); del vista

if __name__ == '__main__':
    fuera, n = os.path.abspath(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 110
    que = sys.argv[3:] or ['fondo1', 'fondo2', 'malla']
    if 'fondo1' in que: fondo(os.path.join(fuera, 'fondo1.png'), False, n)
    if 'fondo2' in que: fondo(os.path.join(fuera, 'fondo2.png'), True, n)
    if 'malla' in que: malla(fuera, n)
