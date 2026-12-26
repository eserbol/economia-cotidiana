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

## Segunda versión: más profesional y en 3D

Emilio pidió un aspecto más profesional e imágenes en 3D. La idea del suelo sigue igual; cambia cómo se ve.

- **Fuera** los contornos gruesos, los cantos de ficha y las franjas de muchos colores.
- **Un color manda:** verde botella. El albero queda para el botón de la portada. Los demás colores solo viven en las baldosas y en los objetos.
- **Objetos en 3D propios**, modelados y renderizados con Blender en `arte/objetos.py`. Sustituyen a los dibujos SVG. Siguen sin salir huchas ni monedas.
- **Letra:** Red Hat Display para títulos y Red Hat Text para leer. Licencia libre, servidas desde la propia web.

## Reglas

**Color con función.** Cada semana tiene un dibujo y un color. Los días ganados son siempre rosas y con ondas. Los días sin cubrir son huecos grises. Nunca se usa solo el color.

| Nombre | Hex | Uso |
|---|---|---|
| Tinta | `#14332C` | Texto y pie |
| Verde botella | `#0B5A4B` | Portada, botones, enlaces |
| Albero | `#F3B73A` | Botón sobre verde |
| Suave | `#EEF5F1` | Fondos de apoyo |
| Rosa pálido | `#FBE9E4` | Avisos de ayuda |
| Almagre | `#A93820` | Errores |

**Piezas.** Blanco, borde fino y sombra suave. Las baldosas tienen brillo de cerámica.

**Objetos.** Luz cálida desde la izquierda, materiales mates, latón y acero. Todos con la misma cámara. Los pequeños pesan unos 4 KB cada uno.

**Movimiento.** Solo uno, y explica el dinero: el monedero avanza, paga cada recibo y pone baldosas hasta donde llega. Se puede saltar y repetir. Con `prefers-reduced-motion` aparece directamente el resultado. Sin sonido.
