# Diseño

La web es un juego de mesa familiar que contesta a una pregunta: **¿a qué día llegas?**
Quien entra viene cansado, desde el móvil y a menudo con vergüenza. El diseño tiene que dar alivio, no nota.

## Tres direcciones

### A. El suelo de casa
El mes es un pasillo de 30 **baldosas hidráulicas**, las de los pisos de toda la vida. Cada día cubierto es una baldosa puesta. Donde se acaba el dinero, el suelo queda en cemento, sin poner. Cuando ganas días, **pones baldosas nuevas**.

- Color: albero, almagre, verde botella y añil, los de los suelos hidráulicos, muy subidos.
- Fichas: un monedero de tela que camina, y objetos de casa sobre la baldosa del día en que se pagan.
- A favor: la metáfora explica el dinero sin una sola palabra técnica. Lo que falta no es un fallo tuyo: es suelo por poner.
- En contra: 30 dibujos pueden hacer ruido. Hay que controlar el color.

### B. El portal
Un edificio con 30 ventanas. Cada día cubierto es una ventana encendida. Buzones, telefonillo y llaves.

- Color: noche azul, ventanas amarillas.
- A favor: imagen potente, se entiende de lejos.
- En contra: el dinero se acaba y **se apaga la luz**. Para alguien con un aviso de corte en la mesa, es cruel. Además invita a mirar las ventanas de los vecinos, y aquí no se compara a nadie.

### C. La puerta de la nevera
Un calendario de imanes: recibos pillados, notas a mano, dibujos de los niños.

- Color: blanco nevera, imanes primarios, papel de cuadros.
- A favor: cercanísimo; es donde ya se apuntan estas cosas.
- En contra: es un corcho, no un tablero: nada avanza. Y las notas a mano y los imanes son un recurso muy visto.

## Elegida: A, el suelo de casa

1. **Es la más propia.** Un suelo hidráulico es de aquí, y no recuerda a ningún juego conocido.
2. **El movimiento significa algo.** Poner una baldosa es cubrir un día. El monedero anda y paga.
3. **No castiga.** Sin casillas rojas, sin "pierdes". El cemento es un suelo a medias, y un suelo a medias se termina.
4. **Sirve para todo el recorrido.** Los cinco pasos son cinco baldosas; las medidas ponen baldosas.

## Reglas

**Color con función.** Cada semana del mes tiene un dibujo y un color, para situarse de un vistazo. Los días ganados son siempre rosas. El cemento es siempre "sin cubrir". Nunca se usa solo el color: también cambian el dibujo, el borde y el texto.

| Nombre | Hex | Uso |
|---|---|---|
| Tinta | `#1B1F3B` | Texto y contornos |
| Cal | `#FFFDF7` | Fondo de lectura |
| Albero | `#FFC53A` | Portada, semana 1 |
| Almagre | `#C93218` | Botón principal, semana 2 |
| Verde botella | `#0B6E5B` | Semana 3, "cubierto" |
| Añil | `#2A3D9E` | Semana 4, enlaces |
| Rosa | `#FFB3BE` | Días ganados |
| Cielo | `#CBE8F3` | Semana 5, avisos tranquilos |
| Cemento | `#DDD8CD` | Días sin cubrir |

**Letra.** Sansita para títulos y números de baldosa: tiene aire de rótulo y de envase, sin ser infantil. Asap para leer. Las dos son de Omnibus-Type, con licencia libre, y se sirven desde la propia web. Texto base de 18 px.

**Piezas.** Contorno de tinta y un canto grueso abajo, como una ficha de madera apoyada en la mesa. Sin degradados ni sombras difuminadas.

**Dibujos.** SVG propios: llaves, bombilla, grifo, móvil, tele, nevera, mochila, recibo, zapatilla, cesta, sobre, monedero, teléfono. Nada de huchas, monedas ni caras sonrientes.

**Servicios.** Van en un tique de compra, no en una rejilla de tarjetas: es la forma honrada de enseñar precios.

**Movimiento.** Solo uno, y explica el dinero: el monedero avanza, se para a pagar cada recibo y pone baldosas hasta donde llega. Se puede saltar y repetir. Con `prefers-reduced-motion` aparece directamente el resultado. Sin sonido.
