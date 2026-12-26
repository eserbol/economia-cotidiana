"""La casa: pared encalada, zócalo de azulete y un suelo hidráulico a medio poner.
Uso: python arte/habitacion.py SALIDA [muestras] [escena...]   TAM=.4 para pruebas."""
import bpy, os, sys, math, random
from math import radians as rad, pi
from mathutils import Vector
import objetos as O
from objetos import caja, cil, pon, C, lin

AQUI = os.path.dirname(os.path.abspath(__file__))
R = random.Random(7)

def material(color, rug=(.45, .7), escala=6, mancha=.12, relieve=.02, grano=60, textura=None, capa=0):
    """Superficie con vida: color irregular, brillo irregular y grano."""
    m = bpy.data.materials.new('v'); m.use_nodes = True; t = m.node_tree; N, L = t.nodes, t.links
    b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); b.inputs['Coat Weight'].default_value = capa
    co = N.new('ShaderNodeTexCoord'); n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = escala; n1.inputs['Detail'].default_value = 8; L.new(co.outputs['Object'], n1.inputs['Vector'])
    if textura:
        im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(textura, check_existing=True); base = im.outputs['Color']
    else:
        rgb = N.new('ShaderNodeRGB'); rgb.outputs[0].default_value = lin(color); base = rgb.outputs[0]
    r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7; r.inputs['To Min'].default_value = 1-mancha; r.inputs['To Max'].default_value = 1+mancha*.4; L.new(n1.outputs[0], r.inputs['Value'])
    h = N.new('ShaderNodeHueSaturation'); L.new(base, h.inputs['Color']); L.new(r.outputs[0], h.inputs['Value']); L.new(h.outputs[0], b.inputs['Base Color'])
    g = N.new('ShaderNodeMapRange'); g.inputs['From Min'].default_value = .3; g.inputs['From Max'].default_value = .7; g.inputs['To Min'].default_value, g.inputs['To Max'].default_value = rug; L.new(n1.outputs[0], g.inputs['Value']); L.new(g.outputs[0], b.inputs['Roughness'])
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = grano; n2.inputs['Detail'].default_value = 6; L.new(co.outputs['Object'], n2.inputs['Vector'])
    u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .5; u.inputs['Distance'].default_value = relieve; L.new(n2.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
    return m

def baldosas():
    return [material(None, (.32, .62), 3.5, .16, .006, 90, os.path.join(AQUI, 'texturas', f'{i}.png')) for i in range(6)]

def baldosa(x, y, m, canto, z=0, giro=0):
    dz, g = R.uniform(-.006, .006), giro + rad(R.uniform(-.35, .35))
    caja((.972, .972, .12), (x, y, z-.06+dz), canto, .012, (0, 0, g))
    bpy.ops.mesh.primitive_plane_add(size=.952, location=(x, y, z+.0015+dz), rotation=(0, 0, g + pi/2*0)); C.object.data.materials.append(m)

def suelo_mes(columnas, puestas=24):
    """30 baldosas en zigzag, como el tablero de la web. Devuelve el sitio de cada día."""
    filas = 30//columnas; T = baldosas(); canto = material('#d8d2c4', (.7, .9), 5, .15, .01); mort = material('#b9b4a9', (.85, 1), 5, .2, .03, 40)
    def lugar(d):
        f, c = divmod(d-1, columnas); c = c if f % 2 == 0 else columnas-1-c
        return (c-(columnas-1)/2, (filas-1)/2-f)
    for d in range(1, 31):
        x, y = lugar(d)
        if d <= puestas: baldosa(x, y, T[(d-1)//7], canto)
        else:
            caja((1, 1, .05), (x, y, -.105), mort, 0)
            for i in range(15):  # surcos de la llana
                if R.random() < .94: cil(.021, .95-R.uniform(0, .07), (x-.46+i*.0655, y+R.uniform(-.015, .015), -.08), mort, (pi/2, 0, rad(R.uniform(-.7, .7))), .004, v=10)
    return lugar, T, canto

def suelo_fuera(ancho, fondo, delante, w, h):
    m = material('#c3beb2', (.75, .95), 1.6, .16, .02, 45)
    for x0, x1, y0, y1 in ((-ancho, -w/2, delante, fondo), (w/2, ancho, delante, fondo), (-w/2, w/2, h/2, fondo), (-w/2, w/2, delante, -h/2)):
        caja((x1-x0, y1-y0, .3), ((x0+x1)/2, (y0+y1)/2, -.152), m, 0)

def pared(y, ancho=30, zocalo=1.75):
    cal = material('#f4f2ec', (.85, .98), 2.2, .035, .03, 9); caja((ancho, .3, 14), (0, y+.15, 7), cal, 0)
    caja((ancho, .02, zocalo), (0, y-.008, zocalo/2), material('#22479f', (.6, .85), 3, .14, .018, 14), .006)

def sol(fuerza=5.2, dir=(.86, .62, -.62), ventana=None, mundo=.75):
    d = bpy.data.lights.new('s', 'SUN'); d.energy = fuerza; d.angle = rad(.7); d.color = lin('#ffe3b8')[:3]; o = bpy.data.objects.new('s', d); C.collection.objects.link(o); o.rotation_euler = Vector(dir).to_track_quat('-Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); C.scene.world = w; w.use_nodes = True; b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = (.86, .92, 1, 1); b.inputs[1].default_value = mundo
    if ventana:  # muro con hueco, fuera de cuadro: solo deja pasar el sol de la ventana
        x, y0, y1, z0, z1, laminas = ventana; n = O.mat('#ffffff', .9, 0, 0); g = 60
        cosas = [caja((.2, g, z0+g), (x, 0, (z0-g)/2), n, 0), caja((.2, g, g), (x, 0, z1+g/2), n, 0), caja((.2, g, z1-z0), (x, y0-g/2, (z0+z1)/2), n, 0), caja((.2, g, z1-z0), (x, y1+g/2, (z0+z1)/2), n, 0),
                 caja((.2, .16, z1-z0), (x, (y0+y1)/2, (z0+z1)/2), n, 0), caja((.2, y1-y0, .12), (x, (y0+y1)/2, z0+(z1-z0)*.42), n, 0)]
        for i in range(laminas): cosas.append(caja((.05, y1-y0, .15), (x, (y0+y1)/2, z1-.1-i*.235), n, 0))
        for c in cosas:  # que tape el sol, pero no la luz del cielo ni los reflejos
            c.visible_camera = c.visible_diffuse = c.visible_glossy = False

def foto(ruta, w, h, n, exp=.32):
    t = float(os.environ.get('TAM', 1)); O.EXPO = exp; s = C.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = n; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .03; s.cycles.use_denoising = True; s.cycles.max_bounces = 7
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = int(w*t), int(h*t), 100
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = exp
    s.render.image_settings.file_format = 'PNG'; s.render.filepath = ruta; bpy.ops.render.render(write_still=True)

def pila(x, y, T, canto, n=5, giro=12):
    for i in range(n): baldosa(x+R.uniform(-.03, .03), y+R.uniform(-.03, .03), T[5], canto, .12*(i+1)+.003*i, rad(giro+R.uniform(-5, 5)))

def coloca(n, p, e=1, giro=0, tumbado=0):
    """Pone un objeto y cambia el plástico por materiales con grano."""
    antes = set(bpy.data.objects); pon(n, (0, 0, 0), e, giro); nuevos = set(bpy.data.objects) - antes
    r = next(o for o in nuevos if o.type == 'EMPTY' and o.parent is None); r.location = p; r.rotation_euler = (rad(tumbado), 0, rad(giro))
    piel = {'monedero': {O.TEJA: ('#74260f', (.36, .55), 5, .2, .012, 55)}, 'mochila': {O.VERDE: ('#2f4a3c', (.8, .95), 4, .14, .008, 130), '#0f6b59': ('#38564a', (.8, .95), 4, .14, .008, 130), O.TEJA: ('#8a5a35', (.5, .7), 5, .2, .012, 60)},
            'cesta': {'#c99a63': ('#b98a56', (.85, .97), 4, .1, .01, 30)}, 'recibo': {O.TEJA: ('#c9c5ba', (.8, .9), 4, .05, .004, 30)}}.get(n, {})
    cambio = {}
    for (h, *_), m in list(O.MATS.items()):
        if h in piel: cambio[m.name] = material(piel[h][0], piel[h][1], *piel[h][2:])
    for o in nuevos:
        if o.type in ('MESH', 'CURVE'):
            for k in range(len(o.data.materials)):
                m = o.data.materials[k]
                if m and m.name in cambio: o.data.materials[k] = cambio[m.name]
    return r

def ancha():
    lugar, T, canto = suelo_mes(10); suelo_fuera(18, 2.4, -14, 10, 3); pared(2.4, 40)
    q = lambda d, dx=0, dy=0: (lugar(d)[0]+dx, lugar(d)[1]+dy, .004)
    coloca('mochila', q(10, -.1, .25), .98, -16); coloca('cesta', q(15, .3, .2), .86, 14); coloca('monedero', q(24), .62, 10)
    coloca('llaves', (*lugar(1)[:1], lugar(1)[1]-.35, .06), .5, 24, -88); coloca('sobre', q(5, 0, .62), .62, -4, -9); pila(6.35, .2, T, canto, 6)
    sol(10.5, (.80, .60, -.50), (-9, -10.6, -4.9, 3.2, 10.6, 12), .72); O.camara((-.5, -14.4, 6.1), (-.1, 0, 2.34), 41)

def alta():
    lugar, T, canto = suelo_mes(6); suelo_fuera(14, 3.4, -14, 6, 5); pared(3.4, 40)
    q = lambda d, dx=0, dy=0: (lugar(d)[0]+dx, lugar(d)[1]+dy, .004)
    coloca('mochila', q(6, -.05, .3), .98, -14); coloca('cesta', q(3, 0, .3), .84, 12); coloca('monedero', q(24, .1), .66, 12)
    coloca('llaves', (lugar(12)[0]+.1, lugar(12)[1]-.3, .06), .5, 24, -88); pila(2.45, -3.45, T, canto, 5)
    sol(10.5, (.74, .70, -.60), (-7, -9.8, -4.6, 2.8, 9.4, 9), .72); O.camara((-1.2, -15.5, 9.2), (.05, -.45, .62), 74)

def mesa():
    pared(2.2, 40, 1.05); caja((40, 5.2, .22), (0, -.4, -.11), material('#8a5c38', (.32, .55), 1.4, .32, .006, 24), .03)
    coloca('telefono', (-.35, .1, 0), 1.0, 10); coloca('calendario', (2.15, .9, 0), .9, -16); coloca('sobre', (-2.35, 1.35, .02), .8, 8, -14); coloca('llaves', (1.25, -.85, .07), .5, 40, -88)
    sol(10.5, (.80, .60, -.52), (-9, -9.2, -4.4, 3.4, 9.8, 10), .72); O.camara((-1.4, -12.2, 3.7), (.05, 0, .85), 78)

def detalle():
    lugar, T, canto = suelo_mes(10); suelo_fuera(18, 2.4, -14, 10, 3); pared(2.4, 40)
    coloca('monedero', (*lugar(24), .004), .62, 16); x, y = lugar(26); pila(x+.35, y+.1, T, canto, 4, 24); coloca('llaves', (lugar(17)[0]+.1, lugar(17)[1]-.3, .06), .45, 30, -88)
    sol(10.5, (.80, .60, -.50), (-9, -11.4, -5.6, 3.2, 10.6, 9), .72); O.camara((-3.3, -6.6, 2.5), (-.42, -.72, .3), 62)
    d = C.scene.camera.data.dof; d.use_dof = True; d.focus_distance = (Vector((-3.3, -6.6, 2.5))-Vector((lugar(24)[0], lugar(24)[1]-.3, .3))).length; d.aperture_fstop = .55

VISTAS = {'ancha': (ancha, 2400, 1500), 'alta': (alta, 1000, 1160), 'mesa': (mesa, 1500, 1000), 'detalle': (detalle, 1200, 1300)}
if __name__ == '__main__':
    fuera, n = os.path.abspath(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 128
    for k in sys.argv[3:] or VISTAS:
        O.limpia(); f, w, h = VISTAS[k]; f(); foto(os.path.join(fuera, k+'.png'), w, h, n)
