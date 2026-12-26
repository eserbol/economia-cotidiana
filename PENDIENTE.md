# Pendiente

## Imprescindible antes de publicar
- [ ] **Quién soy**: experiencia propia de Emilio, contada por él. `src/paginas/Fijas.tsx`
- [ ] **Precios** de diagnóstico, acompañamiento y talleres, con impuestos. `src/componentes/Tique.tsx` y `src/paginas/Fijas.tsx`
- [ ] **Titular**: nombre y apellidos, NIF, domicilio, correo y teléfono. Lo pide el [artículo 10 de la LSSI](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758). `src/paginas/Fijas.tsx`
- [ ] **Textos legales** (aviso, privacidad y cookies): son borradores. Que los revise un profesional.
- [ ] **Privacidad**: plazo de conservación, y contratos y garantías de Cloudflare y Resend.
- [ ] **Correo**: cuenta en Resend, dominio verificado y las tres variables de `.env.example`. Solo se ha probado con un correo simulado: envía una petición real antes de abrir la web.
- [ ] **Dominio**: poner `SITE_URL`. Sin él, no sale la imagen al compartir enlaces.
- [ ] Al terminar, poner `INDEXAR=si`. Hasta entonces, la web pide a los buscadores que no la muestren.

## Preguntas frecuentes
- [ ] Cuánto dura la primera llamada.
- [ ] En cuánto tiempo respondes.
- [ ] Confirmar las franjas: mañana, mediodía, tarde, me da igual. `src/contenido/franjas.ts`

## Confirmar con Emilio
- [ ] **Lo que he escrito en tu nombre**: qué incluye cada servicio (por ejemplo, "un plan por escrito"), "Lo que no hago", que no llevas procesos de Segunda Oportunidad, la carta de la portada y el texto de «Quién soy».
- [ ] **Estimaciones de «No lo sé»**: son cifras redondas mías, sin estadística detrás. Repásalas en `estimar`, en `src/calculo/casa.ts`.
- [ ] **Cookies**: comprobar al publicar si Cloudflare pone alguna.

## Con fecha
- [ ] **Antes del 31/01/2027**: el descuento mayor del bono social (42,5 % y 57,5 %) acaba ese día, y el decreto tiene que pasar por el Congreso. Revisar `src/contenido/ayudas.tsx`.
- [ ] Revisar todas las ayudas cada tres meses y cambiar la fecha. Fuentes en `FUENTES.md`.

## Recomendado
- [ ] Activar el límite de envíos (KV `LIMITE`, explicado en `.env.example`). Si llega correo basura, añadir Cloudflare Turnstile.
- [ ] Probar en un par de móviles reales. Se ha probado en Chromium, no en Safari ni Firefox.
