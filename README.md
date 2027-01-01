# Fútbol animal

Se juega en https://martamacfly.github.io/zoogoal/

![León contra pingüino](icons/og.png)

Juego de fútbol uno contra uno con animales, visto de lado. Partidos de minuto y medio, contra la máquina o entre dos en el mismo dispositivo. Es una web estática (HTML, CSS y JavaScript, sin dependencias) y una PWA: se instala como app y funciona sin conexión.

- 6 animales con distinta velocidad, salto y patada: león, elefante, rana, conejo, pingüino y zorro
- 8 equipos inventados, cada uno con su camiseta
- Taller de la pelota: tipo, tamaño, rebote, peso y color, también en pleno partido. Con «Pelota loca» cambia sola cada 8 segundos
- 3 niveles de dificultad y gol de oro si hay empate
- Botones táctiles en el móvil, en vertical y en horizontal

## Controles

| | Correr | Saltar | Patear |
|---|---|---|---|
| 1 jugador | A y D, o ← y → | W o ↑ | Espacio o Intro |
| Jugador 1 (de dos) | A y D | W | Espacio |
| Jugador 2 (de dos) | ← y →, o J y L | ↑ o I | Intro o K |

P pausa el partido. Con la pelota detrás, la patada es una chilena.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La página |
| `styles.css` | Los estilos |
| `game.js` | El juego. Arriba están los datos fáciles de cambiar: duración, pelotas, animales y equipos |
| `manifest.webmanifest` | Nombre, colores e iconos de la app instalable |
| `sw.js` | Service worker: guarda el juego para usarlo sin internet |
| `icons/` | Iconos e imagen para compartir el enlace |
| `tools/iconos.html` | Dibuja los iconos con el código del juego |

## Probar en tu ordenador

No hay paso de compilación:

```powershell
python -m http.server 8791
```

Y abre http://localhost:8791

## Licencia

[MIT](LICENSE): puedes usar, modificar y compartir el código si mantienes el aviso de autoría.
