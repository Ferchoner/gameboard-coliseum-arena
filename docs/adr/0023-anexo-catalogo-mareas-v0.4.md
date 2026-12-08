# Anexo del ADR-023: catálogo de Mareas, versión 0.4

| Campo | Valor |
|---|---|
| **Estado** | **Aceptado, versión 0.4** (2026-12-07). El catálogo editado del 2026-12-07 con las dudas R1 a R16 resueltas, la ortografía corregida y los nombres nuevos de islas, aves y encargos. Construido como Mareas 2.0.0, inactiva hasta activarla desde administración |
| **Fecha** | 2026-12-07 |
| **Sustituye a** | La [versión 0.3](0023-anexo-catalogo-mareas.md), para la 2.0.0 |
| **Parte de** | [ADR-023, Mareas](0023-mareas-colocacion-de-dados-y-control-de-islas.md) |
| **Motor** | Mareas 2.0.0. La 1.0.0 sigue igual para las partidas que ya existen |

## 0. Qué cambia respecto a la 0.3

- Los dados de clima pasan a ser **dados de elemento** (fuego, agua y aire), y el bajío pasa a ser **quemar**.
- En las islas de dos estaciones, **cada casilla tiene su estación**.
- Cambian 7 de las 10 casillas del puerto.
- **36 aves distintas** (antes 12 poderes con 3 copias de cada uno).
- Los encargos tienen **9 usos** (se añaden Quemar y Amarrar elemento) y costes y puntos nuevos.
- Las cofradías cambian. Siguen fuera de esta versión.

## 1. Dados

| Dado | Por jugador | Caras |
|---|---|---|
| Barca, del color del asiento | 4 | 2 red, 2 ancla, 2 vela |
| Elemento | 2 | 2 fuego (rojo), 2 agua (azul), 2 aire (blanco) |

Lo que hace cada elemento en una casilla de isla:

| Elemento | Efecto |
|---|---|
| **Agua** | Al recoger, 2 más del mismo ingrediente (3 en total) |
| **Fuego** | Se pone encima de cualquier dado. La casilla cuenta como libre y el dado de abajo deja de contar |
| **Aire** | Se pone sobre una casilla con una barca **propia**, que vuelve a tu reserva (un turno más), y se recoge con normalidad |

En el puerto, el elemento no tiene estos efectos: solo ocupa la casilla de su cara.

## 2. Ingredientes y reglas generales

| Dato | Valor |
|---|---|
| Perlas al empezar | 1 por jugador |
| Suministro de ingredientes | Sin límite |
| La perla | Vale por cualquier ingrediente al cumplir un encargo. No se puede elegir cuando algo dice "a elegir" |
| Forzar una barca en una casilla de otra figura | Pagas 1 del ingrediente de esa casilla o 1 perla (en casilla de ave, solo perla). Forzar no recoge |
| Sobrantes al final | 1 punto por cada grupo de 3 ingredientes (las perlas cuentan) |
| Desempate | Gana quien tenga más sobrantes |
| Aves a bordo como máximo | 3 |
| Encargos en el mercado | 4 |
| Islas por fila | Jugadores + 1 (3, 4 o 5) |
| Final de la partida | Cuando el mazo de islas no da para otra fila completa (4 rondas) |
| Aves al final | 3 puntos si anida en una isla reclamada de su estación (una por isla); 1 punto si no |

**Definiciones**

- **Quemar.** Bloquea una casilla vacía de una isla hasta el final de la ronda: no se pueden poner dados en ella y no cuenta para nadie en la mayoría.
- **Ave activa.** Un ave a bordo (R2).
- **Estación de una casilla.** En una isla de una estación, todas sus casillas son de esa estación. En una de dos, cada casilla tiene la suya. Al **colocar** cuenta la estación de la casilla; al **reclamar** y al **anidar**, la isla cuenta como de sus dos estaciones (R1).
- **Apalabrar.** Se revela la carta de arriba del mazo y te quedas esa o una del mercado, salvo que el texto diga otra cosa.
- **"Puedes"** significa que es opcional; el resto se aplica siempre (B7).

## 3. Puerto

Pleamar en las rondas impares y bajamar en las pares. Las dos casillas de cualquier dado no se llenan nunca; las de elemento admiten un dado por ronda, de su misma cara.

| Casilla | Pleamar (rondas 1 y 3) | Bajamar (rondas 2 y 4) |
|---|---|---|
| Cualquier dado, 1 | Recoge 1 ingrediente a elegir | Recoge 1 ingrediente a elegir (igual que en pleamar, R11) |
| Cualquier dado, 2 | Sube a bordo 1 ave | Revela la carta de arriba del mazo de encargos y apalábrala, sin elegir (R15) |
| Agua | Recoge 1 pescado, 1 sal y 1 algas | Cambia hasta 3 ingredientes (pescado, sal o algas) por perlas, uno por uno (R16) |
| Fuego | Aparta todos los dados de elemento de todas las islas hasta la ronda siguiente | Quema todas las casillas vacías de una isla a elegir |
| Aire | Recoge 1 perla y apalabra 1 encargo | Recoge 1 perla y sube a bordo 1 ave |

## 4. Islas (20)

"Desde" es desde cuántos jugadores entra la isla: con 2 se usan 12, con 3 se usan 16 y con 4 las 20. En las islas de dos estaciones, la estación de cada casilla va entre paréntesis.

| # | Nombre | Estación | Desde | Casillas (figura → lo que da) | Puntos | Notas |
|---|---|---|---|---|---|---|
| I01 | Roca Gris | Otoño y primavera | 2 | vela → pescado (oto), vela → ave (pri), red → sal (oto) | 3 | |
| I02 | Cala Honda | Invierno y verano | 2 | ancla → sal (inv), red → pescado (ver), ancla → algas (inv) | 3 | |
| I03 | Isla del Faro | Invierno | 2 | vela → ave, ancla → algas, red → sal | 4 | |
| I04 | El Arenal | Verano y primavera | 2 | red → ave (ver), vela → sal (pri), red → algas (pri), vela → sal (ver) | 5 | |
| I05 | Los Cangrejos | Otoño y verano | 2 | ancla → sal (oto), vela → sal (oto), ancla → algas (ver), vela → pescado (oto) | 5 | |
| I06 | Punta Brava | Otoño | 2 | vela → ave, ancla → pescado, red → sal, ancla → algas | 6 | |
| I07 | Bajo de los Peces | Primavera | 2 | red → pescado, vela → ave, red → pescado, ancla → algas | 6 | Antes Las Salinas |
| I08 | Isla Verde | Primavera e invierno | 2 | vela → algas (pri), red → algas (inv), ancla → algas (pri), ancla → sal (inv), ancla → pescado (pri) | 7 | |
| I09 | Bahía Quieta | Otoño e invierno | 2 | red → pescado (inv), vela → pescado (oto), ancla → algas (oto), red → ave (inv), red → sal (oto) | 7 | |
| I10 | Peñón Alto | Invierno y verano | 2 | vela → pescado (ver), vela → pescado (inv), red → algas (inv), ancla → ave (ver), ancla → sal (inv) | 7 | |
| I11 | Dos Vientos | Otoño y primavera | 2 | ancla → algas (pri), red → pescado (oto), red → pescado (pri), vela → sal (oto), ancla → sal (pri) | 7 | |
| I12 | Isla del Sol | Verano | 2 | ancla → ave, vela → sal, red → algas, ancla → algas, vela → pescado | 8 | Antes Las Gemelas |
| I13 | El Islote | Otoño y verano | 3 | red → ave (oto), vela → algas (ver), ancla → pescado (oto) | 3 | Antes Isla Larga |
| I14 | Morro Negro | Primavera e invierno | 3 | ancla → pescado (inv), red → ave (pri), vela → algas (inv), vela → sal (pri) | 5 | |
| I15 | Playa Blanca | Otoño e invierno | 3 | red → pescado (oto), red → sal (inv), ancla → algas (oto), ancla → ave (inv) | 5 | |
| I16 | Arrecife Rojo | Verano y primavera | 3 | vela → algas (ver), red → ave (ver), ancla → sal (pri), red → sal (pri), vela → pescado (ver) | 7 | |
| I17 | Peñasco del Alba | Primavera | 4 | ancla → algas, red → pescado, vela → ave | 4 | Antes Isla Ballena |
| I18 | Cayo del Sur | Verano | 4 | vela → pescado, red → pescado, ancla → ave, ancla → algas | 6 | |
| I19 | La Encrucijada | Invierno | 4 | ancla → ave, red → sal, vela → sal, red → algas | 6 | |
| I20 | Cabo Mayor | Otoño | 4 | red → algas, vela → ave, vela → sal, ancla → pescado, ancla → sal | 8 | |

**Regla de puntos.** Una isla de dos estaciones vale 1 punto menos que una de una estación del mismo tamaño: 3 casillas, 4 o 3 puntos; 4 casillas, 6 o 5; 5 casillas, 8 o 7.

**Totales**

| Jugadores | Islas | Islas por estación (pri, ver, oto, inv) | Casillas por estación (pri, ver, oto, inv) | Casillas de ave | Puntos en juego |
|---|---|---|---|---|---|
| 2 | 12 | 5, 5, 5, 5 | 13, 11, 14, 12 | 8 | 68 |
| 3 | 16 | 7, 7, 7, 7 | 17, 15, 18, 16 | 12 | 88 |
| 4 | 20 | 8, 8, 8, 8 | 20, 19, 23, 20 | 16 | 112 |

5 islas de 3 casillas, 8 de 4 y 7 de 5. 8 islas de una estación (2 por estación) y 12 de dos (cada pareja de estaciones, 2 veces). Casillas: 29 ancla, 27 red y 26 vela; 22 pescado, 22 sal, 22 algas y 16 de ave. Sin casilla de ave: I02, I05, I08 e I11.

## 5. Aves (36)

36 cartas distintas, 9 por estación. El poder vale mientras el ave está a bordo. El tipo dice **cuándo** actúa:

- **Al jugar:** durante tu turno, cuando pasa lo que dice.
- **Fin de ronda:** al final de cada ronda, cuando se reclaman las islas.
- **Casilla propia:** el ave tiene una casilla en la que solo tú puedes poner un dado, del tipo que indica. El dado vuelve al empezar la ronda siguiente.

*Antes había un tipo "Puntos". Lo cambié por "Fin de ronda" o "Al jugar" según cuándo da los puntos, porque el tipo "Puntos" mezclaba aves que actúan en momentos distintos.*

### 5.1 Primavera

| # | Ave | Tipo | Poder |
|---|---|---|---|
| B01 | Charrán 1 | Al jugar | Cuando obtienes uno o más pescados, cambia 1 pescado por 1 perla |
| B02 | Charrán 2 | Fin de ronda | Obtienes 1 perla por cada ave de otoño activa |
| B03 | Gaviota 1 | Al jugar | Cada vez que quemas, obtienes 1 perla, aunque quemes varias casillas a la vez (R4) |
| B04 | Gaviota 2 | Al jugar | Cuando subirías un ave a bordo, en una isla o en el puerto, puedes obtener 1 perla en su lugar (R9) |
| B05 | Pelícano 1 | Al jugar | Cuando obtienes una o más sales, cambia 1 sal por 1 perla |
| B06 | Pelícano 2 | Fin de ronda | Obtienes 1 perla por cada ave de invierno activa |
| B07 | Frailecillo | Casilla propia (elemento) | Obtén 2 perlas |
| B08 | Cormorán 1 | Fin de ronda | Obtienes 1 perla por cada ave de verano activa |
| B09 | Cormorán 2 | Al jugar | Cuando obtienes una o más algas, cambia 1 alga por 1 perla |

B01, B05 y B09 son obligatorias: la perla vale lo mismo que el ingrediente al cumplir un encargo (R10).

### 5.2 Verano

| # | Ave | Tipo | Poder |
|---|---|---|---|
| B10 | Cormorán | Al jugar | Cuando colocas un dado en una casilla de otoño, puedes quemar una casilla vacía de cualquier isla |
| B11 | Pelícano | Al jugar | Cuando colocas un dado en una casilla de invierno, puedes quemar una casilla vacía de cualquier isla |
| B12 | Frailecillo 1 | Al jugar | Cuando colocas un dado en una casilla de primavera, puedes quemar una casilla vacía de cualquier isla |
| B13 | Frailecillo 2 | Al jugar | Una vez por turno, puedes poner uno de tus dados de elemento sin colocar en la cara de aire |
| B14 | Gaviota 1 | Al jugar | Cuando colocas un dado en el puerto, puedes quemar una casilla vacía de cualquier isla |
| B15 | Gaviota 2 | Al jugar | Una vez por turno, puedes poner uno de tus dados de elemento sin colocar en la cara de agua |
| B16 | Charrán | Al jugar | Una vez por turno, puedes poner uno de tus dados de elemento sin colocar en la cara de fuego |
| B17 | Albatros 1 | Casilla propia (elemento) | Mueve una barca colocada, de cualquiera, a una casilla vacía de cualquier isla y de cualquier figura. No recoge (R14) |
| B18 | Albatros 2 | Al jugar | Cuando colocas un dado en una casilla de verano, puedes quemar una casilla vacía de cualquier isla |

Quemar es opcional en todas (R5). Cambiar la cara del elemento es un dado y una vez por turno, en cualquier momento de tu turno (R6).

### 5.3 Otoño

| # | Ave | Tipo | Poder |
|---|---|---|---|
| B19 | Cormorán 1 | Al jugar | Cuando colocas una barca en una casilla de otoño y recoges, obtienes 1 más de ese ingrediente |
| B20 | Cormorán 2 | Casilla propia (barca) | Recoge 3 pescados |
| B21 | Frailecillo | Casilla propia (barca) | Recoge 3 algas |
| B22 | Pelícano | Al jugar | Cuando colocas una barca en una casilla de verano y recoges, obtienes 1 más de ese ingrediente |
| B23 | Gaviota | Al jugar | Cuando colocas una barca en una casilla de invierno y recoges, obtienes 1 más de ese ingrediente |
| B24 | Albatros 1 | Casilla propia (barca) | Recoge 3 sales |
| B25 | Albatros 2 | Al jugar | Cuando colocas una barca en una casilla de primavera y recoges, obtienes 1 más de ese ingrediente |
| B26 | Charrán 1 | Casilla propia (elemento) | Recoge 1 pescado, 1 sal y 1 algas |
| B27 | Charrán 2 | Al jugar | Cuando colocas un dado en el puerto, recoges 1 ingrediente más a elegir |

En B19, B22, B23 y B25, una casilla de ave o una barca forzada no dan nada extra (R7). Las cuatro son solo con barca: un dado de elemento, también el agua, no recibe el extra (R8).

### 5.4 Invierno

| # | Ave | Tipo | Poder |
|---|---|---|---|
| B28 | Charrán | Fin de ronda | Por cada isla de invierno que reclamas, 2 puntos |
| B29 | Albatros 1 | Fin de ronda | Por cada isla de primavera que reclamas, 2 puntos |
| B30 | Albatros 2 | Fin de ronda | Puedes cambiar 1 perla por 2 puntos, o 2 perlas por 4 puntos (como mucho 2 perlas por ronda, R13) |
| B31 | Gaviota 1 | Casilla propia (elemento) | Ganas 2 puntos |
| B32 | Gaviota 2 | Al jugar | Cuando usas un encargo, ganas 1 punto |
| B33 | Pelícano | Al jugar | Cuando subes otra ave a bordo, ganas 1 punto (no cuenta al subirse él, R3) |
| B34 | Frailecillo | Fin de ronda | Por cada isla de verano que reclamas, 2 puntos  |
| B35 | Cormorán 1 | Fin de ronda | Por cada isla de otoño que reclamas, 2 puntos |
| B36 | Cormorán 2 | Fin de ronda | Puedes cambiar 2 ingredientes iguales (pescado, sal o algas) por 2 puntos, o 3 iguales por 4 puntos. Una de las dos opciones por ronda (R12) |

Una isla de dos estaciones cuenta para las dos al reclamarla (R1): por ejemplo, reclamar Isla Verde (primavera e invierno) activa B28 y B29.

### 5.5 Nombres de las aves

Seis aves marinas o costeras, aceptadas el 2026-12-07 (antes Kiwi, Cárabo, Calao bucero y Águila real):

| Ave | Cartas |
|---|---|
| Charrán | 6 |
| Gaviota | 7 |
| Pelícano | 5 |
| Frailecillo | 5 |
| Cormorán | 7 |
| Albatros | 6 |

El nombre es solo eso: ninguna regla usa la especie.

## 6. Encargos (32)

El coste se paga con ingredientes (la perla vale por cualquiera). Puntúan al final, en la mano o usados, y cada uno se usa una vez.

| Uso | Qué hace | Nombre | Antes |
|---|---|---|---|
| Girar | Pon un dado de tu reserva en la cara que quieras | Brújula | |
| Relanzar | Vuelve a tirar los dados que quieras de tu reserva | Canción de faena | |
| Doble jornada | Coloca otro dado de tu reserva este turno | Turno de guardia | |
| Remolcar | Mueve una barca colocada, de cualquiera, a otra casilla vacía de isla. No recoge | Cabo de remolque | |
| Cruzar | Intercambia dos barcas colocadas con la misma cara. No recogen | Trueque de barcas | |
| Amarrar | Aparta un dado colocado cualquiera hasta la ronda siguiente | Amarre firme | Carta de mareas |
| Amarrar elemento | Aparta un dado de elemento colocado hasta la ronda siguiente | Calma chicha | Temporal |
| Volver a puerto | Devuelve a tu reserva una barca tuya colocada (un turno más) | Rumbo a casa | Catalejo |
| Quemar | Quema 1 casilla vacía de una isla | Fogata de playa | Canción de fuego |

| # | Nombre | Pescado | Sal | Algas | Total | Puntos | Uso | Notas |
|---|---|---|---|---|---|---|---|---|
| E01 | Brújula | 2 | 0 | 1 | 3 | 3 | Girar | |
| E02 | Brújula | 0 | 0 | 3 | 3 | 3 | Girar | |
| E03 | Brújula | 0 | 2 | 1 | 3 | 3 | Girar | |
| E04 | Brújula | 0 | 3 | 0 | 3 | 3 | Girar | |
| E05 | Amarre firme | 0 | 7 | 0 | 7 | 5 | Amarrar | |
| E06 | Amarre firme | 4 | 3 | 0 | 7 | 5 | Amarrar | |
| E07 | Rumbo a casa | 0 | 0 | 7 | 7 | 5 | Volver a puerto | |
| E08 | Rumbo a casa | 3 | 0 | 4 | 7 | 5 | Volver a puerto | |
| E09 | Trueque de barcas | 5 | 0 | 0 | 5 | 4 | Cruzar | |
| E10 | Trueque de barcas | 0 | 5 | 0 | 5 | 4 | Cruzar | |
| E11 | Trueque de barcas | 2 | 0 | 3 | 5 | 4 | Cruzar | |
| E12 | Fogata de playa | 3 | 0 | 0 | 3 | 3 | Quemar | |
| E13 | Fogata de playa | 1 | 0 | 2 | 3 | 3 | Quemar | |
| E14 | Fogata de playa | 1 | 2 | 0 | 3 | 3 | Quemar | |
| E15 | Fogata de playa | 0 | 0 | 3 | 3 | 3 | Quemar | |
| E16 | Canción de faena | 0 | 1 | 1 | 2 | 2 | Relanzar | |
| E17 | Canción de faena | 1 | 0 | 1 | 2 | 2 | Relanzar | |
| E18 | Canción de faena | 1 | 0 | 1 | 2 | 2 | Relanzar | Igual que E17 |
| E19 | Canción de faena | 0 | 1 | 1 | 2 | 2 | Relanzar | Igual que E16 |
| E20 | Canción de faena | 1 | 1 | 0 | 2 | 2 | Relanzar | |
| E21 | Cabo de remolque | 0 | 0 | 5 | 5 | 4 | Remolcar | |
| E22 | Cabo de remolque | 5 | 0 | 0 | 5 | 4 | Remolcar | |
| E23 | Cabo de remolque | 2 | 3 | 0 | 5 | 4 | Remolcar | |
| E24 | Cabo de remolque | 0 | 3 | 2 | 5 | 4 | Remolcar | |
| E25 | Calma chicha | 2 | 1 | 0 | 3 | 3 | Amarrar elemento | |
| E26 | Calma chicha | 0 | 3 | 0 | 3 | 3 | Amarrar elemento | |
| E27 | Calma chicha | 0 | 1 | 2 | 3 | 3 | Amarrar elemento | |
| E28 | Calma chicha | 3 | 0 | 0 | 3 | 3 | Amarrar elemento | |
| E29 | Turno de guardia | 0 | 1 | 1 | 2 | 2 | Doble jornada | |
| E30 | Turno de guardia | 1 | 1 | 0 | 2 | 2 | Doble jornada | |
| E31 | Turno de guardia | 1 | 0 | 1 | 2 | 2 | Doble jornada | |
| E32 | Turno de guardia | 1 | 1 | 0 | 2 | 2 | Doble jornada | Igual que E30 |

Hay tres pares de cartas iguales (E16 y E19, E17 y E18, E30 y E32). Es a propósito.

**Totales.** 9 encargos de 2 ingredientes, 12 de 3, 7 de 5 y 4 de 7. Piden 39 pescados, 39 sales y 39 algas (117 en total) y dan 102 puntos (unos 3,2 por carta). Los puntos dependen solo del coste: 2 → 2, 3 → 3, 5 → 4 y 7 → 5.

| Uso | Cartas | Costes | Puntos |
|---|---|---|---|
| Girar | 4 | 3, 3, 3, 3 | 12 |
| Relanzar | 5 | 2, 2, 2, 2, 2 | 10 |
| Doble jornada | 4 | 2, 2, 2, 2 | 8 |
| Remolcar | 4 | 5, 5, 5, 5 | 16 |
| Cruzar | 3 | 5, 5, 5 | 12 |
| Amarrar | 2 | 7, 7 | 10 |
| Amarrar elemento | 4 | 3, 3, 3, 3 | 12 |
| Volver a puerto | 2 | 7, 7 | 10 |
| Quemar | 4 | 3, 3, 3, 3 | 12 |

## 7. Cofradías (fuera de esta versión)

No entran en Mareas 2.0.0: el formulario de sala todavía no envía opciones.

| Cofradía | Patrón | Poder |
|---|---|---|
| La Rosa de los Vientos | Iria, navegante | Una vez por ronda, por 1 perla, puedes reclamar una isla en la que estás empatada por el control |
| Los Hijos de la Red | Bruno, pescador | Cuando colocas una barca en una isla, puedes pagar 1 perla para ponerla encima de cualquier otro dado. No recoge |
| La Lonja Vieja | Celia, comerciante | Cuando colocas un dado en una casilla de ingrediente, puedes pagar 1 perla para tratarla como casilla de ave. Puede tener hasta 4 aves a bordo |
| El Faro del Cabo | Tomás, viejo lobo de mar | Cuando cumples un encargo, la primera perla que pagas cuenta como dos ingredientes cualesquiera |

## 8. Equilibrio

La simulación del motor (30 partidas por número de jugadores, jugadores automáticos voraces de un paso, 2026-12-07):

| Jugadores | Ganador (media, mín. a máx.) | Media de todos | Islas | Encargos | Aves | Fichas | Sobrantes |
|---|---|---|---|---|---|---|---|
| 2 | 50,6 (34 a 66) | 46,0 | 22,1 | 14,1 | 4,5 | 2,4 | 2,9 |
| 3 | 48,4 (37 a 60) | 41,2 | 16,8 | 14,3 | 4,9 | 2,1 | 3,1 |
| 4 | 48,1 (38 a 61) | 38,8 | 14,3 | 13,9 | 4,7 | 2,9 | 3,0 |

Con los mismos automáticos, la 1.0.0 da un ganador de 51, 46 y 47. La escala total se mantiene, pero los puntos se mueven de los encargos (unos 21 en la 1.0.0, unos 14 ahora) a las islas. Una persona juega mejor que esos automáticos, así que el objetivo de un ganador de 60 a 65 se confirma con una partida de prueba antes de activar la versión. Un punto a vigilar: los encargos grandes rinden menos por ingrediente (7 ingredientes, 5 puntos) que los pequeños (2 ingredientes, 2 puntos).
