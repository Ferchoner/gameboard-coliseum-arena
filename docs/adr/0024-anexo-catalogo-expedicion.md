# Anexo del ADR-024: catálogo de Expedición

| Campo | Valor |
|---|---|
| **Estado** | La versión 0.1 se aceptó el 2026-12-09, al autorizar la construcción. **Versión 0.2, aceptada** (2026-12-09): cambia el coste de cinco cartas tras la simulación de equilibrio (sección 8) |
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
| **Costa** | Movimiento | **Bajamar** | 5 | 1 | Avanza 1 en la ruta de la costa y 1 en otra ruta, la que elijas |
| | Mano | **Mensaje en una botella** | 3 | 0 | Roba 1 carta. Si después tienes en la mano otra carta de la costa, roba 1 más |
| | Recursos | **Marisqueo** | 3 | 0 | Gana 1 de energía por cada explorador tuyo en la casilla 6 o más allá |
| | Rivales | **Remo compartido** | 2 | 0 | Avanza 2 en la ruta de la costa. Después, el rival que elijas avanza 1 en la ruta de la costa (sin hallazgos) |
| **Selva** | Movimiento | **Liana** | 5 | 1 | Avanza 1 en cualquier ruta. Si caes en un hallazgo, lo recibes dos veces |
| | Mano | **Machete** | 3 | 0 | Roba 2 cartas y después pon 1 carta de tu mano encima de tu mazo |
| | Recursos | **Fruta silvestre** | 3 | 0 | Gana 1 provisión por cada ruta en la que tu explorador va primero o empatado en primero |
| | Mazo | **Senda abierta** | 4 | 0 | Este turno, cada carta que compres cuesta 1 menos (mínimo 1). Varias no se suman |
| **Volcán** | Movimiento | **Ascenso forzado** | 5 | 1 | Avanza 2 en la ruta del volcán. Si así llegas a un refugio o lo pasas, avanza además 1 en cualquier ruta |
| | Mano | **Fumarola** | 4 | 0 | Roba 2 cartas. Después puedes descartar las cartas de tu mano que quieras: ganas 1 de energía por cada una |
| | Recursos | **Géiser** | 3 | 1 | Gana 1 de energía por cada carta que hayas jugado antes este turno, por su efecto o por energía (máximo 4) |
| | Mazo | **Ceniza** | 3 | 0 | Elimina del juego 1 Descanso de tu mano o de tu descarte. Gana 1 de energía |
| **Río** | Movimiento | **Corriente** | 5 | 1 | Avanza 2 tu explorador más atrasado. Si hay empate, eliges cuál |
| | Mano | **Remanso** | 3 | 0 | Mira las 3 cartas de arriba de tu mazo. Pon 1 en tu mano y las otras encima del mazo, en el orden que quieras |
| | Recursos | **Pesca de río** | 3 | 0 | Gana 2 de energía. Si tienes 2 provisiones o menos, gana además 1 provisión |
| | Rivales | **Crecida** | 5 | 1 | Avanza 1 en la ruta del río. Cada rival con cartas en la mano **elige 1 y la descarta** (EX8) |
| **Cuevas** | Movimiento | **Túnel** | 6 | 1 | Lleva uno de tus exploradores que esté antes de la casilla 12 al siguiente refugio de su ruta, sin recibir los hallazgos del camino |
| | Mano | **Antorcha** | 2 | 0 | Roba 1 carta. Si es un Descanso, descártalo y roba otra (solo una vez) |
| | Recursos | **Veta de cristal** | 3 | 2 | Gana 2 de energía |
| | Mazo | **Eco** | 4 | 1 | Repite el efecto de la última carta que jugaste este turno por su efecto. No sirve con otro Eco |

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

## 7. Lo que faltaba para cerrar el catálogo

1. *Hecho el 2026-12-09:* quien decide aceptó la versión 0.1 al autorizar la construcción.
2. *Hecho el 2026-12-09:* la simulación de equilibrio con el motor (sección 8). Lo que preocupaba de antemano quedó así:
   - **Ceniza** no resultó demasiado fuerte: quien la tiene gana más o menos lo de la media.
   - **Túnel** quedó algo por debajo de la media con coste 6; no se encarece.
   - **Eco** y **Veta de cristal** quedaron por debajo de la media; se abaratan en 1.
3. Los ajustes van en esta versión 0.2, que quien decide aceptó el 2026-12-09.

## 8. Simulación de equilibrio (versión 0.2)

`simulation.ts` juega partidas entre jugadores automáticos. El jugador "voraz" sigue reglas sencillas, como una persona que empieza: juega primero lo que roba, después lo que mueve; juega por energía los Descansos y las cartas de rutas ya terminadas; resuelve cada decisión con una regla fija y compra la carta que más vale de las que puede pagar, gastando provisiones si hace falta. Es una aproximación, no un rival fuerte. Los números son de 400 partidas por número de jugadores, con los valores de la versión 0.2:

| Jugadores | Partidas sin terminar | Turnos por jugador | Puntos del ganador (media, mín.–máx.) | Media de todos | Victorias por asiento |
|---|---|---|---|---|---|
| 2 | 0 | 16,8 | 43,1 (34–55) | 36,3 | 232, 169 |
| 3 | 0 | 16,0 | 42,7 (34–52) | 33,9 | 135, 134, 138 |
| 4 | 0 | 14,8 | 45,5 (35–56) | 32,6 | 71, 83, 122, 130 |

(Las victorias suman algo más que las partidas porque cuentan los empates.)

**Puntos por fuente**, por jugador y partida: con 2, sellos 29,5, cartas 4,0 y exploradores sin llegar 2,7; con 3, 26,3, 3,5 y 4,1; con 4, 25,0, 3,0 y 4,6. Los sellos deciden la partida, como en el original.

**Duración:** de 15 a 17 turnos por jugador, dentro de lo que calculaba EX12.

**Cartas.** La tasa de victoria de quien compró cada carta, frente a la media (1/2, 1/3 y 1/4), con la versión 0.1 marcaba cinco cartas fuera de rango:

| Carta | 0.1 | Victorias con 2, 3 y 4 (0.1) | 0.2 | Victorias con 2, 3 y 4 (0.2) |
|---|---|---|---|---|
| Bajamar | coste 4 | 0,72 · 0,49 · 0,47 | coste 5 | 0,65 · 0,48 · 0,43 |
| Corriente | coste 4 | 0,65 · 0,56 · 0,50 | coste 5 | 0,62 · 0,50 · 0,42 |
| Géiser | coste 4 | 0,37 · 0,23 · 0,16 | coste 3 | 0,41 · 0,28 · 0,19 |
| Veta de cristal | coste 4 | 0,44 · 0,27 · 0,13 | coste 3 | 0,51 · 0,29 · 0,18 |
| Eco | coste 5 | 0,44 · 0,31 · 0,17 | coste 4 | 0,47 · 0,25 · 0,15 |

Bajamar y Corriente siguen por encima y Géiser y Eco por debajo, pero más cerca. No se tocan más porque el jugador automático juega peor las cartas que piden pensar (Eco, Géiser) y mejor las que solo mueven; con partidas reales se verá mejor.

**Lo que queda por vigilar:**

- **El orden de los asientos con 4.** El último asiento gana casi el doble que el primero (130 frente a 71). La mano escalonada (3, 4, 5 y 6 cartas) es la del original; con jugadores automáticos parece compensar de más. No se cambia sin datos de partidas reales.
- **Con 2, el primer asiento** gana algo más (58 %).
- Los básicos: el Atajo es la compra más común (lo compran casi todos los jugadores) y no destaca en victorias; la Cantimplora y los Prismáticos casi no se compran.

## 9. Cambios de la versión 0.2

| Carta | 0.1 | 0.2 |
|---|---|---|
| Bajamar | coste 4 | coste 5 |
| Corriente | coste 4 | coste 5 |
| Géiser | coste 4 | coste 3 |
| Veta de cristal | coste 4 | coste 3 |
| Eco | coste 5 | coste 4 |
