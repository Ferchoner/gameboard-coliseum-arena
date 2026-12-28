# ADR-025: Controles de tiempo con incremento por turno, y avisos al colocar la flota en Batalla naval

| Campo | Valor |
|---|---|
| **Estado** | **Aceptada en parte** el 2026-12-28: BN1 aceptada con todas sus recomendaciones; TI1 a TI8, **en pausa** para otro análisis (sección 7) |
| **Fecha** | 2026-12-28 |
| **Decide** | Fernando Hernandez Argueta |
| **Parte de** | La tarea del backlog pedida el 2026-12-09 (analizar los controles de tiempo, ADR-023 MA12 y ADR-024 EX12) y lo que quien decide notó el 2026-12-28 al jugar Batalla naval |
| **Depende de** | Reglas 7.2 a 7.8 (ADR-009), ADR-014 (K7), ADR-016 (N1 a N3), ADR-018 (Z4), ADR-019 (X5, X13, X15, X16), ADR-023 (MA12), ADR-024 (EX12), `docs/guia-nuevo-juego.md` |
| **Cambia** | Las reglas **7.2** y **7.6** (TI3) y, solo para Batalla naval, la decisión **K7** (BN1) |
| **Revisado sobre** | `main` en `756a1e8` (fusión de la PR #37) |

Las decisiones se llaman **TI1 a TI8** (de "tiempo") y **BN1** (de "Batalla naval"). BN1 está aceptada; TI1 a TI8 quedan en pausa (sección 7).

---

## 0. Qué se pide

1. **Controles de tiempo** (2026-12-09): más opciones por turnos, para que los juegos largos como Mareas y Expedición puedan jugarse así, y algo más de flexibilidad en tiempo real.
2. **Batalla naval** (2026-12-28): al colocar la flota, el tablero deja poner los barcos en cualquier sitio, pero al pulsar "Listo" el servidor rechaza la flota si dos barcos se tocan o se superponen, y no queda claro qué está mal. Se pide avisar de cada colocación ilegal en el momento.

---

## 1. Cómo está hoy

**Reglas.** Cada jugador tiene un tiempo total para toda la partida (7.2): hasta 30 minutos en tiempo real, y 12, 24 o 36 horas por turnos. El reloj corre solo para quien puede jugar (7.3). No hay incremento ni pausas (7.6). El control de tiempo es una **política intercambiable** y cada juego declara cuáles admite (7.7). Lo lleva la capa de sesión, no el motor (7.8).

**Lo que declara cada juego:**

| Juego | Tiempo real | Por turnos |
|---|---|---|
| Cuatro en raya | 3, 5 y 10 min | 12, 24 y 36 h |
| Batalla naval, Dominó y Cinco a ciegas | 10, 15 y 20 min | 12, 24 y 36 h |
| Mareas (1.0.0 y 2.0.0) | 15, 20 y 30 min | **Ninguno** (MA12) |
| Expedición | 10, 15 y 20 min | **Ninguno** (EX12) |

**El código ya está preparado para otra política.** `TimeControl` es una unión de un solo tipo, `TOTAL_PER_PLAYER` (`contract.ts`). La sesión calcula el tiempo inicial en una función con un `switch` sobre el tipo (`initialClockMs`). La sala y la partida guardan el control en una columna `jsonb`, sin restricciones en la base de datos. Las cuentas del reloj son funciones puras (`match-clock.ts`), y el vencimiento se calcula con el tiempo que le queda a cada asiento, sin depender del tipo de control.

## 2. El problema

**Por turnos, un reloj total castiga a los juegos largos.** Un reloj total reparte el tiempo entre todos los turnos de la partida. En Mareas (unos 30 turnos por jugador) un reloj de 36 horas da algo más de una hora por turno. En Expedición (unos 18 turnos) da unas 2 horas. Quien contesta una vez al día pierde por tiempo, aunque nunca haga esperar más de un día. Por eso MA12 y EX12 dejaron esos juegos sin modalidad por turnos.

**En tiempo real, el reloj total no premia ir rápido.** Quien gasta mucho tiempo al principio no lo recupera, y en partidas largas el máximo de 30 minutos queda justo: una partida de Mareas a 4 jugadores puede pasar de una hora y media de reloj sumado.

**Las dos cosas se arreglan con lo mismo:** que cada turno devuelva algo de tiempo. Es el **incremento por turno**, el que usa el ajedrez desde hace décadas (reloj Fischer).

---

## 3. Resumen de las decisiones

| ID | Asunto | Estado | Recomendación |
|---|---|---|---|
| TI1 | Nueva política de tiempo | En pausa | **Tiempo inicial más incremento por turno**, sin pasar nunca del tiempo inicial |
| TI2 | Qué es un turno para la plataforma | En pausa | Cuando el asiento que juega **deja de estar activo por su propia jugada** |
| TI3 | Cambio de las reglas 7.2 y 7.6 | En pausa | Tiempo real: total de hasta 30 min, incremento de hasta 30 s. Por turnos: lo de hoy más **"12 h por turno"** y **"24 h por turno"** |
| TI4 | Controles de cada juego | En pausa | Tabla de TI4. Mareas y Expedición pasan a admitir partidas por turnos. Sin versiones nuevas (como N1) |
| TI5 | Cómo se ve | En pausa | "10 min + 5 s" y "24 h por turno" en el formulario, en la sala y en la partida |
| TI6 | Contratos y plataforma | En pausa | Una variante nueva de `TimeControl`. Sin migración: las salas y partidas que ya existen no cambian |
| TI7 | Pruebas | En pausa | Cuentas del reloj, sesión con el tiempo controlado, metadatos, contratos, textos y una prueba en navegador |
| TI8 | Entrega | En pausa | Una pull request |
| BN1 | Avisos al colocar la flota | **Aceptado** (2026-12-28) | **El tablero avisa en el momento** y marca en rojo los barcos que chocan, con la zona prohibida sombreada. Excepción a K7 solo para esta regla |

---

## 4. Controles de tiempo

### TI1. Nueva política de tiempo

| Opción | A favor | En contra |
|---|---|---|
| **Tiempo inicial más incremento por turno, sin pasar del tiempo inicial** | Una sola política sirve para las dos modalidades. Con incremento igual al tiempo inicial, es un **reloj por turno** ("24 h por turno": cada turno vuelve a tener 24 horas) | Hay que explicar el tope |
| Incremento sin tope (Fischer puro) | Es el del ajedrez | Por turnos se puede acumular tiempo de sobra jugando rápido al principio y después hacer esperar días |
| Dos políticas aparte: incremento, y reloj por turno | Cada una es más simple de explicar | Dos políticas que se parecen mucho, con el doble de pruebas |
| Retraso por turno (Bronstein: el reloj no corre los primeros segundos) | No se acumula tiempo nunca | Menos conocido. Por turnos no resuelve nada: lo que hace falta es devolver horas |

**Recomendación:** la primera. Un control nuevo, `INCREMENT_PER_TURN`, con dos números: el tiempo inicial (`totalMs`) y el incremento (`incrementMs`). Al acabar cada turno se suma el incremento, sin pasar nunca del tiempo inicial.

### TI2. Qué es un turno para la plataforma

La plataforma no sabe qué es un turno: el motor solo dice quién puede jugar (7.8). En los juegos de este proyecto un turno puede tener muchas jugadas (Mareas, Expedición) y hay fases en que juegan varios a la vez (la colocación de Batalla naval, la Crecida de Expedición, el final de ronda de Mareas).

| Opción | A favor | En contra |
|---|---|---|
| **Cuando el asiento que juega deja de estar activo por su propia jugada** | Ya lo sabe la sesión (`activeSeats` antes y después de cada jugada). Una jugada que no acaba el turno no da tiempo. Las fases simultáneas funcionan igual: cada uno lo recibe al terminar su parte | Raras veces da tiempo a mitad de un turno: quien juega una Crecida deja de estar activo mientras los rivales descartan, y lo recibe. El tope de TI1 lo limita |
| Por cada jugada | Lo más simple | Se puede ganar tiempo haciendo jugadas pequeñas (en Expedición, jugar cartas de una en una) |
| Que el motor diga cuándo acaba un turno | Exacto en todos los juegos | Cambia el contrato del motor y los siete motores. La regla 7.8 lo deja fuera del motor a propósito |

**Recomendación:** la primera. Una retirada o un vencimiento no dan incremento.

### TI3. Cambio de las reglas 7.2 y 7.6

**7.2, texto propuesto:** "Cada partida tiene un **control de tiempo**, que elige quien crea la sala entre los que el juego admita. Hay dos: un **tiempo total** por jugador para todas sus jugadas, o un **tiempo inicial con incremento por turno**, que no pasa nunca del tiempo inicial. En tiempo real, el tiempo inicial es de hasta 30 minutos y el incremento, de hasta 30 segundos. Por turnos, el tiempo total es de 12, 24 o 36 horas, y con incremento solo se admite el reloj por turno de 12 o 24 horas (incremento igual al tiempo inicial)."

**7.6, texto propuesto:** "Sin pausas. El incremento por turno solo existe en el control que lo lleva (7.2)."

| Asunto | Opción recomendada | Otras opciones |
|---|---|---|
| Máximo en tiempo real | **Se queda en 30 minutos**: la flexibilidad la da el incremento | Subirlo a 45 o 60 minutos. Alarga mucho las partidas largas y alguien puede quedarse una hora esperando a un rival que no juega |
| Incremento en tiempo real | **De 1 a 30 segundos** | Sin límite. Con incrementos grandes, una partida en tiempo real se parece a una por turnos |
| Por turnos | **Se mantienen 12, 24 y 36 h totales y se añaden "12 h por turno" y "24 h por turno"** | Combinaciones libres de total e incremento. Más opciones que nadie necesita, y más difíciles de explicar en el formulario |

**Cuánto puede durar una partida por turnos con reloj por turno.** Es el precio de no perder por tiempo cuando se contesta una vez al día. Con "24 h por turno", si todos apuran siempre el plazo, una partida de Expedición a 4 jugadores (unos 70 turnos en total) duraría más de dos meses. Lo normal es contestar en horas. La portada ya ordena primero las partidas en las que te toca y la hora en que vencen (N3).

### TI4. Controles de cada juego

| Juego | Tiempo real | Por turnos |
|---|---|---|
| Cuatro en raya | 3, 5 y 10 min; **3 min + 2 s** y **5 min + 3 s** | 12, 24 y 36 h; **12 h** y **24 h por turno** |
| Batalla naval, Dominó y Cinco a ciegas | 10, 15 y 20 min; **10 min + 5 s** | 12, 24 y 36 h; **12 h** y **24 h por turno** |
| Mareas (1.0.0 y 2.0.0) | 15, 20 y 30 min; **15 min + 10 s** y **20 min + 10 s** | **12 h** y **24 h por turno** (solo estos: un total no le sirve, MA12) |
| Expedición | 10, 15 y 20 min; **10 min + 10 s** y **15 min + 10 s** | **12 h** y **24 h por turno** (EX12) |

**Sin versiones nuevas de los motores.** Como en N1, cambiar los controles que admite un juego no es una versión nueva: las reglas, el estado y las jugadas no cambian, y el reloj lo lleva la sesión (7.8). Las partidas en curso conservan su control.

**Mareas y Expedición por turnos.** Ya funcionan con varios asientos activos y con turnos de varias jugadas (X15, X16); el aviso de turno (N2) cuenta los asientos activos, así que también sirve. Lo comprueba una prueba de la sesión (TI7).

### TI5. Cómo se ve

- **Formulario de sala:** las opciones se leen "10 minutos", "10 min + 5 s por turno" y "24 h por turno".
- **Sala, partida y listas:** el mismo texto donde hoy aparece el tiempo por jugador.
- **Reloj en la partida:** igual que hoy. Al acabar el turno, el tiempo sube con el incremento al llegar la confirmación del servidor; no se adelanta en el navegador (K20).
- **Por turnos:** la hora límite sigue siendo la del reloj de cada uno (N3).

### TI6. Contratos y plataforma

- **Motor:** `TimeControl` gana la variante `{ type: 'INCREMENT_PER_TURN', totalMs, incrementMs }`. `metadataProblems` comprueba los límites de TI3.
- **Contratos:** el esquema del control de tiempo pasa a ser una unión de las dos formas, y `TIME_CONTROL_TYPES` gana el tipo nuevo.
- **Sesión:** `initialClockMs` admite el tipo nuevo, y al guardar cada jugada se suma el incremento al asiento que deja de estar activo (TI2), con el tope. Es una función pura más en `match-clock.ts`.
- **Salas:** se valida que el control elegido sea uno de los que el juego declara, como hoy.
- **Base de datos:** **sin migración**. La columna es `jsonb` y lo que ya está guardado sigue siendo `TOTAL_PER_PLAYER`.
- **Documentación:** `docs/03-dominio-datos.md`, `docs/04-flujos-y-persistencia.md` y `docs/guia-nuevo-juego.md`.

### TI7. Pruebas

- **Cuentas del reloj:** el incremento al dejar de estar activo, el tope, nada al retirarse o al vencer, y nada mientras sigue activo.
- **Sesión, con el tiempo controlado:** una partida de Expedición por turnos con varias jugadas por turno y una Crecida, y una de Batalla naval con incremento en la colocación simultánea.
- **Metadatos y contratos:** los límites de TI3 y la unión de los dos tipos.
- **Frontend:** los textos de cada control.
- **Navegador:** crear una sala con "10 min + 5 s" y ver que el reloj sube al acabar el turno.

### TI8. Entrega

Una pull request con todo lo de TI1 a TI7. BN1 puede ir en la misma o aparte; recomiendo **aparte y primero**, porque es pequeña y se nota en cuanto se juega.

---

## 5. Batalla naval

### BN1. Avisos al colocar la flota

**Lo que pasa hoy.** El tablero solo comprueba que el barco quepa en la cuadrícula. Si dos barcos se superponen o se tocan (también en diagonal), lo dice el servidor al pulsar "Listo", con un aviso general que no señala qué barcos chocan. Es así a propósito: K7 decidió que **ninguna regla llega duplicada al navegador** y que el servidor es la única autoridad. Pero el botón "Colocar al azar" ya aplica la regla de no tocarse en el navegador (X13).

**Sí se puede avisar en el momento**, aunque para eso el tablero tiene que conocer la regla.

| Opción | A favor | En contra |
|---|---|---|
| **A. El tablero avisa al colocar.** Al poner un barco, si se superpone o toca a otro, los dos se marcan en rojo con un texto que dice cuáles ("El acorazado toca al submarino"), y "Listo" queda desactivado hasta resolverlo. El servidor sigue validando como hoy | Se ve el error en cuanto se comete, en el barco que lo causa | Excepción a K7: la regla de no tocarse queda escrita también en el navegador. Es corta (unas líneas) y ya está para "Colocar al azar" |
| **B. Además, sombrear la zona prohibida.** Las casillas alrededor de cada barco colocado se ven sombreadas, así que la regla se entiende antes de equivocarse | Enseña la regla sin texto | Lo mismo que A |
| C. Avisar, pero sin desactivar "Listo" | El navegador no impide nada | Se puede seguir mandando una flota que el servidor rechazará |
| D. Sin duplicar la regla: el servidor dice qué barcos chocan al rechazar | K7 no cambia | Hay que cambiar el contrato de los rechazos (hoy solo llevan un motivo). El error sigue viéndose al final, no en el momento |
| E. Solo un texto fijo con la regla sobre la cuadrícula | Trivial | No dice qué barco está mal |

**Recomendación: A con B**, más el texto fijo de E ("Los barcos no pueden tocarse, ni en diagonal"). La excepción a K7 queda acotada: **solo la colocación de la flota de Batalla naval**, solo como aviso, y el servidor sigue siendo la autoridad. El cambio es solo del frontend: el motor, los contratos y la versión del juego no cambian. Pruebas: los avisos en las pruebas del frontend y en la prueba en navegador de Batalla naval.

---

## 6. Lo que necesito de quien decide

*Respondido el 2026-12-28* (sección 7). Queda el nuevo análisis de los controles de tiempo.

---

## 7. Aceptación

El 2026-12-28 quien decide:

- **Aceptó BN1 con todas sus recomendaciones**: avisos al colocar, barcos en rojo con el texto de cuáles chocan, "Listo" desactivado mientras choquen, zona prohibida sombreada y el texto fijo con la regla, como excepción a K7 acotada a la colocación de la flota de Batalla naval, en su propia pull request y antes que lo demás (TI8).
- **Puso en pausa TI1 a TI8.** No cree que se deba ganar tiempo por jugar rápido, que es lo que hace el incremento. Antes de aplicar nada se hace otro análisis de los controles de tiempo, que sustituirá a las secciones 1 a 4 de este ADR en lo que cambie. Las reglas 7.2 y 7.6 no cambian por ahora.
