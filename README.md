# Economía Cotidiana

```bash
npm install
npm test            # cálculos y servidor
npm run dev         # desarrollo (sin formulario)
```

Probar la web entera, con el formulario y un correo simulado:

```bash
cp .env.example .dev.vars   # rellena con datos de prueba y activa CORREO_API_URL
npm run correo-simulado     # terminal 1
npm run build && npm run previa   # terminal 2: http://localhost:8788
npm run recorrido           # terminal 3 (necesita Playwright con Chromium)
npm run capturas            # opcional: capturas a 390, 768 y 1440 px
```

Cloudflare Pages: orden `npm run build`, carpeta `dist`, Node 22. Variables en `.env.example`.

- `src/calculo` cálculos, sin interfaz · `src/servidor` y `functions` formulario · `src/contenido` textos con datos
- Para rehacer las imágenes de compartir: `CONSERVAR_SSR=1 npm run build && npm run imagenes && npm run build`
- Objetos en 3D: `node arte/texturas.mjs`, `python arte/objetos.py CARPETA` (necesita `bpy` y Python 3.13) y `sh arte/empaquetar.sh CARPETA`
- Lee también: PENDIENTE.md, DECISIONES.md, DISENO.md y FUENTES.md
