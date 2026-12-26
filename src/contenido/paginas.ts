export interface Pagina { ruta: string; archivo: string; titulo: string; descripcion: string; cartel: string; objeto: string; viva?: boolean; borrador?: boolean }

/** Título, descripción e imagen para compartir de cada página. `viva`: necesita JavaScript. */
export const PAGINAS: Pagina[] = [
  { ruta: '/', archivo: 'inicio', titulo: '¿A qué día llegas? | Economía Cotidiana', descripcion: 'Pon tus gastos y mira a qué día del mes llegas. Sin registro y sin juicios. Y si quieres, lo miramos juntos: la primera sesión es gratis.', cartel: '¿A qué día llegas?', objeto: 'monedero', viva: true },
  { ruta: '/tu-mes/', archivo: 'tu-mes', titulo: 'Tu mes, día a día | Economía Cotidiana', descripcion: 'Un tablero de 30 días para ver dónde se acaba el dinero y probar cómo ganar días. Tus datos no salen de tu navegador.', cartel: 'Tu mes, día a día', objeto: 'calendario', viva: true },
  { ruta: '/como-trabajo/', archivo: 'como-trabajo', titulo: 'Cómo trabajo | Economía Cotidiana', descripcion: 'Una primera sesión gratis que no te obliga a nada. Después, solo si quieres: diagnóstico, acompañamiento o talleres.', cartel: 'Cómo trabajo', objeto: 'recibo' },
  { ruta: '/quien-soy/', archivo: 'quien-soy', titulo: 'Quién soy | Economía Cotidiana', descripcion: 'Soy Emilio. Ayudo a familias a organizar el dinero de casa, con calma y sin palabras raras.', cartel: 'Quién soy', objeto: 'llaves' },
  { ruta: '/preguntas/', archivo: 'preguntas', titulo: 'Preguntas frecuentes | Economía Cotidiana', descripcion: 'Qué pasa en la primera sesión, qué cuesta, qué hago con tus datos y qué cosas no hago.', cartel: 'Preguntas frecuentes', objeto: 'nevera' },
  { ruta: '/ayudas/', archivo: 'ayudas', titulo: 'Ayudas gratuitas para llegar a fin de mes | Economía Cotidiana', descripcion: 'Servicios sociales, bono social de la luz, Ingreso Mínimo Vital y Segunda Oportunidad. Qué son y cómo se piden, con enlaces oficiales.', cartel: 'Ayudas gratuitas', objeto: 'telefono' },
  { ruta: '/primera-sesion/', archivo: 'primera-sesion', titulo: 'Pide tu primera sesión gratis | Economía Cotidiana', descripcion: 'Deja tu teléfono y Emilio te llama. Es gratis y no te obliga a nada.', cartel: '¿Lo miramos juntos?', objeto: 'telefono', viva: true },
  { ruta: '/aviso-legal/', archivo: 'aviso-legal', titulo: 'Aviso legal | Economía Cotidiana', descripcion: 'Quién está detrás de esta web y con qué condiciones se usa.', cartel: 'Aviso legal', objeto: 'casa', borrador: true },
  { ruta: '/privacidad/', archivo: 'privacidad', titulo: 'Política de privacidad | Economía Cotidiana', descripcion: 'Qué datos se piden, para qué, cuánto tiempo se guardan y cómo borrarlos.', cartel: 'Privacidad', objeto: 'llaves', borrador: true },
  { ruta: '/cookies/', archivo: 'cookies', titulo: 'Cookies | Economía Cotidiana', descripcion: 'Esta web no usa cookies de publicidad ni de seguimiento.', cartel: 'Cookies', objeto: 'casa', borrador: true },
]
export const NO_ENCONTRADA: Pagina = { ruta: '/404.html', archivo: 'inicio', titulo: 'Página no encontrada | Economía Cotidiana', descripcion: 'Esta página no existe.', cartel: '', objeto: 'casa', borrador: true }
