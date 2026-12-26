"""Objetos de casa en 3D. Uso: python arte/objetos.py SALIDA [muestras] [nombre...]
Necesita Blender como módulo de Python (pip install bpy)."""
import bpy, sys, math, os
from math import pi, sin, cos, radians as rad
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
C = bpy.context
MATS = {}
EXPO = -.55

def lin(h):
    r = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in r] + [1]

def mat(h, rug=.42, metal=0, capa=.15, luz=0, textura=None):
    k = (h, rug, metal, capa, luz, textura)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = rug
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = capa; b.inputs['Coat Roughness'].default_value = .2
    if luz: b.inputs['Emission Color'].default_value = lin(h); b.inputs['Emission Strength'].default_value = luz
    if textura:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(textura, check_existing=True)
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    MATS[k] = m
    return m

VERDE, OSCURO, ALBERO, TEJA, CAL, ANIL, CIELO, ROSA = '#0b5a4b', '#14332c', '#f3b73a', '#c44a2f', '#f7f3ea', '#26417f', '#b9d9e6', '#f0a596'
laton = lambda: mat('#d9a441', .24, 1, 0)
acero = lambda: mat('#c9ced2', .2, 1, 0)

def fin(o, m, bisel=0, seg=5, suave=True):
    o.data.materials.clear(); o.data.materials.append(m)
    if bisel:
        d = o.modifiers.new('b', 'BEVEL'); d.width = bisel; d.segments = seg; d.limit_method = 'ANGLE'
    if suave and o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
        w = o.modifiers.new('n', 'WEIGHTED_NORMAL'); w.keep_sharp = False
    return o

def caja(t, p, m, bisel=.05, giro=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=giro); o = C.object; o.scale = t
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return fin(o, m, bisel)

def cil(r, h, p, m, giro=(0, 0, 0), bisel=.03, r2=None, v=64):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, rotation=giro, vertices=v); return fin(C.object, m, bisel)

def bola(r, p, m, esc=(1, 1, 1), giro=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, rotation=giro, segments=64, ring_count=32); C.object.scale = esc; return fin(C.object, m)

def toro(R, r, p, m, giro=(0, 0, 0), esc=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=p, rotation=giro, major_segments=96, minor_segments=24); C.object.scale = esc; return fin(C.object, m)

def tubo(pts, r, m, curvo=True, cierra=False):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.resolution_u = 24; c.use_fill_caps = True
    s = c.splines.new('BEZIER' if curvo else 'POLY')
    if curvo:
        s.bezier_points.add(len(pts)-1)
        for q, a in zip(s.bezier_points, pts): q.co = a; q.handle_left_type = q.handle_right_type = 'AUTO'
    else:
        s.points.add(len(pts)-1)
        for q, a in zip(s.points, pts): q.co = (*a, 1)
    s.use_cyclic_u = cierra
    o = bpy.data.objects.new('t', c); C.collection.objects.link(o); c.materials.append(m); return o

def plancha(pts, g, p, m, bisel=.03, giro=(pi/2, 0, 0)):
    """Silueta plana con grosor. Por defecto, de pie y mirando al frente."""
    c = bpy.data.curves.new('p', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = g/2; c.bevel_depth = bisel; c.bevel_resolution = 4
    s = c.splines.new('POLY'); s.points.add(len(pts)-1)
    for q, a in zip(s.points, pts): q.co = (*a, 0, 1)
    s.use_cyclic_u = True
    o = bpy.data.objects.new('p', c); C.collection.objects.link(o); o.location = p; o.rotation_euler = giro; c.materials.append(m); return o

def torno(perfil, p, m, sub=2):
    """Pieza de revolución a partir de su perfil (radio, altura)."""
    n = 96; v = []; f = []
    for r, z in perfil: v += [(max(r, .0005)*cos(2*pi*i/n), max(r, .0005)*sin(2*pi*i/n), z) for i in range(n)]
    for j in range(len(perfil)-1): f += [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for i in range(n)]
    me = bpy.data.meshes.new('r'); me.from_pydata(v, [], f); o = bpy.data.objects.new('r', me); C.collection.objects.link(o); o.location = p
    fin(o, m); o.modifiers.clear(); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub; return o

# ── Objetos: de unos 2 de alto, apoyados en z = 0 y mirando a -Y ──

def llaves():
    def llave(x, z, g, m, y):
        o0 = set(bpy.data.objects)
        toro(.3, .1, (0, 0, 0), m, (pi/2, 0, 0)); cil(.075, 1.05, (0, 0, -.88), m)
        for h, l in ((-1.05, .26), (-1.24, .2), (-1.38, .28)): caja((l, .09, .1), (l/2, 0, h), m, .02)
        cil(.12, .08, (0, 0, -.42), m)
        e = bpy.data.objects.new('e', None); C.collection.objects.link(e)
        for o in set(bpy.data.objects) - o0 - {e}: o.parent = e
        e.location = (x, y, z); e.rotation_euler = (0, g, 0)
    toro(.36, .035, (0, 0, 1.72), acero(), (pi/2, .2, 0))
    llave(-.18, 1.32, rad(14), laton(), -.06); llave(.24, 1.36, rad(-24), acero(), .1)
    caja((.5, .13, .66), (.62, -.12, 1.0), mat(VERDE), .06, (0, rad(-34), 0)); tubo([(.3, 0, 1.6), (.4, -.1, 1.45), (.45, -.12, 1.3)], .028, acero())

def bombilla():
    torno([(0, 2.02), (.3, 1.98), (.55, 1.8), (.66, 1.5), (.6, 1.2), (.42, .95), (.3, .75), (.28, .62)], (0, 0, 0), mat('#ffcf63', .16, 0, .6, .35))
    for i in range(4): toro(.27-.012*i, .055, (0, 0, .56-.12*i), acero())
    cil(.25, .46, (0, 0, .36), acero()); cil(.2, .14, (0, 0, .08), mat(OSCURO), r2=.24)

def grifo():
    m = acero()
    cil(.42, .1, (.35, 0, .05), m); cil(.2, .9, (.35, 0, .5), m, bisel=.04); bola(.23, (.35, 0, .98), m)
    tubo([(.35, 0, .9), (.33, 0, 1.45), (-.05, 0, 1.78), (-.45, 0, 1.55), (-.5, 0, 1.2)], .13, m); cil(.16, .16, (-.5, 0, 1.16), m)
    tubo([(.5, 0, .98), (.8, 0, 1.02), (1.0, 0, 1.12)], .06, m); bola(.13, (1.0, 0, 1.13), mat(TEJA))
    torno([(0, .84), (.05, .74), (.13, .58), (.14, .47), (.09, .38), (0, .35)], (-.5, 0, 0), mat('#5fa8c9', .08, 0, 1))

def movil():
    g = (0, 0, 0)
    caja((1.0, .13, 1.95), (0, 0, .98), mat(OSCURO, .3, .3), .12, g); caja((.88, .02, 1.8), (0, -.062, .98), mat(CAL, .2, 0, .8, .15), .05, g)
    for i, (h, c) in enumerate(((.35, ALBERO), (.6, TEJA), (.9, VERDE))): caja((.17, .07, h), (-.25+.25*i, -.09, .42+h/2), mat(c), .03)
    caja((.6, .03, .09), (0, -.08, 1.6), mat('#c9d3cf'), .02); caja((.36, .03, .09), (-.12, -.08, 1.44), mat('#c9d3cf'), .02)

def tele():
    caja((2.1, .14, 1.28), (0, 0, 1.12), mat(OSCURO, .3), .06); caja((1.96, .03, 1.14), (0, -.065, 1.12), mat(ANIL, .14, 0, 1, .12), .02)
    plancha([(-.2, -.26), (.28, 0), (-.2, .26)], .06, (0, -.12, 1.12), mat(CAL, .3, 0, .2, .2), .03)
    cil(.07, .42, (0, .04, .32), acero()); cil(.52, .07, (0, 0, .035), acero())

def nevera():
    m = mat(CIELO, .25, 0, .7)
    caja((1.02, .85, 1.32), (0, 0, .75), m, .1); caja((1.02, .85, .62), (0, 0, 1.75), m, .1)
    for z, h in ((1.0, .5), (1.68, .28)): tubo([(-.36, -.42, z-h/2), (-.36, -.52, z-h/2+.04), (-.36, -.52, z+h/2-.04), (-.36, -.42, z+h/2)], .032, acero(), False)
    caja((.36, .015, .44), (.16, -.435, .98), mat(CAL, .8, 0, 0), .004, (0, rad(-5), 0)); cil(.06, .05, (.17, -.46, 1.15), mat(TEJA), (pi/2, 0, 0), .012)
    for i in range(3): caja((.22-.05*(i == 2), .012, .022), (.16, -.446, 1.05-.085*i), mat('#8a938f'), 0, (0, rad(-5), 0))
    for x in (-.35, .35): cil(.07, .1, (x, -.2, .05), mat(OSCURO))

def mochila():
    m = mat(VERDE, .7, 0, 0)
    caja((1.25, .68, 1.5), (0, 0, .8), m, .32); caja((.95, .34, .72), (0, -.36, .52), mat('#0f6b59', .7, 0, 0), .14)
    tubo([(-.44, -.55, .76), (0, -.57, .76), (.44, -.55, .76)], .022, laton()); caja((.06, .04, .16), (.3, -.58, .68), laton(), .015)
    tubo([(-.46, -.33, 1.1), (-.34, -.36, 1.36), (0, -.36, 1.45), (.34, -.36, 1.36), (.46, -.33, 1.1)], .024, laton())
    tubo([(-.2, .05, 1.5), (-.18, .05, 1.78), (.18, .05, 1.78), (.2, .05, 1.5)], .055, mat(TEJA, .6))
    for s in (-1, 1): caja((.2, .42, .62), (.68*s, -.02, .45), mat(TEJA, .7, 0, 0), .09)

def recibo():
    p = mat(CAL, .75, 0, 0); n = 7; a = 1.2
    z = [(-a/2, 1.75), (a/2, 1.75)] + [(a/2 - a*i/(2*n), .02 + (.1 if i % 2 == 0 else 0)) for i in range(2*n+1)]
    plancha(z, .035, (0, 0, 0), p, .006)
    cil(.2, a+.02, (0, .16, 1.76), p, (0, pi/2, 0), .02); cil(.09, a+.12, (0, .16, 1.76), mat(TEJA), (0, pi/2, 0), .02)
    l = mat('#7f8a86', .8, 0, 0)
    caja((.62, .02, .1), (-.16, -.03, 1.42), mat(VERDE), .01)
    for i in range(4): caja((.5-.08*(i % 2), .015, .045), (-.22-.04*(i % 2), -.028, 1.18-.15*i), l, .005); caja((.2, .015, .045), (.38, -.028, 1.18-.15*i), l, .005)
    caja((.46, .04, .19), (.25, -.035, .42), mat(ALBERO), .02)

def bus():
    m = mat(TEJA, .25, 0, .7); v = mat('#22363b', .08, 0, 1)
    caja((2.3, .86, .98), (0, 0, .74), m, .13); caja((2.12, .88, .4), (0, 0, .9), v, .05)
    for x in (-.62, -.1, .42): caja((.06, .9, .42), (x, 0, .9), m, .01)
    caja((2.32, .88, .07), (0, 0, .52), mat(CAL), .01); caja((1.9, .7, .07), (0, 0, 1.25), mat(CAL), .03)
    for x in (-.7, .7):
        for y in (-.4, .4): cil(.24, .16, (x, y, .24), mat('#1c2422', .8, 0, 0), (pi/2, 0, 0), .04); cil(.11, .18, (x, y, .24), acero(), (pi/2, 0, 0), .02)
    for y in (-.28, .28): cil(.07, .05, (-1.16, y, .44), mat('#ffe9ad', .2, 0, 1, .6), (0, pi/2, 0), .01)

def cesta():
    papel = mat('#c99a63', .85, 0, 0)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, .6)); o = C.object; o.scale = (1.2, .7, 1.2); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for v in o.data.vertices:
        if v.co.z < 0: v.co.x *= .9; v.co.y *= .9
    import bmesh; b = bmesh.new(); b.from_mesh(o.data); b.faces.ensure_lookup_table(); bmesh.ops.delete(b, geom=[max(b.faces, key=lambda f: f.calc_center_median().z)], context='FACES'); b.to_mesh(o.data); b.free()
    fin(o, papel); o.modifiers.clear(); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .03; e = o.modifiers.new('b', 'BEVEL'); e.width = .012; e.segments = 3
    for y in (-.36,): tubo([(-.26, y, 1.0), (-.26, y-.03, 1.38), (.26, y-.03, 1.38), (.26, y, 1.0)], .026, mat(VERDE))
    tubo([(.3, .1, .7), (.44, .12, 1.4), (.52, .12, 1.98)], .13, mat('#d79a4a', .6)); 
    for i in range(3): toro(.105, .02, (.415+.035*i, .115, 1.36+.19*i), mat('#f0cf94', .7), (rad(30), rad(18), 0))
    bola(.27, (-.05, -.02, 1.24), mat(TEJA, .2, 0, .8)); bola(.24, (-.36, .1, 1.24), mat('#8fae3c', .35)); tubo([(-.05, -.02, 1.48), (-.04, 0, 1.6)], .022, mat('#3b6b2f'))
    for a, h in ((-.3, .75), (0, .9), (.25, .72)): bola(.15, (-.36+a*.45, .2, 1.4+h*.25), mat('#2f7d4f', .5), (.8, .3, 2.0), (0, a, 0))
    caja((.42, .02, .42), (0, -.345, .52), mat(CAL, .7, 0, 0), .06, (rad(-3.5), 0, 0)); cil(.12, .03, (0, -.365, .52), mat(VERDE), (pi/2, 0, 0), .008)

def sobre():
    caja((1.9, .14, 1.28), (0, 0, .68), mat(CAL, .6, 0, 0), .05)
    plancha([(-.9, .58), (.9, .58), (.08, -.1), (-.08, -.1)], .03, (0, -.09, .72), mat('#ece4d2', .6, 0, 0), .02)
    cil(.17, .06, (0, -.14, .66), mat(TEJA, .3, 0, .6), (pi/2, 0, 0), .025)
    caja((1.6, .03, .9), (.06, .05, 1.0), mat(VERDE, .6), .02); caja((.9, .035, .05), (-.15, .035, 1.38), mat(ALBERO), .01)

def monedero():
    cuero = mat(TEJA, .45, 0, .25)
    o = bola(1, (0, 0, .68), cuero, (.98, .46, .68))
    for v in o.data.vertices:
        z = v.co.z
        if z > .35: v.co.z = .35 + (z-.35)*.55
        if z < -.75: v.co.z = -.75 + (z+.75)*.4
        v.co.x *= 1 + .06*(-z)
    m = laton()
    for y in (-.13, .13): tubo([(-.86, y*.8, .86), (-.76, y*1.4, 1.14), (-.4, y*1.5, 1.27), (0, y*1.5, 1.3), (.4, y*1.5, 1.27), (.76, y*1.4, 1.14), (.86, y*.8, .86)], .062, m)
    for s in (-1, 1): bola(.07, (.86*s, 0, .86), m)
    tubo([(-.02, -.12, 1.32), (-.08, -.08, 1.46)], .035, m); tubo([(.02, .12, 1.32), (.08, .08, 1.46)], .035, m)
    bola(.125, (-.1, -.07, 1.54), m); bola(.125, (.12, .07, 1.54), m)

def telefono():
    m = mat(VERDE, .22, 0, .8)
    o = caja((1.5, 1.05, .8), (0, 0, .42), m, .16)
    for v in o.data.vertices:
        if v.co.z > 0: v.co.x *= .68; v.co.y = v.co.y*.55 + .16
    g = (rad(55), 0, 0)
    cil(.4, .06, (0, -.3, .5), mat(CAL, .3), (rad(56), 0, 0), .02); cil(.15, .1, (0, -.32, .515), laton(), (rad(56), 0, 0), .02)
    for i in range(10):
        a = 2*pi*i/12 + .5; q = Vector((.275*cos(a), .275*sin(a), .035)); q.rotate(__import__('mathutils').Euler((rad(56), 0, 0))); cil(.052, .02, (q.x, q.y-.3, q.z+.5), mat(OSCURO), (rad(56), 0, 0), .005, v=32)
    for s in (-1, 1): caja((.1, .3, .22), (.34*s, .16, .9), m, .04)
    tubo([(-.72, .16, 1.0), (-.6, .16, 1.17), (0, .16, 1.24), (.6, .16, 1.17), (.72, .16, 1.0)], .11, m)
    for s in (-1, 1): cil(.24, .2, (.74*s, .16, .95), m, (0, rad(12)*s, 0), .06, .19)

def calendario():
    for s in (-1, 1): caja((1.7, .05, 1.45), (0, .27*s, .72), mat(CAL, .6, 0, 0) if s < 0 else mat(OSCURO), .02, (rad(21)*s, 0, 0))
    def p(x, z, y=-.03):  # punto sobre la hoja de delante
        a = rad(-21); return (x, -.27 + cos(a)*y - sin(a)*z, .72 + sin(a)*y + cos(a)*z)
    g = (rad(-21), 0, 0)
    caja((1.66, .03, .3), p(0, .5), mat(TEJA), .02, g)
    for f in range(4):
        for c in range(6):
            n = f*6+c; k = ALBERO if n == 23 else ('#cfd8d4' if n % 6 < 5 else '#a9c9bd'); caja((.19, .05 if n == 23 else .025, .15), p(-.66+.264*c, .2-.22*f, -.04), mat(k), .02, g)
    for i in range(7): toro(.085, .02, (-.66+.22*i, 0, 1.41), acero(), (0, pi/2, 0))

def casa():
    caja((1.35, 1.1, 1.0), (0, 0, .5), mat(CAL, .6, 0, 0), .04)
    plancha([(-.92, 0), (.92, 0), (0, .78)], 1.3, (0, 0, .98), mat(TEJA, .5), .04)
    caja((.36, .06, .62), (-.25, -.55, .33), mat(VERDE), .03); bola(.035, (-.13, -.59, .33), laton()); caja((.36, .05, .36), (.32, -.55, .56), mat('#ffdc8a', .2, 0, .5, .5), .02)
    caja((.03, .07, .36), (.32, -.56, .56), mat(CAL), 0); caja((.36, .07, .03), (.32, -.56, .56), mat(CAL), 0); caja((.2, .2, .5), (.45, .2, 1.6), mat(CAL, .6), .02)

OBJ = {f.__name__: f for f in (llaves, bombilla, grifo, movil, tele, nevera, mochila, recibo, bus, cesta, sobre, monedero, telefono, calendario, casa)}

def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()

def luces(fuerza=1, mundo=.55):
    def area(p, e, t, c='#ffffff'):
        d = bpy.data.lights.new('l', 'AREA'); d.energy = e*fuerza; d.size = t; d.color = lin(c)[:3]; o = bpy.data.objects.new('l', d); C.collection.objects.link(o); o.location = p
        o.rotation_euler = (Vector((0, 0, .8))-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    area((-4, -4.5, 6), 420, 3.5, '#fff4e2'); area((5, -3, 3), 130, 4, '#e3efff'); area((1, 5, 5), 260, 3)
    w = bpy.data.worlds.new('w'); C.scene.world = w; w.use_nodes = True; b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = (.9, .94, 1, 1); b.inputs[1].default_value = mundo

def suelo():
    bpy.ops.mesh.primitive_plane_add(size=30); C.object.is_shadow_catcher = True

def camara(desde, a, foco):
    c = bpy.data.cameras.new('c'); c.lens = foco; o = bpy.data.objects.new('c', c); C.collection.objects.link(o); o.location = desde; o.rotation_euler = (Vector(a)-Vector(desde)).to_track_quat('-Z', 'Y').to_euler(); C.scene.camera = o

def render(ruta, w, h, n):
    s = C.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = n; s.cycles.use_denoising = True; s.cycles.max_bounces = 6
    s.render.film_transparent = True; s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'Standard'; s.view_settings.exposure = EXPO
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = ruta; bpy.ops.render.render(write_still=True)

def pon(nombre, p, e=1, giro=0):
    """Coloca un objeto dentro de una escena."""
    antes = set(bpy.data.objects); OBJ[nombre]()
    r = bpy.data.objects.new('g', None); C.collection.objects.link(r)
    for o in set(bpy.data.objects) - antes - {r}:
        if o.parent is None: o.parent = r
    r.location = p; r.scale = (e, e, e); r.rotation_euler = (0, 0, rad(giro))

def tablero():
    """El mes: 24 baldosas puestas, 6 huecos y los objetos que se pagan."""
    caja((6.5, 5.5, .3), (0, 0, -.17), mat('#dfe5df', .6, 0, 0), .13)
    lugar = lambda d: ((lambda f, c: (-2.5 + (c if f % 2 == 0 else 5-c), 2 - f))((d-1)//6, (d-1) % 6))
    for d in range(1, 31):
        x, y = lugar(d)
        if d > 24: caja((.86, .86, .02), (x, y, -.012), mat('#b4beb7', .9, 0, 0), .008); continue
        caja((.92, .92, .16), (x, y, .06), mat(CAL, .3), .035)
        bpy.ops.mesh.primitive_plane_add(size=.86, location=(x, y, .1425)); C.object.data.materials.append(mat('#ffffff', .45, 0, .1, 0, os.path.join(AQUI, 'texturas', f'{(d-1)//7}.png')))
    for d, n, e, g in ((1, 'casa', .5, 14), (3, 'llaves', .5, 8), (5, 'tele', .42, 8), (6, 'recibo', .48, -6), (8, 'bombilla', .52, 0), (10, 'mochila', .52, 14), (12, 'grifo', .46, 0), (15, 'cesta', .52, 12), (17, 'movil', .44, 24), (20, 'bus', .38, 28), (24, 'monedero', .62, 14)):
        x, y = lugar(d); pon(n, (x, y, .15), e, g)
    luces(1.55, .5); camara((-3.6, -12.6, 10.0), (.12, .1, .3), 70)

def llamada():
    pon('telefono', (.1, -.1, 0), 1.15, 4); pon('calendario', (-1.75, .75, 0), .95, 14); pon('recibo', (1.75, .7, 0), .95, -16); pon('llaves', (1.6, -.75, 0), .55, -8)
    luces(1.2); suelo(); camara((-1.6, -11.5, 4.6), (0, .1, .75), 82)

def cocina():
    pon('nevera', (-.75, .9, 0), 1.35, 6); pon('mochila', (.75, .35, 0), .95, -10); pon('cesta', (-1.0, -.75, 0), .72, 12); pon('monedero', (.55, -1.0, 0), .6, -6); pon('sobre', (1.75, .75, 0), .7, -18)
    luces(1.2); suelo(); camara((-1.4, -11.5, 4.6), (.2, .1, 1.32), 70)

ESCENAS = {'tablero': (tablero, 1400, 1120), 'llamada': (llamada, 1200, 800), 'cocina': (cocina, 1100, 1000)}

if __name__ == '__main__':
    fuera, n = os.path.abspath(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 96
    t = float(os.environ.get('TAM', 1))
    for k in sys.argv[3:] or [*OBJ, *ESCENAS]:
        limpia(); ruta = os.path.join(fuera, k+'.png')
        if k in ESCENAS:
            f, w, h = ESCENAS[k]; f(); render(ruta, int(w*t), int(h*t), n)
        else:
            OBJ[k](); luces(); camara((-3.1, -8.6, 4.0), (0, 0, .92), 105); render(ruta, 512, 512, n)
