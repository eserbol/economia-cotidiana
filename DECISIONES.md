# Decisiones

## Cálculo
- **Mes de 30 días.** Los cobros del día 31 cuentan como día 30.
- **El tablero empieza el día del cobro más grande.** Si cobras el 28, la primera baldosa es la 28. Se muestra el día del calendario y, debajo, cuántos días son.
- **Se empieza con 0 €.** No se pregunta por ahorros ni descubiertos: alarga el formulario y puede doler.
- **Llegas al día X** es el último día seguido con todo pagado. **Te faltan** es lo que sale menos lo que entra en el mes entero.
- **Bache:** si el mes cuadra pero el dinero no llega a tiempo, se dice así, con el importe del peor momento.
- **Reparto diario:** comida, transporte y "todo lo demás". El resto son recibos con día.
- **Dinero en céntimos enteros**, para no arrastrar errores.

## Situación grave
- Salta si lo que entra no cubre vivienda + luz, gas y agua + comida, pagándolo antes que nada, o si se marca un recibo sin pagar. No salta solo por no llegar a fin de mes: saldría casi siempre.
- Se mira con los números reales, no con las pruebas de "Gana días". Así nadie esconde la ayuda probando.
- La página de ayudas está siempre en el menú.

## Gana días
- Todo empieza en 0 €. Un importe puesto por nosotros parecería una promesa.
- Cambiar la fecha de un recibo puede ganar días, pero no baja lo que falta. Se avisa.

## Plan
- Entran primero las ideas que la persona ha probado y se completa con lo básico hasta tres. Siempre en el orden vivienda, suministros, comida y lo demás.
- "Guardar" descarga una imagen: en el móvil va a la galería.

## Formulario
- **Resend** por su API sencilla. Cambiarlo es tocar una función en `src/servidor/contacto.ts`.
- **Antispam** sin acertijos: campo trampa, tiempo mínimo, límite de enlaces, origen y tamaño, más un límite por conexión opcional. Sin Turnstile: carga código de terceros y aquí no se podía probar.
- **Nunca se finge un envío correcto**, ni ante un posible robot. Si una persona cae por error, tiene que saberlo.
- Lo escrito se guarda en la pestaña hasta que se envía. Las casillas no: siempre salen sin marcar.
- Con la familia de ejemplo sin tocar no se ofrece adjuntar el resultado.

## Técnica
- Cada página es HTML ya hecho. Solo portada, "Tu mes" y "Primera sesión" cargan JavaScript.
- Sin analítica, sin cookies y sin nada de terceros. Letras servidas desde la propia web.
- Los importes redondos van sin decimales (150 €) y el resto como 1.234,56 €.
- Los `[PENDIENTE]` se ven en la web a propósito.
- Los objetos son imágenes WebP ya hechas. El 3D en directo está solo en la portada y solo en ordenadores.
- **3D sin librerías.** Three.js pesa unos 150 KB; el motor propio (`src/componentes/portada3d.ts`), 4 KB. Es posible porque la luz viene pintada desde Blender (`arte/directo.py`) y no se calcula en el navegador.
- El 3D se carga cuando la página ya está lista. Si quien visita ya ha empezado a bajar, no se activa, para no moverle la página.
- Para probarlo en cualquier equipo: `/?3d=si`.
