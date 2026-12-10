# Anexo del ADR-024: catálogo de Expedición

| Campo | Valor |
|---|---|
| **Estado** | **Propuesta, versión 0.1** (2026-12-09). Pendiente de revisión de quien decide. Los valores se ajustan con la simulación del motor antes de activar el juego |
| **Fecha** | 2026-12-09 |
| **Parte de** | [ADR-024, Expedición](0024-expedicion-construccion-de-mazo-y-carrera.md), decisiones EX3, EX4, EX15 y EX20 |

Este anexo define todo el material del juego: las rutas y sus tramos, los hallazgos, los sellos, las cartas básicas y los cinco mazos de ruta. **Las cartas especiales y los básicos son diseño propio.** Las reglas son las del original (ADR-024, sección 1), como se decidió el 2026-12-09.

## 0. Criterios

- **Ninguna carta especial copia otra del original.** Los efectos se pensaron de nuevo; algunos tocan las mismas categorías (robar, energía, provisiones), que son las de cualquier juego de construcción de mazo, pero ninguno repite el efecto y el valor de una carta del original. Se comprobó carta por carta contra la referencia del reglamento el 2026-12-09, y se cambiaron cinco que se parecían demasiado.
- **Las rutas no siguen el reparto del original por actividades.** En el original cada actividad tiene un estilo (una roba, otra da energía, otra mueve en cualquier camino…). Aquí **cada ruta tiene una carta especial de cada tipo** (sección 5): movimiento, mano, recursos y mazo o rivales. Así cualquier combinación de 3 rutas trae de todo.
- **Dos ideas nuevas** que el original no tiene: **eliminar cartas** del juego (Ceniza) y **abaratar compras** (Senda abierta). También **Túnel**, que salta al siguiente refugio, y **Eco**, que repite una carta.
- **Lo que se conserva del original** (EX15, aceptado): la forma de las rutas, los valores de los sellos, la tabla de exploradores que no llegan, el máximo de 6 provisiones y la estructura de las cartas de avanzar (cantidad, coste y puntos), que es el equilibrio básico del juego. El básico de avanzar 1 en cualquier ruta (Atajo) también se conserva, porque es la pieza que deja recuperar una ruta atrasada.
- **Valores iniciales.** Se ajustan con la simulación (ADR-024, EX4) y los cambios se enseñan antes de activar el juego.

## 1. Rutas

Cinco rutas; cada partida usa 3 al azar (EX5). Cada una tiene su color y su figura (EX3).

| Ruta | Figura | Color |
|---|---|---|
| **Costa** | Ola | Arena |
| **Selva** | Hoja | Verde |
| **Volcán** | Llama | Rojo |
| **Río** | Gota | Azul |
| **Cuevas** | Piedra | Gris |

**Forma de una ruta** (EX15): 18 casillas.

| Casillas | Qué es |
|---|---|
| 0 | Salida con 2 jugadores, fuera de la ruta |
| 1 a 5 | Primer tramo |
| 6 | **Primer refugio** (hito de travesía) |
| 7 a 11 | Segundo tramo |
| 12 | **Segundo refugio** (hito de cumbre) |
| 13 a 17 | Tercer tramo. Un explorador que acaba aquí puntúa de 1 a 5 (casilla 13, 1 punto; casilla 17, 5) |
| 18 | **Llegada**, con los sellos de la ruta. El explorador ya no se mueve |

Salida: con 2 jugadores, casilla 0; con 3, casilla 1; con 4, casilla 3 (EX5). Los refugios y la llegada no tienen hallazgos.

## 2. Tramos y hallazgos

Nueve tramos de 5 casillas, letras A a I. Al empezar, el motor los reparte al azar en las 9 posiciones (3 rutas × 3 tramos). Al **pasar o caer** en una casilla con hallazgo, se recibe en el acto (EX3); un paso extra puede encadenar otro hallazgo.

| Hallazgo | Figura | Qué da |
|---|---|---|
| **Mochila** | Mochila | 1 provisión (si ya tienes 6, nada) |
| **Carta** | Carta | Roba 1 carta de tu mazo |
| **Bota** | Bota | Avanza 1 uno de tus exploradores, el que elijas |

| Tramo | Casilla 1 | Casilla 2 | Casilla 3 | Casilla 4 | Casilla 5 |
|---|---|---|---|---|---|
| A | | Mochila | | Carta | |
| B | Carta | | | | Bota |
| C | | | Bota | | Mochila |
| D | Mochila | | | Carta | |
| E | | Carta | | | Bota |
| F | | Bota | Mochila | | |
| G | Bota | | | Mochila | |
| H | | | Carta | | Mochila |
| I | | Carta | | Bota | |

Hay 18 hallazgos, 6 de cada tipo, dos por tramo. Cada tramo tiene dos tipos distintos.

## 3. Sellos

| Sello | Cuándo | Valores |
|---|---|---|
| **De ruta** | Al llegar a la casilla 18 de esa ruta | Uno por jugador: con 4, 12, 10, 8 y 6; con 3, 10, 8 y 6; con 2, 10 y 6 |
| **De travesía** | Con tus tres exploradores en la casilla 6 o más allá | Con 3 o 4 jugadores, 6, 4 y 2; con 2, 6 y 2 |
| **De cumbre** | Con tus tres exploradores en la casilla 12 o más allá | Con 3 o 4 jugadores, 8, 6 y 4; con 2, 8 y 4 |

Se comprueban al acabar el turno y se toma el de más valor que quede (EX10).

## 4. Cartas básicas

Cada carta tiene un **coste** en energía y unos **puntos** al final. Cualquier carta se puede jugar por 1 de energía en lugar de por su efecto.

| Carta | Cuántas | Coste | Puntos | Efecto |
|---|---|---|---|---|
| **Descanso** | 28 (7 por jugador; se aparta lo que sobre) | — | 0 | Sin efecto: solo se juega por 1 de energía |
| **Cantimplora** | 14 | 2 | 0 | Gana 1 de energía y 1 provisión |
| **Prismáticos** | 14 | 3 | 0 | Roba 2 cartas y después descarta 2 de tu mano |
| **Atajo** | 8 | 4 | 0 | Avanza 1 en cualquier ruta |

Los tres montones de compra (Cantimplora, Prismáticos y Atajo) están siempre en el mercado; cuando uno se acaba, ya no se puede comprar.

## 5. Mazos de ruta

Cada ruta tiene 28 cartas:

- **4 de Paso** (avanza 1 en su ruta; no se compran: una va al mazo inicial de cada jugador y las que sobran se apartan).
- **7 de avance 2** (avanza 2 en su ruta; coste 5; 1 punto).
- **5 de avance 3** (avanza 3 en su ruta; coste 8; 2 puntos).
- **4 especiales con 3 copias cada una**, una de cada tipo: **movimiento**, **mano**, **recursos** y **mazo o rivales**.

Las 24 que no son de Paso se barajan y forman el mazo de la ruta; sus 2 de arriba van al mercado.

### 5.1 Nombres de las cartas de avanzar

| Ruta | Paso (1) | Avance 2 | Avance 3 |
|---|---|---|---|
| Costa | Arena | Dunas | Acantilado |
| Selva | Hojarasca | Trocha | Espesura |
| Volcán | Grava | Ladera | Cráter |
| Río | Vado | Canoa | Rápidos |
| Cuevas | Grieta | Galería | Sima |

### 5.2 Especiales

| Ruta | Tipo | Carta | Coste | Puntos | Efecto |
|---|---|---|---|---|---|
| **Costa** | Movimiento | **Bajamar** | 4 | 1 | Avanza 1 en la ruta de la costa y 1 en otra ruta, la que elijas |
| | Mano | **Mensaje en una botella** | 3 | 0 | Roba 1 carta. Si después tienes en la mano otra carta de la costa, roba 1 más |
| | Recursos | **Marisqueo** | 3 | 0 | Gana 1 de energía por cada explorador tuyo en la casilla 6 o más allá |
| | Rivales | **Remo compartido** | 2 | 0 | Avanza 2 en la ruta de la costa. Después, el rival que elijas avanza 1 en la ruta de la costa (sin hallazgos) |
| **Selva** | Movimiento | **Liana** | 5 | 1 | Avanza 1 en cualquier ruta. Si caes en un hallazgo, lo recibes dos veces |
| | Mano | **Machete** | 3 | 0 | Roba 2 cartas y después pon 1 carta de tu mano encima de tu mazo |
| | Recursos | **Fruta silvestre** | 3 | 0 | Gana 1 provisión por cada ruta en la que tu explorador va primero o empatado en primero |
| | Mazo | **Senda abierta** | 4 | 0 | Este turno, cada carta que compres cuesta 1 menos (mínimo 1). Varias no se suman |
| **Volcán** | Movimiento | **Ascenso forzado** | 5 | 1 | Avanza 2 en la ruta del volcán. Si así llegas a un refugio o lo pasas, avanza además 1 en cualquier ruta |
| | Mano | **Fumarola** | 4 | 0 | Roba 2 cartas. Después puedes descartar las cartas de tu mano que quieras: ganas 1 de energía por cada una |
| | Recursos | **Géiser** | 4 | 1 | Gana 1 de energía por cada carta que hayas jugado antes este turno, por su efecto o por energía (máximo 4) |
| | Mazo | **Ceniza** | 3 | 0 | Elimina del juego 1 Descanso de tu mano o de tu descarte. Gana 1 de energía |
| **Río** | Movimiento | **Corriente** | 4 | 1 | Avanza 2 tu explorador más atrasado. Si hay empate, eliges cuál |
| | Mano | **Remanso** | 3 | 0 | Mira las 3 cartas de arriba de tu mazo. Pon 1 en tu mano y las otras encima del mazo, en el orden que quieras |
| | Recursos | **Pesca de río** | 3 | 0 | Gana 2 de energía. Si tienes 2 provisiones o menos, gana además 1 provisión |
| | Rivales | **Crecida** | 5 | 1 | Avanza 1 en la ruta del río. Cada rival con cartas en la mano **elige 1 y la descarta** (EX8) |
| **Cuevas** | Movimiento | **Túnel** | 6 | 1 | Lleva uno de tus exploradores que esté antes de la casilla 12 al siguiente refugio de su ruta, sin recibir los hallazgos del camino |
| | Mano | **Antorcha** | 2 | 0 | Roba 1 carta. Si es un Descanso, descártalo y roba otra (solo una vez) |
| | Recursos | **Veta de cristal** | 4 | 2 | Gana 2 de energía |
| | Mazo | **Eco** | 5 | 1 | Repite el efecto de la última carta que jugaste este turno por su efecto. No sirve con otro Eco |

### 5.3 Aclaraciones

- **"Avanza N"** mueve un explorador N casillas; recibe los hallazgos de todas las casillas que pasa y de la que cae. Si llega a la casilla 18, se para allí y sobra el resto.
- **Elegir** (qué ruta, qué carta, qué rival) abre una decisión pendiente del mismo asiento (EX7), salvo en Crecida, donde eligen los rivales (EX8).
- **Robar con el mazo vacío:** se baraja el descarte, como al final del turno. Si tampoco hay descarte, no se roba.
- **Eliminar** (Ceniza) quita la carta de la partida: no cuenta puntos ni vuelve a ningún mazo. Es la única forma de adelgazar el mazo.
- **Remo compartido:** el rival elegido avanza sin hallazgos y sin decidir nada; si ya está en la llegada, no pasa nada.
- **Eco** repite el efecto con nuevas elecciones; si la última carta fue jugada por energía, Eco no tiene efecto.
- **Liana** con Bota: la Bota se recibe dos veces (dos pasos de 1, cada uno con sus propios hallazgos).

## 6. Material por jugador y suministro

| Qué | Cantidad |
|---|---|
| Mazo inicial | 10: 7 Descansos y el Paso de cada una de las 3 rutas de la partida |
| Provisiones al empezar | 1 (máximo 6) |
| Mano inicial | 3, 4, 5 y 6 cartas por orden de asiento; después, 5 |
| Mercado | 9 huecos: 3 montones básicos y 2 cartas de cada mazo de ruta |

## 7. Lo que falta para cerrar el catálogo

1. **Revisión de quien decide:** nombres, efectos y valores. Cambiar lo que no guste antes de escribir el motor.
2. **Simulación de equilibrio** con el motor (ADR-024, EX4): tasa de victoria por asiento, puntos por fuente (sellos, cartas, exploradores sin llegar), turnos por partida y qué cartas aparecen en las partidas ganadas. Lo que preocupa de antemano:
   - **Ceniza**: eliminar Descansos puede ser demasiado fuerte en un juego sin otra forma de adelgazar el mazo.
   - **Túnel**: puede valer hasta 5 casillas por 6 de coste; quizá deba costar 7.
   - **Eco** con una carta de avance 3: avanza 6 por dos cartas; vigilar.
   - **Veta de cristal**: 2 puntos con coste 4 puede convertirla en la compra obvia al final.
3. Los ajustes se publican como una versión nueva de este anexo, como en Mareas.
