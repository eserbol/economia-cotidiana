import type { ReactNode } from 'react'
import { ListaAyudas } from '../componentes/Comunes'
import { Pendiente } from '../componentes/Pendiente'
import { Dibujo } from '../componentes/Objetos'

const Cierre = () => (
  <section className="border-t-2 border-tinta bg-albero">
    <div className="marco flex flex-col items-start gap-5 py-10 md:flex-row md:items-center md:justify-between">
      <div><h2>¿Lo miramos juntos?</h2><p className="mt-2 text-[1.15rem]">La primera sesión es gratis.</p></div>
      <a href="/primera-sesion/" className="boton w-full md:w-auto">Pedir mi sesión gratis</a>
    </div>
  </section>
)

export function ComoTrabajo() {
  const S = ({ o, t, children }: { o: string; t: string; children: ReactNode }) => (
    <li className="group relative grid grid-cols-[4rem_minmax(0,1fr)] gap-4 pb-9 last:pb-0"><span className="absolute top-14 bottom-0 left-[1.85rem] w-1.5 bg-tinta group-last:hidden" aria-hidden="true" /><span className="relative grid size-16 place-items-center rounded-lg border-2 border-b-[5px] border-tinta bg-blanco p-2"><Dibujo que={o} className="size-full" /></span><div><h2 className="text-[1.6rem]!">{t}</h2><div className="mt-1 grid gap-2">{children}</div></div></li>
  )
  return (
    <>
      <div className="marco grid grid-cols-1 items-start gap-x-14 gap-y-10 py-10 lg:grid-cols-[1fr_24rem] lg:py-14">
        <div>
          <h1>Cómo trabajo</h1>
          <p className="mt-4 mb-9 text-[1.2rem]">Empezamos por una llamada gratis. Lo demás solo existe si tú lo pides.</p>
          <ol>
            <S o="telefono" t="Primera sesión gratuita"><p>Te llamo cuando te venga bien. Miramos lo que entra, lo que sale y qué te preocupa más.</p><p><strong>No te obliga a nada.</strong> No pido tarjeta ni datos del banco. Si después no quieres seguir, no pasa nada.</p></S>
            <S o="recibo" t="Diagnóstico"><p>Un solo pago. Repasamos juntos todos los gastos de casa, recibo a recibo. Te llevas un plan por escrito.</p><p>Precio: <Pendiente /></p></S>
            <S o="calendario" t="Acompañamiento"><p>Cada mes vemos qué ha pasado, qué ha funcionado y qué toca ahora.</p><p>Precio: <Pendiente /></p></S>
            <S o="mochila" t="Talleres"><p>Para grupos: asociaciones, colegios, vecinos. Economía de casa contada en claro.</p><p>Precio: <Pendiente /></p></S>
          </ol>
        </div>
        <aside className="grid gap-8">
          <div className="rounded-xl border-2 border-tinta bg-cielo p-5">
            <h2 className="text-[1.5rem]!">Lo que no hago</h2>
            <ul className="mt-3 grid gap-2">{['No vendo préstamos, seguros ni cuentas.', 'No digo dónde invertir.', 'No negocio deudas con bancos ni empresas.', 'No prometo resultados.', 'No pido tus claves. Nunca.'].map((x) => <li key={x} className="border-t-2 border-tinta pt-2">{x}</li>)}</ul>
          </div>
        </aside>
      </div>
      <Cierre />
    </>
  )
}

export function QuienSoy() {
  return (
    <>
      <div className="marco grid grid-cols-1 items-start gap-10 py-10 lg:grid-cols-[1fr_20rem] lg:py-14">
        <div className="max-w-[38rem]">
          <h1>Quién soy</h1>
          <p className="mt-4 text-[1.3rem] leading-snug">Soy Emilio. Ayudo a familias a organizar el dinero de casa.</p>
          <p className="mt-5"><Pendiente>experiencia propia de Emilio, contada por él</Pendiente></p>
          <h2 className="mt-10 text-[1.8rem]!">Cómo vas a sentirte en la llamada</h2>
          <ul className="mt-4 grid gap-3">
            <li className="border-l-4 border-verde pl-4"><strong>Sin vergüenza.</strong> No te voy a reñir ni a preguntar por qué compraste eso.</li>
            <li className="border-l-4 border-anil pl-4"><strong>Sin prisa.</strong> Si hay que parar, paramos.</li>
            <li className="border-l-4 border-almagre pl-4"><strong>Sin palabras raras.</strong> Si digo una, me la haces explicar.</li>
          </ul>
          <p className="mt-8 font-rotulo text-[2rem]">Emilio</p>
        </div>
        <div className="grid grid-cols-2 gap-3" aria-hidden="true">{[['llaves', 'bg-albero'], ['nevera', 'bg-rosa'], ['mochila', 'bg-cielo'], ['recibo', 'bg-albero']].map(([o, c]) => <span key={o} className={`grid aspect-square place-items-center rounded-xl border-2 border-b-[7px] border-tinta ${c}`}><Dibujo que={o} className="size-3/5" /></span>)}</div>
      </div>
      <Cierre />
    </>
  )
}

const FAQ: [string, ReactNode][] = [
  ['¿De verdad es gratis la primera sesión?', 'Sí. No pido tarjeta y no te obliga a nada. Si después no quieres seguir, no tienes que dar explicaciones.'],
  ['¿Qué tengo que preparar?', 'Nada. Si tienes a mano algún recibo, bien. Si no, empezamos a ojo.'],
  ['¿Cuánto dura la llamada?', <Pendiente>duración</Pendiente>],
  ['¿Cuándo me llamarás?', <>En la franja que elijas. Plazo de respuesta: <Pendiente /></>],
  ['¿Cuánto cuesta lo demás?', <>El precio del diagnóstico, del acompañamiento y de los talleres está <Pendiente />. Lo sabrás siempre antes de decidir.</>],
  ['No sé cuánto gasto. ¿Puedo usar el tablero?', 'Sí. Marca «No lo sé» y ponemos una cifra de partida. No es lo que «deberías» gastar: es un número redondo para empezar. Lo puedes cambiar.'],
  ['¿Quién ve los números que pongo?', 'Nadie. Se quedan en tu navegador y los puedes borrar con un botón. Solo me llegan si pides la sesión y marcas la casilla para adjuntarlos.'],
  ['¿Me vas a prestar dinero o a hablar con el banco?', 'No. No presto dinero, no negocio deudas y no recomiendo bancos ni inversiones. Te ayudo a ver tus cuentas y a organizarlas.'],
  ['¿Y si no me llega ni para lo básico?', <>Entonces, primero las ayudas públicas. Están en la <a href="/ayudas/">página de ayudas</a>, con enlaces oficiales. Son gratis y son un derecho.</>],
  ['¿Seguro que ganaré días?', 'No lo puedo prometer. El tablero hace la cuenta con los números que pones tú. Lo que pase luego depende de muchas cosas.'],
]

export function Preguntas() {
  return (
    <>
      <div className="lectura max-w-[46rem]! w-[min(100%-2.2rem,46rem)]! py-10 lg:py-14">
        <h1>Preguntas frecuentes</h1>
        <div className="mt-8 border-t-2 border-tinta">
          {FAQ.map(([p, r]) => (
            <details key={p} className="group border-b-2 border-tinta">
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-[1.15rem] leading-snug font-bold [&::-webkit-details-marker]:hidden">{p}<span className="grid size-8 flex-none place-items-center rounded-md border-2 border-tinta bg-albero text-[1.4rem] leading-none group-open:bg-cielo" aria-hidden="true"><span className="group-open:hidden">+</span><span className="hidden group-open:inline">−</span></span></summary>
              <p className="pr-12 pb-5">{r}</p>
            </details>
          ))}
        </div>
      </div>
      <Cierre />
    </>
  )
}

export function Ayudas() {
  return (
    <>
      <div className="lectura max-w-[46rem]! w-[min(100%-2.2rem,46rem)]! py-10 lg:py-14">
        <h1>Ayudas gratuitas</h1>
        <p className="mt-4 mb-4 text-[1.2rem]">Si no llega para la casa, la luz o la comida, empieza por aquí. Son ayudas públicas. Pedirlas no es pedir un favor.</p>
        <ListaAyudas nivel={2} />
      </div>
      <Cierre />
    </>
  )
}

/* ── Legales, en borrador ─────────────────── */

function Legal({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="lectura py-10 lg:py-14 [&_h2]:mt-9 [&_h2]:text-[1.5rem] [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
      <p className="mb-6 rounded-lg border-2 border-tinta bg-cielo px-3 py-2"><strong>Borrador.</strong> Este texto está sin revisar por un profesional.</p>
      <h1 className="text-[2.6rem]!">{titulo}</h1>
      {children}
    </div>
  )
}

export const AvisoLegal = () => (
  <Legal titulo="Aviso legal">
    <h2>Quién está detrás</h2>
    <ul><li>Titular: <Pendiente>nombre y apellidos</Pendiente></li><li>NIF: <Pendiente /></li><li>Domicilio: <Pendiente /></li><li>Correo electrónico: <Pendiente /></li><li>Teléfono: <Pendiente /></li></ul>
    <h2>Qué es esta web</h2>
    <p>Economía Cotidiana ofrece educación y ayuda para organizar la economía de casa. No es un servicio de inversión, de préstamos ni de negociación de deudas.</p>
    <h2>Sobre el resultado del tablero</h2>
    <p>Es una cuenta sencilla hecha con los números que pones tú, sobre un mes de 30 días. Es orientativa. No promete ningún ahorro.</p>
    <h2>Sobre las ayudas</h2>
    <p>La información viene de webs oficiales y lleva la fecha de consulta. Puede cambiar. La decisión es siempre de cada administración.</p>
    <h2>Precios</h2>
    <p>La primera sesión es gratuita. Precio de los demás servicios, con impuestos: <Pendiente /></p>
    <h2>Textos y dibujos</h2>
    <p>Son de esta web. Puedes compartir los enlaces. Para otro uso, pide permiso.</p>
  </Legal>
)

export const Privacidad = () => (
  <Legal titulo="Política de privacidad">
    <h2>En corto</h2>
    <p>Los números del tablero se quedan en tu navegador. Solo recibo datos si envías el formulario, y los uso para llamarte.</p>
    <h2>Quién es responsable</h2>
    <p><Pendiente>nombre, NIF, domicilio y correo de contacto</Pendiente></p>
    <h2>Qué datos y para qué</h2>
    <ul><li>Nombre, teléfono y franja: para llamarte.</li><li>Mensaje, si lo escribes: para preparar la llamada.</li><li>Tu resultado, solo si marcas la casilla: para verlo antes de llamarte.</li></ul>
    <h2>Por qué puedo usarlos</h2>
    <p>Porque tú me lo pides al enviar el formulario y das tu consentimiento. Lo puedes retirar cuando quieras.</p>
    <h2>Quién más interviene</h2>
    <p>La web está en Cloudflare y el correo se envía con Resend. Tratan los datos por encargo. Pueden hacerlo fuera de la Unión Europea: <Pendiente>revisar contratos y garantías</Pendiente>. No vendo ni cedo datos a nadie.</p>
    <h2>Cuánto tiempo los guardo</h2>
    <p><Pendiente>plazo de conservación</Pendiente></p>
    <h2>Contra el correo basura</h2>
    <p>Para evitar envíos automáticos se puede guardar durante una hora una huella cifrada de tu conexión. No sirve para saber quién eres.</p>
    <h2>Tus derechos</h2>
    <p>Puedes pedir ver tus datos, corregirlos, borrarlos, limitar su uso, oponerte o llevártelos. Escribe a <Pendiente>correo de contacto</Pendiente>. Si crees que no lo hago bien, puedes reclamar ante la <a href="https://www.aepd.es/">Agencia Española de Protección de Datos</a>.</p>
    <h2>Lo que se queda en tu navegador</h2>
    <p>Tus números se guardan ahí para que no los pierdas. Los borras con el botón «Borrar mis datos», al final de <a href="/tu-mes/">Tu mes</a>. Lo que escribes en el formulario se guarda hasta que lo envías o cierras la pestaña.</p>
  </Legal>
)

export const Cookies = () => (
  <Legal titulo="Cookies">
    <p>Esta web no usa cookies de publicidad ni de seguimiento. Tampoco mide visitas.</p>
    <h2>Lo que sí guarda tu navegador</h2>
    <ul><li>Los números de «Tu mes», para que sigan ahí si vuelves. Los borras con «Borrar mis datos».</li><li>Lo que escribes en el formulario, hasta que lo envías o cierras la pestaña.</li></ul>
    <p>Cloudflare, que aloja la web, puede usar cookies técnicas de seguridad: <Pendiente>comprobar al publicar</Pendiente></p>
  </Legal>
)

export const NoEncontrada = () => (
  <div className="lectura py-16"><h1>Esta baldosa no está puesta</h1><p className="mt-4 text-[1.2rem]">La página que buscas no existe o ha cambiado de sitio.</p><a href="/" className="boton mt-6">Volver al inicio</a></div>
)
