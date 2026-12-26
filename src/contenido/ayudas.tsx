export const CONSULTA = '26/12/2026'

export interface Ayuda { id: string; objeto: string; titulo: string; que: string; quien: string; como: string; ojo?: string; enlaces: { texto: string; url: string }[] }

/** Cada dato está contrastado en FUENTES.md. Si tocas algo, cambia CONSULTA. */
export const AYUDAS: Ayuda[] = [
  {
    id: 'servicios-sociales', objeto: 'telefono', titulo: 'Servicios sociales de tu ayuntamiento',
    que: 'Una persona te escucha, mira tu caso y te dice qué ayudas hay en tu zona. Es la mejor primera llamada.',
    quien: 'Cualquiera que lo necesite. Cada comunidad tiene sus propias ayudas.',
    como: 'Llama a tu ayuntamiento y pide cita en tu centro de servicios sociales. Si es urgente, dilo al empezar.',
    enlaces: [{ texto: 'Ministerio de Derechos Sociales: servicios sociales', url: 'https://www.dsca.gob.es/es/derechos-sociales/servicios-sociales' }],
  },
  {
    id: 'bono-social', objeto: 'bombilla', titulo: 'Bono social eléctrico',
    que: 'Un descuento en la factura de la luz: el 35 % o el 50 %, según tu situación. Del 1 de enero de 2026 al 31 de enero de 2027 es mayor: el 42,5 % o el 57,5 %.',
    quien: 'Según lo que entra en casa y cuántos sois. También familias numerosas, pensionistas con la pensión mínima y quien cobra el Ingreso Mínimo Vital. Tiene que ser tu vivienda habitual, con 10 kW o menos y tarifa regulada (PVPC).',
    como: 'Se pide a una comercializadora de referencia, por teléfono, correo electrónico o carta. Si tienes otra tarifa, puedes pasarte a la regulada al pedirlo.',
    ojo: 'Con el bono, si hay facturas sin pagar, el plazo antes de un corte es de cuatro meses y no de dos.',
    enlaces: [
      { texto: 'MITECO: a quién pedirlo y teléfonos', url: 'https://www.miteco.gob.es/es/energia/pobreza-energetica/pe-001/como-solicitarlo.html' },
      { texto: 'CNMC: requisitos y papeles', url: 'https://www.cnmc.es/facil-para-ti/que-hace-la-cnmc-para-consumidores/bono-social-electrico' },
      { texto: 'BOE: descuentos hasta el 31 de enero de 2027', url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-26787' },
    ],
  },
  {
    id: 'imv', objeto: 'sobre', titulo: 'Ingreso Mínimo Vital',
    que: 'Un dinero mensual de la Seguridad Social. Completa lo que entra en casa hasta un mínimo. Se puede cobrar aunque trabajes, dentro de unos límites. Si hay menores, puede llevar un complemento.',
    quien: 'En general, desde los 23 años, o desde los 18 con menores a cargo. Con al menos un año de residencia legal en España, y pocos ingresos y patrimonio. Hay excepciones.',
    como: 'Se pide gratis a la Seguridad Social: por internet (también sin certificado digital), por correo o en sus oficinas.',
    enlaces: [
      { texto: 'Seguridad Social: Ingreso Mínimo Vital', url: 'https://imv.seg-social.es/' },
      { texto: 'BOE: ley del Ingreso Mínimo Vital', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2021-21007' },
    ],
  },
  {
    id: 'segunda-oportunidad', objeto: 'recibo', titulo: 'Ley de Segunda Oportunidad',
    que: 'Una vía judicial para personas de buena fe que no pueden pagar sus deudas. Puede ser con un plan de pagos o entregando los bienes que se tengan. No borra todo: quedan fuera, por ejemplo, las pensiones de alimentos y parte de las deudas públicas. La hipoteca tiene reglas propias.',
    quien: 'Personas particulares y autónomas, si cumplen las condiciones de la ley. Lo decide un juzgado.',
    como: 'Antes de pagar a nadie, pregunta en el Colegio de Abogados de tu provincia por el servicio de orientación jurídica y la justicia gratuita.',
    ojo: 'Esto es solo orientación. Emilio no lleva estos procesos.',
    enlaces: [
      { texto: 'BOE: Ley Concursal, artículos 486 a 502', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2020-4859#a4-98' },
      { texto: 'BOE: ley de justicia gratuita', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1996-750' },
    ],
  },
]
