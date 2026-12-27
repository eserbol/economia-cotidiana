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

## Versión actual: cal y azulete

Hubo una segunda versión, verde y con objetos en 3D sueltos. Era correcta, pero podía ser la web de cualquiera. Emilio pidió que no pareciera hecha por una IA. Esta es la tercera.

**La idea.** La web es una casa de aquí: pared encalada, zócalo de azulete, sol de persiana y un suelo hidráulico a medio poner. El titular está escrito en la pared. El pie de página es el zócalo.

**La foto de portada es el juego.** Tiene 30 huecos en zigzag, los mismos que el tablero: 24 baldosas puestas, el monedero en la 24, seis huecos con el mortero peinado y, al lado, las baldosas que faltan por poner.

### Lo que se ha quitado, y por qué
- La fila de tres iconos con tres frases, las tarjetas con sombra y las esquinas redondeadas: son lo que hace todo el mundo.
- Los objetos flotando sin suelo. Ahora hay un lugar, una luz y una escala real.
- Las frases de anuncio («No es que… es que…»). Queda lo que Emilio diría por teléfono.

### Reglas
| Nombre | Hex | Uso |
|---|---|---|
| Tinta | `#17191E` | Texto |
| Azulete | `#1B3F94` | Botones, enlaces, zócalo |
| Yeso | `#F3F2EE` | Fondos de apoyo |
| Almagre | `#A5341C` | Errores |
| Rosa teja | `#F6E3DC` | Avisos de ayuda |

- **El color vive en las baldosas.** Todo lo demás es blanco, tinta y azulete.
- **Estructura con líneas finas**, como un libro de cuentas. Sin sombras ni tarjetas.
- **El número manda.** «24» es lo más grande de la página, porque es la respuesta.
- **Letra.** Archivo, estrecha en los títulos, con aire de rótulo. Literata, solo cuando habla Emilio. Licencia libre y recortadas al español: 64 KB entre las dos.
- **Baldosas.** Cada semana tiene su dibujo. Los días con recibos llevan una baldosa lisa con el objeto. Los días ganados son rosas. Los que faltan son mortero. Nunca se usa solo el color.
- **Movimiento.** Uno: el monedero avanza, paga y coloca baldosas hasta donde llega. Con `prefers-reduced-motion` sale directamente el resultado. Sin sonido.
- **Portada en 3D, solo en ordenadores.** Al bajar, la cámara se acerca y las seis baldosas de la pila se colocan en los huecos. Arranca igual que la foto. En el móvil, con movimiento reducido, con ahorro de datos o si el equipo va lento, se queda la foto.
- **Fotos.** Son renders propios (`arte/habitacion.py`), no fotos reales ni de banco.
