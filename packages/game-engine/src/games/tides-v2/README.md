# Mareas (`tides`, versión `2.0.0`)

Es la segunda versión de Mareas: colocación de dados y control de islas, de 2 a 4 jugadores. Las reglas de base son las de [ADR-023](../../../../../docs/adr/0023-mareas-colocacion-de-dados-y-control-de-islas.md) (MA1 a MA20); el material y lo que cambia, el [anexo 0.4](../../../../../docs/adr/0023-anexo-catalogo-mareas-v0.4.md), con las dudas R1 a R16 resueltas. La versión `1.0.0` sigue en `../tides/`, sin cambios, para las partidas que ya existen; las dos conviven en el registro de motores con el mismo `slug`. La `2.0.0` entra **inactiva**: se activa y se marca vigente desde administración.

## Origen y nombre

Sus reglas siguen las del juego de mesa Brew, de Stevo Torres (Pandasaurus Games, 2021), sin ninguna relación con su autor ni con su editorial. El tema, los nombres, las islas, las aves, los encargos, el puerto y la presentación son propios; no se copia ninguna carta del original (ADR-023, MA1 a MA4). No es asesoría legal.

## Qué cambia respecto a la 1.0.0

- Los dados de clima pasan a ser **dados de elemento**: **agua** (`WATER`), **fuego** (`FIRE`) y **aire** (`AIR`), con ids `0E0` y `0E1` para el asiento 0.
- El bajío pasa a ser **quemar**: una casilla vacía quemada no admite dados hasta el final de la ronda (`burned` en cada isla de la fila, evento `SPACE_BURNED`).
- En las islas de dos estaciones, **cada casilla tiene su estación**. Al colocar cuenta la de la casilla; al reclamar y al anidar, las dos de la isla (R1).
- El puerto tiene las casillas `ANY_1`, `ANY_2`, `WATER`, `FIRE` y `AIR`, con efectos nuevos en pleamar y bajamar.
- **36 aves distintas.** Su poder es un dato (`TidesBirdPower`, unas 14 familias), así que un ajuste de cartas es un cambio de catálogo.
- Los encargos tienen **9 usos**: se añaden **Quemar** (`BURN`) y **Amarrar elemento** (`MOOR_ELEMENT`).

## Piezas

- **Dados.** Cada jugador tiene 4 **barcas** (`0B0` a `0B3`), con dos caras de cada figura: red (`NET`), ancla (`ANCHOR`) y vela (`SAIL`). Y 2 dados de **elemento** (`0E0`, `0E1`), con dos caras de cada elemento.
- **Ingredientes.** Pescado (`FISH`), sal (`SALT`) y algas (`ALGAE`), más la **perla** (`PEARL`), que vale por cualquiera al pagar un encargo. Cada jugador empieza con una perla.
- **Islas.** 20; con 2 jugadores entran 12, con 3 también 4 más y con 4, las 20. Cada casilla pide una figura, da un ingrediente o un ave y tiene una estación. Valen de 3 a 8 puntos (una de dos estaciones, uno menos que una de una del mismo tamaño).
- **Aves.** 36, nueve por estación, en cuatro montones. Por su momento son **al jugar**, **de fin de ronda** o **de casilla propia**.
- **Encargos.** 32, de 2, 3, 5 o 7 ingredientes, que valen 2, 3, 4 o 5 puntos, con un uso de una vez.

El catálogo entero está en `catalog.ts` y en el anexo.

## Reglas

Lo que no se menciona aquí sigue como en la 1.0.0 (ver `../tides/README.md`): preparación, rondas, turno, forzar, dominar una isla, encargos, apalabrar, fin de ronda, final y puntuación.

- **Elementos en las islas.** El **agua** va en una casilla vacía y recoge dos más. El **fuego** puede ir encima de cualquier dado. El **aire** va encima de una barca propia, que vuelve a la reserva, y recoge. Un dado de elemento arriba cuenta en contra de quien domina.
- **El puerto.** Pleamar en las rondas impares y bajamar en las pares. `ANY_1` y `ANY_2` no se llenan nunca; las de elemento admiten un dado por ronda, de su cara.

  | Casilla | Pleamar | Bajamar |
  |---|---|---|
  | `ANY_1` | 1 ingrediente a elegir | 1 ingrediente a elegir (R11) |
  | `ANY_2` | Sube a bordo un ave | Apalabra la carta de arriba del mazo, sin elegir (R15) |
  | `WATER` | 1 pescado, 1 sal y 1 algas | Cambia hasta 3 ingredientes por perlas (R16) |
  | `FIRE` | Aparta todos los dados de elemento de las islas | Quema todas las casillas vacías de una isla |
  | `AIR` | 1 perla y apalabra | 1 perla y sube a bordo un ave |

- **Aves.** Se llevan 3 a bordo como mucho; con la cuarta se suelta una. Un ave activa es un ave a bordo (R2). Las sueltas anidan como en la 1.0.0.
- **Poderes al jugar.** Cambiar un ingrediente obtenido por perla, siempre (R10). Quemar una casilla al colocar en una estación o en el puerto, si se quiere (R5); quemar da 1 perla por acción con el ave que lo dice (R4). Tomar una perla en lugar de un ave (R9). Una vez por turno, poner un dado de elemento de la reserva en la cara del ave (R6, acción `SET_FACE`). Un ingrediente más al colocar una barca que recoge en una estación (R7, R8) o al colocar en el puerto. Un punto al usar un encargo o al subir otra ave (R3).
- **Casillas propias.** Un ave de casilla propia tiene una casilla para un dado concreto: da un ingrediente, perlas, puntos o mover una barca a otra casilla vacía, sin recoger (R14).
- **Fin de ronda.** Tras reclamar: 2 puntos por isla reclamada de la estación del ave, perlas por aves activas de una estación, y las elecciones de quien lleva aves de **perlas por puntos** (hasta 2 perlas por ronda, R13) o de **grupos por puntos** (2 o 3 ingredientes básicos iguales, una opción por ronda, R12). Esa fase es simultánea.

## Retiradas

- **Con 2:** pierde quien se retira y gana el otro.
- **Con 3 o 4:** sus barcas salen de las islas y la partida sigue sin su asiento; los dados de elemento que puso se quedan. Si queda uno solo, gana (MA13).

## Azar, opciones y tiempo

Como en la 1.0.0: generador con la semilla de la plataforma dentro del estado; ninguna opción (`parseSettings` solo acepta `{}`, las cofradías quedan fuera); solo tiempo real, con 15, 20 o 30 minutos por jugador.

## Acciones

```json
{ "type": "PLACE", "die": "0B2", "target": { "kind": "ISLAND", "island": 1, "space": 0 } }
{ "type": "PLACE", "die": "0B2", "target": { "kind": "ISLAND", "island": 1, "space": 2 }, "force": "PEARL" }
{ "type": "PLACE", "die": "0E0", "target": { "kind": "PORT", "space": "WATER" } }
{ "type": "PLACE", "die": "0B1", "target": { "kind": "BIRD", "bird": "B20" } }
{ "type": "FULFIL", "order": "E20", "payment": { "FISH": 1, "PEARL": 1 } }
{ "type": "USE", "order": "E12", "to": { "island": 0, "space": 1 } }
{ "type": "SET_FACE", "bird": "B16", "die": "0E0" }
{ "type": "NEST", "bird": "B28", "island": "I08" }
{ "type": "RESOLVE", "season": "WINTER" }
{ "type": "RESOLVE", "pearl": true }
{ "type": "RESOLVE", "give": ["FISH", "SALT"] }
{ "type": "RESOLVE", "island": 2, "space": 0 }
{ "type": "RESOLVE", "skip": true }
{ "type": "END_TURN" }
{ "type": "ROUND_CHOICES", "pearls": 2, "set": { "ingredient": "FISH", "count": 3 } }
```

`island` es la posición de la isla en la fila. Lo que lleva `USE` según el uso del encargo, y `RESOLVE` según la decisión pendiente, está en `types.ts`. Las decisiones pendientes son `BOARD_BIRD`, `RELEASE_BIRD`, `CHOOSE_INGREDIENTS`, `TO_PEARLS`, `BURN` (opcional), `BURN_ISLAND`, `MOVE_BOAT` y `PROMISE`. Mientras hay una, solo vale `RESOLVE`.

## Eventos de juego

Son públicos (contrato, M8): los de la 1.0.0, con `SPACE_BURNED` en lugar de `SHOAL_PLACED` y `FACE_SET` al fijar la cara de un dado con un ave. Su contenido está en `types.ts`.

## Vista

`TidesView`, en `types.ts`. Como en la 1.0.0, con `burned` en cada isla, la estación de cada casilla, las aves con su poder y su momento, y `facesSet` en el turno.

## Motivos de rechazo

Los de la 1.0.0, con `SPACE_BURNED` (la casilla está quemada) en lugar de `SPACE_SHOALED`. `SET_FACE` se rechaza con `NOT_YOUR_BIRD` si el ave no está a bordo, con `BAD_CHOICE` si el ave no tiene ese poder, con `DIE_NOT_IN_POOL` si el dado no está en la reserva propia, con `BAD_TARGET` si no es de elemento y con `ALREADY_USED` si esa ave ya lo hizo en el turno.

## Equilibrio

`simulation.ts` juega partidas enteras con jugadores automáticos voraces de un paso (MA4 y MA18). Con 30 partidas por número de jugadores, el ganador hace de media 51, 48 y 48 puntos con 2, 3 y 4 jugadores (la 1.0.0, 51, 46 y 47). Los puntos pasan de los encargos (unos 14) a las islas (de 14 a 22). Una persona juega mejor que esos automáticos; el objetivo de un ganador de 60 a 65 se confirma con una partida de prueba antes de activar la versión. `legal.ts` da las jugadas posibles de un asiento; lo usan las pruebas, la comprobación común y la simulación.
