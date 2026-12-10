# ADR-024: Expedición, construcción de mazo y carrera por rutas

| Campo | Valor |
|---|---|
| **Estado** | **Aceptada** el 2026-12-09 por quien decide, con todas las recomendaciones (sección 9). El código no está autorizado |
| **Fecha** | 2026-12-09 |
| **Decide** | Fernando Hernandez Argueta |
| **Parte de** | La petición del 2026-12-09 de revisar otro juego comercial ya existente, *Summer Camp*, para llevarlo a la plataforma |
| **Depende de** | Contrato del motor (M7, M8, M10, M11), regla 7.2 (ADR-009), ADR-018 (Z1 a Z8), ADR-019 (F9 enmendada, X15, X16), ADR-020 (DO18 a DO21), ADR-022 (CA1, CA19, aviso neutro), ADR-023 (MA1, MA4, MA7, MA10, MA12, MA13 como precedentes), `docs/guia-nuevo-juego.md` |
| **Anexo** | [Catálogo de Expedición](0024-anexo-catalogo-expedicion.md), versión 0.1, propuesta el 2026-12-09: rutas, tramos, hallazgos, sellos, básicos y 20 cartas especiales |
| **Revisado sobre** | `main` en `16ef8b6` (fusión de la PR #35) |

Las decisiones se llaman **EX1 a EX20** (de "Expedición"). Todas quedaron aceptadas el 2026-12-09 (sección 9). Las dudas sobre las reglas, resueltas con el reglamento, están en la **sección 8**.

**Historia de este borrador.** Quien decide preguntó el 2026-12-09 si se podía conservar el tema de campamento con un catálogo propio. Se desaconsejó por la misma razón que en Mareas (ADR-023, MA1): un campamento con insignias al final de tres caminos de actividades, un lago con insignias por hitos y las mismas reglas es el original aunque cada carta sea nueva. Quien decide eligió entonces el tema de **expedición de exploradores en una isla** (EX1).

---

## 0. Qué juego es

*Summer Camp*, de **Phil Walker-Harding**, publicado por **Buffalo Games** (EE. UU.) en 2021. De 2 a 4 jugadores, desde 10 años, entre 30 y 45 minutos.

Es un juego de **construcción de mazo** combinado con una **carrera**: cada jugador lleva una ficha en cada uno de tres caminos, y las cartas que juega hacen avanzar esas fichas. Quien llega antes al final de un camino se lleva la insignia de más valor. Las reseñas lo describen como una introducción familiar a la construcción de mazo.

**Fuentes.** El **reglamento oficial** en PDF (16 páginas escaneadas, leídas como imagen el 2026-12-09 con Poppler, instalado con permiso de quien decide), una guía de cómo se juega y dos reseñas (lista al final). Lo único que no se leía bien, qué insignias del lago se usan con 2 jugadores, lo comprobó quien decide en su ejemplar el 2026-12-09.

La sección 1 describe **el original**, con sus nombres. La sección 4 dice cómo se llama cada cosa en Expedición.

---

## 1. Las reglas del original

Resumen con nuestras palabras. Lo que falta en las fuentes va marcado.

### 1.1 Material

| Pieza | Cantidad |
|---|---|
| Mazos de actividad: aventura, manualidades, cocina, amistad, juegos, aire libre y deportes acuáticos | 7 mazos de 28 cartas: 4 de "avanzar 1" en su camino (se apartan para los mazos iniciales), 7 de "avanzar 2" (coste 5, 1 punto), 5 de "avanzar 3" (coste 8, 2 puntos) y 4 cartas especiales con 3 copias cada una (coste de 2 a 7, de 0 a 2 puntos) |
| Cartas básicas | 64: 28 de "luces fuera" (solo energía), 14 de 2 de energía (coste 2), 14 de cambiar de 1 a 3 cartas de la mano (coste 3) y 8 de avanzar 1 en cualquier camino (coste 4) |
| Insignias de actividad: 6, 8, 10 y 12 puntos en cada actividad | 28 |
| Insignias del lago: participación de 2, 4 y 6 puntos, y estrella de 4, 6 y 8 | 6 |
| Fichas de merienda | 24 |
| Tableros de camino (cuadrícula de 3 × 3), tablero del lago, 12 peones, 4 tableros de jugador, marcador de jugador inicial | 9, 1, 12, 4, 1 |

### 1.2 Preparación

1. Los nueve tableros de camino, en cualquier orden, forman tres caminos de izquierda a derecha; el lago va encima.
2. Se eligen **3 de las 7 actividades**; cada una ocupa un camino, con su mazo a la izquierda y sus insignias al final. Insignias por actividad: con 4 jugadores, 12, 10, 8 y 6 puntos; con 3, 10, 8 y 6; con 2, 10 y 6.
3. **Mercado de 9 cartas:** los tres montones básicos más las 2 cartas de arriba de cada mazo de actividad.
4. Cada jugador pone un peón en cada camino: con 2 jugadores, antes de la primera casilla; con 3, en la primera; con 4, en la tercera.
5. **Mazo inicial de 10 cartas:** 7 de luces fuera y una de "avanzar 1" de cada actividad elegida. Cada jugador empieza con 1 ficha de merienda.
6. **Mano inicial escalonada:** 3, 4, 5 y 6 cartas, en orden de turno. Es la única vez que la mano no es de 5.

### 1.3 Turno

En su turno, el jugador hace en cualquier orden y tantas veces como quiera:

- **Jugar una carta:** usa su efecto o la juega por **1 de energía**. Las de luces fuera solo dan energía.
- **Comprar** una carta del mercado pagando su coste en energía. Cada ficha de merienda vale 1 de energía. La energía que no se gasta se pierde al acabar el turno. Lo comprado va al descarte.

Al acabar: descarta la mano y lo jugado, **roba 5** (si el mazo se acaba, baraja el descarte), repone el mercado de actividad comprado y comprueba insignias. No hay límite de mano; las fichas de merienda tienen un máximo de 6.

### 1.4 Caminos

- Solo se avanza. Varios peones pueden compartir casilla.
- **Casillas de premio:** al pasar o caer en ellas, robas una carta, ganas una ficha de merienda o avanzas 1 en el camino que elijas (puede encadenar premios).
- **Forma de un camino:** tres tableros de 5 casillas, con un **puente** entre uno y otro y un **puente final** al acabar, donde están las insignias. Los dos primeros puentes marcan los hitos del lago. Los tableros se colocan en cualquier orden, así que los premios cambian de una partida a otra.
- Un peón que llega al puente final no avanza más.

### 1.5 Insignias

- **De actividad:** quien llega al final de un camino toma la insignia de más valor que quede.
- **Del lago:** participación, cuando tus tres peones están en el primer puente o más allá; estrella, en el segundo o más allá. Se toma la de más valor que quede. Con 3 o 4 jugadores se usan las tres de cada tipo, así que con 4 alguien se queda sin ella; el reglamento avisa de que es posible. Con 2, la de más valor y la de menos: participación 6 y 2, estrella 8 y 4.
- Hay **tantas insignias por actividad como jugadores**, así que nunca se acaban.
- Se comprueban **al acabar el turno**, tras robar y reponer el mercado.

### 1.6 Cartas

Por categorías, sin copiar ninguna:

- Avanzar 1, 2 o 3 en el camino de su actividad, en cualquier camino, en el peón más atrasado o en el más adelantado.
- Energía (2 a 5), fichas de merienda (2 o 3), robar (1 a 3), robar y descartar, recuperar una carta del descarte y jugarla.
- Llevarse gratis una carta del mercado con un coste máximo, a la mano, al descarte o encima del mazo.
- Interacción: los rivales roban o reciben fichas; los rivales pierden una ficha; dar una carta jugada al descarte del rival que elijas; un premio si caes donde está el peón del jugador de tu derecha. **Solo una carta de las 49 obliga a los rivales a elegir algo:** cada uno elige una carta de su mano y la descarta.
- Cartas que se pueden usar 2 o 3 veces en el turno, y una que hace valer doble cada ficha de merienda.
- **Ninguna carta elimina cartas del juego.**

Cada carta lleva además unos **puntos** (estrellas) que cuentan al final.

### 1.7 Final y puntuación

- Termina cuando un jugador tiene **sus tres peones al final**. Se completa la ronda para que todos jueguen los mismos turnos.
- Puntos: insignias, estrellas de todas las cartas que tienes (mano, mazo y descarte) y, por cada peón que no llegó, de **1 a 5 puntos si está en una de las 5 casillas del último tablero**; en los dos primeros, nada.
- Empate: gana quien tiene más fichas de merienda. El reglamento no dice qué pasa si siguen empatados.

---

## 2. Lo que pone a prueba en la plataforma

| Lo que pide | Cómo lo cubre la plataforma hoy |
|---|---|
| Mano y orden del mazo ocultos, distintos por asiento | `getView` por asiento, como Dominó y Cinco a ciegas. Eventos públicos sin cartas robadas (M8) |
| Barajar mazos, colocar los tramos del camino y elegir 3 rutas | El generador común a partir de la semilla de la plataforma (M7, Z1) |
| Muchas jugadas dentro de un turno y "Terminar turno" | Turnos de varios pasos (X16), como Mareas (MA6) |
| Elecciones dentro de la jugada (qué carta descartar, qué ruta) | Decisión pendiente del mismo asiento, como Mareas (MA7) |
| De 2 a 4 jugadores y abandonos que no terminan la partida | `retireSeat` y asientos retirados (DO18 a DO21), como Mareas (MA13) |

**Conclusión: no hace falta cambiar la plataforma ni el contrato** para una versión 1 en tiempo real. Lo nuevo es del juego: un motor de construcción de mazo, un tablero con tres rutas y un catálogo propio que hay que equilibrar.

Que un rival **decida algo dentro del turno de otro** (por ejemplo, qué carta descarta) tampoco necesita cambios: es una fase simultánea a mitad de turno, como la de fin de ronda de Mareas (MA8). Análisis en EX8.

---

## 3. Resumen de las decisiones

| ID | Asunto | Estado | Decisión o recomendación |
|---|---|---|---|
| **Derechos** | | | |
| EX1 | Tema | **Aceptado** (2026-12-09) | **Expedición de exploradores en una isla**. Las mismas reglas y mecánicas que el original |
| EX2 | Nombre e identificador | **Aceptado** (2026-12-09) | "**Expedición**", `expedition`, versión `1.0.0`, alta inactiva, aviso neutro |
| EX3 | Vocabulario | **Aceptado** (2026-12-09) | Tabla de la sección 4.2 |
| EX4 | Catálogo | **Aceptado** (2026-12-09) | Propio, en un anexo aparte: **5 rutas** con su mazo, cartas básicas y sellos. Equilibrado con simulaciones del motor |
| **El juego** | | | |
| EX5 | Jugadores y preparación | **Aceptado** (2026-12-09) | 2 a 4; **3 de las 5 rutas al azar**; tramos de ruta al azar; salida y mano inicial escalonada como el original |
| EX6 | Forma del turno | **Aceptado** (2026-12-09) | Jugar y comprar en cualquier orden; **"Terminar turno"** explícito |
| EX7 | Decisiones dentro del turno | **Aceptado** (2026-12-09) | Decisión pendiente del mismo asiento (como MA7) |
| EX8 | Interacción con rivales | **Aceptado** (2026-12-09) | **Como el original: el rival elige qué descarta**, en una fase simultánea a mitad de turno. Sin cambios de plataforma |
| EX9 | Información | **Aceptado** (2026-12-09) | Ocultos solo la mano y el orden de los mazos; **visible qué cartas tiene cada uno** |
| EX10 | Sellos | **Aceptado** (2026-12-09) | Se comprueban al acabar el turno, como el original |
| EX11 | Final | **Aceptado** (2026-12-09) | Tres exploradores al final de sus rutas; se completa la ronda |
| EX12 | Controles de tiempo | **Aceptado** (2026-12-09) | **Solo tiempo real**: 10, 15 y 20 minutos. Por turnos, no en la versión 1 |
| EX13 | Retiradas | **Aceptado** (2026-12-09) | Con 2, gana el otro. Con 3 o 4, sus exploradores salen de las rutas, no juega más, pierde y la partida sigue |
| EX14 | Resultado | **Aceptado** (2026-12-09) | Más puntos, `WIN`; desempate por provisiones; empate total, `WIN` compartido; el resto, `LOSS` |
| EX15 | Valores que el original no deja ver | **Aceptado** (2026-12-09) | Nuestros: sección 4.4 |
| EX16 | Acciones, eventos, vista y motivos de rechazo | **Aceptado** (2026-12-09) | Sección 4.6 |
| EX17 | Tablero | **Aceptado** (2026-12-09) | Tres rutas en el centro, mercado arriba, mano abajo; móvil por pestañas |
| EX18 | Pruebas | **Aceptado** (2026-12-09) | Reglas del motor, batería común, simulación de equilibrio y una prueba en navegador con 3 jugadores |
| **Plataforma** | | | |
| EX19 | Cambios de plataforma | **Aceptado** (2026-12-09) | **Ninguno** |
| EX20 | Entrega | **Aceptado** (2026-12-09) | Primero el anexo del catálogo para aprobar; después una pull request con motor, simulación, tablero y alta inactiva |

---

## 4. El juego

### 4.1 Derechos (EX1, EX2)

**Decidido el 2026-12-09 (EX1):** Expedición conserva las reglas y las mecánicas del original y tiene tema, nombres, arte, textos y cartas propios. Encaja en F9 enmendada (ADR-022, CA1).

**Por qué no un campamento.** La idea de un campamento no tiene dueño, pero el original se reconoce por la suma: campamento, insignias al final de caminos de actividades, el lago con insignias por hitos y sus cartas básicas. Con todo eso y las mismas reglas, sería una copia aunque las cartas fueran nuevas. Es el mismo criterio de MA1. Esto **no es asesoría legal**. Antes de abrir la plataforma al público se revisan estos juegos, como dice F9.

**EX2.** "**Expedición**", identificador `expedition`, versión `1.0.0`, alta **inactiva**. En la descripción del catálogo y al pie del tablero, el aviso neutro de siempre: *"Inspirado en un juego de mesa comercial. Si te gusta, apoya a sus autores comprando el original."* La marca, el autor y la editorial, solo en la línea de origen del `README.md` del motor. Otros nombres posibles: "Exploradores" (`explorers`), "Rutas de la isla" (`island-trails`).

### 4.2 Vocabulario (EX3)

Cada jugador dirige un **equipo de exploradores** que recorre una isla por tres rutas. Las cartas son equipo, víveres y compañeros de expedición.

| Original | Expedición | Figura (accesibilidad) |
|---|---|---|
| Actividad (7) | **Ruta** (5): costa, selva, volcán, río y cuevas | Ola, hoja, llama, gota y piedra, además del color |
| Camino | **Ruta**, en tres tramos | — |
| Peón | **Explorador** (uno por ruta), del color del asiento | Figura del asiento |
| Puente (dos por camino) | **Refugio** (dos por ruta) | Tienda |
| Casillas de premio | **Hallazgos**: provisión, carta o paso extra | Mochila, carta, bota |
| Insignia de actividad | **Sello de ruta** | Sello con la figura de la ruta |
| Lago, insignias de participación y de estrella | **Campamento base**, **sello de travesía** (los tres exploradores pasado el primer refugio) y **sello de cumbre** (pasado el segundo) | — |
| Ficha de merienda | **Provisión** | Cantimplora |
| Energía | **Energía** | Rayo |
| Luces fuera | **Descanso** (solo da energía) | — |
| Avanzar 1 de cada actividad | **Paso** de cada ruta | — |
| Estrellas de la carta | **Puntos** de la carta | — |

Los tres montones básicos del mercado tienen nombres y efectos propios en el anexo (EX4).

### 4.3 Catálogo (EX4)

**Propuesta:** propio, en un anexo aparte (`0024-anexo-catalogo-expedicion.md`), con estos criterios:

- **5 rutas** en lugar de 7, cada una con un mazo de unas 20 cartas: menos que el original, que es lo que más trabajo da equilibrar. Cada partida usa 3 al azar, así que hay 10 combinaciones.
- Cada ruta tiene **un estilo**, como en el original (una mueve mucho, otra da energía, otra roba…), pero el reparto de poderes es nuestro y **ninguna carta copia otra del original**.
- Tres montones básicos y la carta de descanso, con nombres propios.
- Puntos de las cartas, costes y valores de los sellos, nuestros (EX15).
- **Equilibrio:** miles de partidas simuladas con jugadores automáticos sencillos (al azar y "voraz"), mirando la tasa de victoria por asiento, los puntos por fuente, la duración en turnos y qué cartas aparecen en las partidas ganadas. Es lo mismo que se hizo con Mareas (MA4).

El anexo se escribe **después** de aceptar las reglas, porque depende de ellas (largo de las rutas, hallazgos, interacción).

### 4.4 Reglas que concreta la versión 1 (EX5 a EX15)

**EX5. Jugadores y preparación.** De 2 a 4. El motor elige al azar 3 de las 5 rutas y el orden de los 9 tramos. La salida, como el original: con 2, antes de la primera casilla; con 3, en la primera; con 4, en la tercera. Mazo inicial de 10 cartas: 7 descansos y un paso de cada ruta en juego. Una provisión para cada uno. Mano inicial escalonada: 3, 4, 5 y 6 cartas por orden de asiento; empieza el asiento 0, que sortea la plataforma.

**EX6. El turno.** El asiento activo envía jugadas separadas: **jugar** una carta (por su efecto o por energía), **gastar** provisiones y **comprar**. Termina con **"Terminar turno"**, que descarta, roba 5, repone el mercado y comprueba sellos. El motor no termina el turno solo, porque casi siempre hay algo posible (jugar un descanso por energía).

**EX7. Decisiones dentro del turno.** Las cartas que piden elegir (qué ruta, qué cartas cambiar, qué carta del mercado) abren una **decisión pendiente** que solo resuelve el mismo asiento, como MA7.

**EX8. Interacción con rivales.** *Revisado el 2026-12-09 a petición de quien decide, que no quiere perder los descartes del original.* Recomiendo **hacerlo como el original: el rival elige qué carta descarta.** En el reglamento es **una sola carta** de las 49 (sección 1.6); el resto de la interacción no pide nada al rival. El mecanismo vale igual para una o para varias cartas de nuestro catálogo.

Cómo funciona: la carta deja una **decisión pendiente de los rivales** en el estado. Mientras dura, `activeSeats` lleva solo a los rivales que tienen que elegir (los que no tienen cartas en la mano no entran); cada uno envía `DISCARD` con su carta y, cuando han respondido todos, el turno vuelve a quien jugó la carta. Corre el reloj de quien está eligiendo, no el de quien jugó.

**Qué cuesta.** Poco, porque todo lo que necesita ya existe:

| Pieza | Qué hace falta | Estado |
|---|---|---|
| Asientos activos a mitad de turno | El motor devuelve en `activeSeats` los rivales que eligen. Es el mismo mecanismo de la fase de fin de ronda de Mareas (`roundChoices` en `tides-v2/actions.ts`) | Existe (M10, T-23) |
| Relojes | La plataforma hace correr el reloj de los asientos activos, sean quienes sean, y acepta la jugada de cada uno sobre su versión (X15, X16) | Existe |
| Tiempo agotado o abandono mientras elige | La plataforma lo retira con `retireSeat`; el motor quita su decisión pendiente y, si era el último, devuelve el turno | Código del motor, como en Mareas |
| Tablero | Un aviso "Elige una carta para descartar" sobre la mano, y en quien jugó, "Esperando a que descarten" | Unas decenas de líneas |
| Pruebas | Con 2, 3 y 4 jugadores, rival sin cartas, retirada mientras elige | Varios casos más |

En total, calculo **medio día o un día** más sobre el motor y el tablero. Sin cambios de plataforma, contrato ni protocolo.

*Alternativas:* que ninguna carta pida decidir a un rival (más sencillo, pero se pierde una interacción del original), o descarte al azar con la semilla (sin espera, pero se siente injusto con una mano de 5).

**EX9. Información.** Como en Mareas (MA10): todo lo que entra en un mazo sale del mercado, que es visible, así que quien apunta lo sabe todo. Recomiendo que la vista muestre a todos **qué cartas tiene cada jugador** (mazo, mano y descarte juntos) y cuántas hay en cada sitio. Quedan **ocultos la mano y el orden** del mazo de cada uno, y el orden de los mazos de ruta.

*Alternativa:* solo los números (cartas en mano, mazo y descarte), como en la mesa. Más fiel, pero premia la memoria.

**EX10. Sellos.** Se comprueban **al acabar el turno**, en este orden: sellos de ruta y después travesía y cumbre. Como los turnos van de uno en uno, no hay empates al llegar. Cada jugador gana como mucho un sello de travesía y uno de cumbre. Hay tantos sellos de ruta como jugadores, así que nunca faltan; si un jugador se retira, su sello queda sin usar.

**EX11. Final.** Cuando, al acabar un turno, algún jugador tiene sus tres exploradores al final, se juega hasta completar la ronda (hasta que le tocaría otra vez al asiento 0) y se cuenta.

**EX12. Controles de tiempo.** Calculo de 15 a 20 turnos por jugador.

- **Tiempo real: 10, 15 y 20 minutos por jugador** (dentro de la regla 7.2).
- **Por turnos: no en la versión 1.** Con un reloj total de 36 horas y unos 18 turnos, quedan unas 2 horas por turno, y una partida de 4 duraría muchos días. Es el mismo problema de MA12. *Añadido el 2026-12-09:* quien decide aceptó dejar así los tiempos y pidió una tarea aparte para analizar los controles de tiempo, por turnos y en tiempo real (backlog, juegos nuevos). *Esto corrige lo que dije el 2026-12-09 en la conversación, que daba los dos controles por buenos.*

**EX13. Retiradas.** Con **2**, gana el otro (regla 7.18). Con **3 o 4**, sus exploradores salen de las rutas, sus cartas salen del juego, no gana más sellos, no juega más turnos y su resultado es `LOSS`. Los sellos que ya ganó no vuelven. Si era su turno, juega el siguiente. Si solo queda uno, gana.

**EX14. Resultado.** `WIN` para quien más puntos tiene; si empatan, para quien tenga más provisiones; si siguen empatados, `WIN` para todos ellos. Los demás, `LOSS`. La vista final muestra el desglose: sellos, puntos de cartas y exploradores que no llegaron.

**EX15. Valores propios** (se ajustan con la simulación):

| Valor | Propuesta |
|---|---|
| Forma de una ruta | Como el original: **3 tramos de 5 casillas**, un refugio entre tramo y tramo y la llegada al final (18 casillas). Los 9 tramos son nuestros, con sus hallazgos, y se reparten al azar |
| Hallazgos | De uno a tres por tramo, repartidos para que cualquier combinación de tramos sea pareja |
| Sellos de ruta | Uno por jugador: con 4, 12, 10, 8 y 6; con 3, 10, 8 y 6; con 2, 10 y 6, como el original. Son reglas de puntuación, no cartas; se ajustan si la simulación lo pide |
| Sellos de travesía y cumbre | Travesía 6, 4 y 2; cumbre 8, 6 y 4. Con 3 o 4 jugadores, los tres; con 2, el de más valor y el de menos (travesía 6 y 2, cumbre 8 y 4), como el original |
| Exploradores que no llegan | De 1 a 5 puntos según la casilla del último tramo; en los dos primeros, nada |
| Provisiones | Máximo 6 |
| Cartas | Las de avanzar 2 y 3 de cada ruta siguen la estructura del original (cantidad, coste y puntos, que son el equilibrio básico del juego). Las especiales, los básicos y sus valores son nuestros (EX4) |

### 4.5 Azar

Las 3 rutas de la partida, el orden de los tramos, el barajado inicial de los mazos de ruta y de cada mazo de jugador, y cada barajado del descarte. Todo con el generador común (`random.ts`) a partir de la semilla de la plataforma (M7, Z1). Los barajados se anuncian como evento público, sin decir el orden.

### 4.6 Acciones, eventos, vista y motivos de rechazo (EX16)

| Acción | Qué lleva |
|---|---|
| `PLAY` | La carta de la mano y si se usa su efecto o se juega por energía. Si el efecto pide elegir algo sin decisión pendiente, sus parámetros |
| `SPEND` | Cuántas provisiones gasta |
| `BUY` | El hueco del mercado |
| `RESOLVE` | La respuesta a la decisión pendiente, o la renuncia si es opcional |
| `DISCARD` | La carta que descarta un rival cuando se lo pide una carta (EX8) |
| `END_TURN` | — |

**Eventos (públicos, M8):** `CARD_PLAYED`, `ENERGY_GAINED`, `PROVISIONS_CHANGED`, `CARD_BOUGHT`, `MARKET_REFILLED`, `EXPLORER_MOVED`, `FIND_TAKEN`, `CARDS_DRAWN` (solo cuántas), `DECK_SHUFFLED`, `DISCARD_REQUESTED`, `CARD_DISCARDED`, `SEAL_EARNED`, `TURN_ENDED`, `SEAT_RETIRED`, `GAME_SCORED`.

**Vista:** las 3 rutas con sus tramos, refugios, hallazgos y exploradores; el mercado y cuántas cartas quedan en cada mazo de ruta y montón básico; los sellos que quedan; por asiento, sus provisiones, sellos, la lista de cartas que tiene (EX9) y cuántas hay en mano, mazo y descarte; para el que mira, su mano, la energía del turno, lo jugado y la decisión pendiente; y el desglose final.

**Motivos de rechazo** (con `INVALID_ACTION`, salvo los de turno): `MALFORMED_ACTION`, `CARD_NOT_IN_HAND`, `CANNOT_AFFORD`, `MARKET_SLOT_EMPTY`, `NOT_ENOUGH_PROVISIONS`, `PENDING_DECISION`, `NO_PENDING_DECISION`, `BAD_CHOICE`, `BAD_TARGET`.

### 4.7 Tablero (EX17)

- **Escritorio:** arriba el mercado (tres montones básicos y dos cartas por ruta); en el centro las tres rutas como senderos por la isla, con los exploradores de todos, los refugios y los hallazgos; abajo la mano, la energía, las provisiones y "Terminar turno"; a un lado un resumen de cada rival.
- **Móvil:** las rutas siempre visibles; mercado y rivales en pestañas; la mano en una franja inferior con desplazamiento lateral.
- **Interacción:** tocar una carta de la mano para jugarla (efecto o energía); tocar una del mercado para comprarla, resaltadas las que puedes pagar. Decide el servidor (K7).
- **Accesibilidad:** figura además de color en rutas, exploradores, hallazgos y sellos.

### 4.8 Pruebas (EX18)

- Reglas del motor: preparación por número de jugadores, descartes del rival (EX8) con 2, 3 y 4 jugadores, rival sin cartas y retirada mientras elige, jugar por efecto y por energía, comprar y reponer, robar y barajar el descarte, cada hallazgo y sus cadenas, cada sello, final con ronda completa, retiradas con 2, 3 y 4, puntuación y desempates.
- Que la vista de un asiento no tenga la mano ni el orden del mazo de otro.
- Batería común con sus datos en `FIXTURES`.
- Simulación de equilibrio (EX4).
- Una prueba en navegador: una partida corta de 3 jugadores en la que cada uno juega, compra y termina turno, y cada uno ve solo su mano.

---

## 5. Plataforma (EX19)

**Ningún cambio de plataforma ni de contrato.** Todo lo que pide el juego ya existe (sección 2). Las dos mejoras opcionales de ADR-023 (incremento por jugada y opciones en el formulario de sala) siguen siendo opcionales: la primera permitiría la modalidad por turnos (EX12) y la segunda, elegir las rutas al crear la sala en lugar de al azar.

## 6. Entrega (EX20)

Dos pasos:

1. **El anexo del catálogo** (`0024-anexo-catalogo-expedicion.md`), para que quien decide lo revise antes de escribir código.
2. **Una pull request** con el motor, su `README.md`, sus pruebas, la simulación de equilibrio, el tablero, sus textos, la prueba en navegador y la migración que lo da de alta **inactivo**. Sin cambios de plataforma. Antes de activar el juego, se enseña el resultado de la simulación y los ajustes que salgan, como versión nueva del anexo.

Acompañarían a la PR: este ADR aceptado, su línea en el índice y la mención en `planning/propuesta-de-juegos.md`.

## 7. Lo que necesito de quien decide

*Cerrado el 2026-12-09* (sección 9). Queda revisar el anexo del catálogo cuando esté escrito (EX20) y, aparte, autorizar la construcción.

---

## 8. Lo que sigue sin estar claro

### 8.1 Valores del original

*Resuelto el 2026-12-09 con el reglamento:* puntos de las insignias, tabla de peones que no llegan, forma de los caminos y cuántas cartas hay de cada tipo (sección 1). Qué insignias del lago se usan con 2 jugadores lo comprobó quien decide en su ejemplar: la de más valor y la de menos de cada tipo.

### 8.2 Reglas que las fuentes no resuelven

Son dudas de mecánica, así que valen para Expedición. *Revisadas el 2026-12-09 con el reglamento:* todas quedan resueltas por él, o no se dan.

| # | Duda | Propuesta |
|---|---|---|
| D1 | Cuando una carta da gratis otra del mercado, **¿se repone el hueco?** | Sí: al acabar el turno se reponen los huecos vacíos junto a los mazos de actividad, sin importar por qué se vaciaron (reglamento, fin de turno) |
| D2 | Si se acaban los sellos de una ruta, **¿el explorador que llega cuenta para el final?** | No se da: hay tantos sellos como jugadores (reglamento, preparación) |
| D3 | **¿Se puede ganar más de un sello de travesía o de cumbre?** | No: se gana al cumplir el hito, una sola vez, y quien llega tarde puede quedarse sin él (reglamento, reglas importantes) |
| D4 | Si se acaba un mazo de ruta o un montón básico, **¿qué pasa con su hueco?** | Queda vacío: hay menos cartas de esa ruta en el mercado, o ese básico ya no se puede comprar (reglamento) |
| D5 | **¿Las provisiones que se ganan con un hallazgo pasan del máximo?** | No: se deja de tomar al llegar a 6 (reglamento) |
| D6 | **¿El marcador de jugador inicial cambia de dueño?** | No: se queda toda la partida (reglamento, preparación); el final se cuenta desde él (EX11) |

---

## 9. Aceptación

El 2026-12-09 quien decide aceptó **todas las recomendaciones** de este ADR: EX1 a EX20 y las dudas D1 a D6 tal como las resuelve el reglamento (sección 8). Antes, ese mismo día, había elegido el tema (EX1), los controles de tiempo y la tarea aparte para revisarlos (EX12), y que el rival elija su descarte como en el original (EX8). También comprobó en su ejemplar qué insignias del lago se usan con 2 jugadores (EX15).

**No queda autorizado el código.** El siguiente paso es el anexo del catálogo (EX20); la pull request necesita una autorización explícita aparte, como pide la regla 10 del proyecto.

*Añadido el 2026-12-09:* quien decide aceptó la versión 0.1 del anexo y autorizó la construcción "tal como se dice en el anexo".

---

## 10. Lo que resultó al construir

Ajustes de detalle hechos al construir, dentro de lo aceptado. Ninguno cambia una regla.

- **Cartas con identificador.** Cada carta lleva un identificador único en la partida, `TIPO#n` (por ejemplo `COAST_2#3`); las jugadas nombran la carta concreta. La vista enseña los tipos de las cartas ajenas (EX9), nunca sus identificadores ni el orden de un mazo.
- **Mercado en nueve huecos.** Los huecos 0 a 5 son de ruta (dos por ruta, en el orden de las rutas) y los 6, 7 y 8, los montones de Cantimplora, Prismáticos y Atajo. Comprar es `BUY` con el número de hueco.
- **Decisiones de una sola opción.** Se resuelven solas: una Bota con un solo explorador que pueda avanzar, un descarte que pide tantas cartas como hay en la mano, un Remanso con una sola carta. Así la persona no tiene que tocar lo que no tiene elección.
- **Crecida (EX8).** Mientras los rivales eligen, ellos son los asientos activos y su única jugada es `DISCARD`; quien jugó la Crecida espera. Un rival sin cartas o retirado no entra, y si se retira mientras elige, deja de esperarse.
- **El jugador automático de la simulación** sigue reglas sencillas en lugar de buscar la mejor jugada: con una búsqueda corta las partidas no terminaban, porque no sabía valorar lo que se gana a varios turnos vista. Los resultados y los ajustes que salieron están en la [sección 8 del anexo](0024-anexo-catalogo-expedicion.md#8-simulación-de-equilibrio-versión-02), como versión 0.2, aceptada por quien decide el mismo día.
- **La comprobación común de los motores** (`conformance.test.ts`) tiene ahora 30 segundos por motor en lugar de 5: una partida de Expedición al azar dura unas 900 jugadas. Para Expedición, mientras quedan cartas en la mano solo se proponen jugarlas, para que las partidas al azar terminen.

---

## Fuentes

- Guía de cómo se juega: [Geeky Hobbies](https://www.geekyhobbies.com/how-to-play-summer-camp-2021-board-game-rules-and-instructions/).
- Reseña: [The Opinionated Gamers (Dale Yu, 2021)](https://opinionatedgamers.com/2021/07/27/dale-yu-review-of-summer-camp/).
- Reglamento oficial en PDF: [copia en Board Game Capital](https://www.boardgamecapital.com/game_rules/summer-camp.pdf), leído como imagen.
- Resumen de reglas: [Board Game Capital](https://www.boardgamecapital.com/summer-camp-rules.htm).
