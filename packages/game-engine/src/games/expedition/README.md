# Expedición (`expedition`, versión `1.0.0`)

Construcción de mazo y carrera por tres rutas, de 2 a 4 jugadores. Las reglas son las de [ADR-024](../../../../../docs/adr/0024-expedicion-construccion-de-mazo-y-carrera.md) (EX1 a EX20) y el material, el del [anexo del catálogo](../../../../../docs/adr/0024-anexo-catalogo-expedicion.md). Entra **inactivo**: se activa desde la administración.

## Origen y nombre

Sus reglas siguen las del juego de mesa Summer Camp, de Phil Walker-Harding (Buffalo Games, 2021), sin ninguna relación con su autor ni con su editorial. El tema, los nombres, las rutas, los tramos, las cartas especiales y básicas y la presentación son propios; no se copia ninguna carta especial del original (ADR-024, EX1 a EX4). No es asesoría legal.

## Piezas

- **Rutas.** Cinco: costa (`COAST`), selva (`JUNGLE`), volcán (`VOLCANO`), río (`RIVER`) y cuevas (`CAVES`). Cada partida usa tres al azar. Una ruta tiene 18 casillas: tres tramos de 5 (casillas 1 a 5, 7 a 11 y 13 a 17), dos refugios (6 y 12) y la llegada (18).
- **Tramos.** Nueve, de la `A` a la `I`, con dos hallazgos cada uno: mochila (`BACKPACK`, una provisión), carta (`CARD`, robar una) y bota (`BOOT`, avanzar 1 un explorador). Se reparten al azar.
- **Sellos.** De ruta, al llegar; de travesía, con los tres exploradores en la casilla 6 o más allá; de cumbre, en la 12 o más allá. Sus valores dependen de los jugadores (`catalog.ts`).
- **Cartas.** Cada carta tiene un tipo (`ExpeditionCardType`) y un identificador único en la partida, `TIPO#n`. Básicas: Descanso (`REST`), Cantimplora (`CANTEEN`), Prismáticos (`BINOCULARS`) y Atajo (`SHORTCUT`). Cada ruta tiene Paso (`<RUTA>_STEP`), avance 2 (`<RUTA>_2`), avance 3 (`<RUTA>_3`) y cuatro especiales con tres copias.

## Reglas

- **Preparación.** Mazo de 10 cartas: 7 Descansos y el Paso de cada ruta en juego. Una provisión. Mano inicial de 3, 4, 5 y 6 cartas por orden de asiento. Los exploradores empiezan en la casilla 0, 1 o 3 según haya 2, 3 o 4 jugadores. Empieza el asiento 0.
- **Turno.** En cualquier orden y tantas veces como quiera: jugar una carta (`PLAY`) por su efecto o por 1 de energía, gastar provisiones por energía (`SPEND`) y comprar (`BUY`) del mercado. Termina con `END_TURN`: descarta la mano y lo jugado, roba 5 (barajando el descarte si hace falta), repone el mercado y comprueba los sellos.
- **Decisiones.** Lo que pide elegir abre una decisión pendiente (`pending`) que se resuelve con `RESOLVE`. Si solo hay una opción, se resuelve sola.
- **Crecida (EX8).** Los rivales con cartas en la mano pasan a ser los asientos activos y cada uno descarta una con `DISCARD`. Cuando han respondido todos, el turno vuelve a quien jugó la carta.
- **Final.** Cuando alguien acaba un turno con sus tres exploradores en la llegada, se juega hasta completar la ronda (hasta que le tocaría otra vez al asiento 0).
- **Puntos.** Sellos, puntos de todas las cartas que se tienen y, por cada explorador en el último tramo, de 1 a 5. Desempate: más provisiones; si sigue, ganan todos los empatados.
- **Retiradas.** Con 2, gana el otro. Con 3 o 4, sus cartas salen del juego, no juega más y pierde.

## Información oculta

La vista de cada asiento lleva su mano (`hand`) y, con Remanso, las cartas que mira (`looking`). De los demás, solo cuántas cartas tienen en la mano y en el mazo, su descarte y qué cartas tienen en total, por tipo (`owned`, EX9). El orden de los mazos no lo ve nadie. Los eventos dicen cuántas cartas se roban, nunca cuáles.

## Motivos de rechazo

`MALFORMED_ACTION`, `CARD_NOT_IN_HAND`, `NO_EFFECT` (un Descanso por su efecto), `CANNOT_AFFORD`, `MARKET_SLOT_EMPTY`, `NOT_ENOUGH_PROVISIONS`, `PENDING_DECISION`, `NO_PENDING_DECISION` y `BAD_CHOICE`, todos con `INVALID_ACTION`.

## Archivos

- `types.ts`: los tipos que ven la plataforma y el frontend (entrada `@gameboard/game-engine/expedition`).
- `catalog.ts`: rutas, tramos, sellos y cartas.
- `rules.ts`: el estado, los efectos de las cartas, las decisiones y el fin del turno y de la partida.
- `engine.ts`: el motor, la restauración del estado y la vista.
- `legal.ts`: las jugadas posibles de un asiento, para las pruebas y la simulación.
- `simulation.ts`: la simulación de equilibrio con jugadores automáticos (anexo, sección 7).
