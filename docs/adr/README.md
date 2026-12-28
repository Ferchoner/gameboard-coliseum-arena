# Registro de decisiones de arquitectura

Cada archivo de esta carpeta recoge una decisión de arquitectura aceptada, con su contexto, las alternativas consideradas y sus consecuencias.

## Índice

| ADR | Decisión | Estado | Cambios posteriores |
|---|---|---|---|
| [ADR-001](0001-backend-nestjs.md) | Backend sobre NestJS, Node.js y TypeScript | Aceptada | ADR-012 cierra sus puntos aplazados (S3, S4, S6) |
| [ADR-002](0002-orm-drizzle.md) | Drizzle como capa de acceso a datos sobre PostgreSQL | Aceptada | Ninguno |
| [ADR-003](0003-realtime-websocket-nativo.md) | WebSocket nativo con protocolo propio | Aceptada | Ninguno |
| [ADR-004](0004-autenticacion-sesion-cookie.md) | Sesión de servidor con cookie | Aceptada | ADR-012 confirma la propuesta y decide lo aplazado (S12, S13, S15) |
| [ADR-005](0005-organizacion-del-repositorio.md) | Un solo repositorio con espacios de trabajo | Aceptada | ADR-012 confirma los nombres de carpeta (S1) y la forma de compartir tipos (S2) |
| [ADR-006](0006-renderizado-del-frontend.md) | Frontend renderizado en el navegador, con páginas públicas pregeneradas | Aceptada | ADR-012 confirma el alcance de la cookie (S13) |
| [ADR-007](0007-linea-base.md) | Línea base de acuerdos de arquitectura | Aceptada, modificada | ADR-014 precisa B6 (K2) |
| [ADR-008](0008-alcance-del-mvp.md) | Alcance del MVP | Aceptada | El backlog reparte el resto del MVP en los Hitos 4 a 7 (B1); ADR-019 cierra el resto de la sección 4 (F1 y F9) |
| [ADR-009](0009-reglas-de-dominio.md) | Reglas de dominio de salas, partidas y relojes | Aceptada, modificada | ADR-014 sustituye 7.22 (K2); ADR-015 precisa 7.26 (V2) y añade 7.32 (V5); ADR-020 añade 7.33 (DO20) |
| [ADR-010](0010-persistencia-de-partida.md) | Persistencia de partida | Aceptada, modificada | ADR-014 sustituye 8.10 (K2); ADR-018 precisa 8.2 (Z1 y Z2); ADR-019 precisa 8.11 (X15 y X16) |
| [ADR-011](0011-convenciones-y-glosario.md) | Convenciones de nombres, identificadores y glosario | Aceptada | Ninguno |
| [ADR-012](0012-decisiones-de-arranque.md) | Decisiones de arranque del Hito 1 | Aceptada, modificada | ADR-014 precisa la regla de dependencias de S2 y cierra S24 y S25 (K7) |
| [ADR-013](0013-decisiones-del-hito-2.md) | Decisiones del Hito 2, salas y tiempo real | Aceptada, modificada | ADR-014 precisa H1 (K1); ADR-015 cierra H13 (V3) |
| [ADR-014](0014-decisiones-del-hito-3.md) | Decisiones del Hito 3, Cuatro en raya en tiempo real | Aceptada, modificada | ADR-025 hace una excepción a K7 para la colocación de Batalla naval (BN1) |
| [ADR-015](0015-decisiones-del-hito-4.md) | Decisiones del Hito 4, reconexión y recuperación | Aceptada | ADR-019 y ADR-020 cierran W6 (F8, DO20) |
| [ADR-016](0016-decisiones-del-hito-5.md) | Decisiones del Hito 5, modalidad por turnos | Aceptada | Ninguno |
| [ADR-017](0017-decisiones-del-hito-6.md) | Decisiones del Hito 6, cuenta, estadísticas y administración | Aceptada | Ninguno |
| [ADR-018](0018-preparacion-del-segundo-juego.md) | Preparación del segundo juego | Aceptada | Ninguno |
| [ADR-019](0019-batalla-naval-y-jugadas-simultaneas.md) | Los próximos juegos, Batalla naval y jugadas simultáneas | Aceptada, modificada | ADR-022 enmienda F9 (CA1) |
| [ADR-020](0020-domino-y-asientos-retirados.md) | Dominó y asientos retirados con más de dos jugadores | Aceptada | Ninguno |
| [ADR-021](0021-despliegue-local-con-dominio.md) | Despliegue local con dominio y acceso desde otras redes | Aceptada | Ninguno |
| [ADR-022](0022-cinco-a-ciegas-y-jugadas-fuera-de-turno.md) | Cinco a ciegas y jugadas fuera de turno | Aceptada | Ninguno |
| [ADR-023](0023-mareas-colocacion-de-dados-y-control-de-islas.md) | Mareas, colocación de dados y control de islas, con su [anexo de catálogo](0023-anexo-catalogo-mareas.md) (versión 1.0.0) y el [anexo 0.4](0023-anexo-catalogo-mareas-v0.4.md) (versión 2.0.0) | Aceptada | Ninguno |
| [ADR-024](0024-expedicion-construccion-de-mazo-y-carrera.md) | Expedición, construcción de mazo y carrera por rutas, con su [anexo de catálogo](0024-anexo-catalogo-expedicion.md) (versión 0.2, con los ajustes de la simulación) | Aceptada | Ninguno |
| [ADR-025](0025-controles-de-tiempo-con-incremento-y-avisos-al-colocar.md) | Controles de tiempo con incremento por turno, y avisos al colocar la flota en Batalla naval | Aceptada en parte: BN1 aceptada; TI1 a TI8, en pausa | Hace una excepción a K7 para la colocación de Batalla naval (BN1) |

## Decisiones aplazadas

El alojamiento del backend, el de PostgreSQL, las copias de seguridad, la supervisión y los objetivos de disponibilidad están **aplazados** hasta que haya algo construido que revisar. Mientras tanto se trabaja en local. El análisis previo está en [`docs/auditoria/despliegue-y-requisitos.md`](../auditoria/despliegue-y-requisitos.md). Tendrán su propio ADR cuando se retomen.

## Propuestas pendientes de confirmación

Las decisiones TI1 a TI8 de [ADR-025](0025-controles-de-tiempo-con-incremento-y-avisos-al-colocar.md), en pausa el 2026-12-28 hasta otro análisis de los controles de tiempo.

Ya aceptadas: la versión 0.2 del [anexo del catálogo de Expedición](0024-anexo-catalogo-expedicion.md) se aceptó el 2026-12-09. Las decisiones EX1 a EX20 de [ADR-024](0024-expedicion-construccion-de-mazo-y-carrera.md), con sus dudas D1 a D6, se aceptaron el 2026-12-09. Las decisiones MA1 a MA20 de [ADR-023](0023-mareas-colocacion-de-dados-y-control-de-islas.md), con sus dudas D1 a D10 y su anexo, se aceptaron el 2026-11-21. Las decisiones CA1 a CA21 de [ADR-022](0022-cinco-a-ciegas-y-jugadas-fuera-de-turno.md) se aceptaron el 2026-11-20. Las decisiones DL1 a DL7 de [ADR-021](0021-despliegue-local-con-dominio.md) se aceptaron el 2026-11-19. Las decisiones DO1 a DO22 de [ADR-020](0020-domino-y-asientos-retirados.md) se aceptaron el 2026-11-19. Las decisiones Z1 a Z8 de [ADR-018](0018-preparacion-del-segundo-juego.md) se aceptaron el 2026-11-19, al autorizar la cuarta tanda del análisis. Las decisiones U1 a U18 de [ADR-017](0017-decisiones-del-hito-6.md) y sus elecciones Y1 a Y8 ([sección 15](0017-decisiones-del-hito-6.md#15-lo-que-resultó-al-construir)) se aceptaron el 2026-11-19. Las decisiones N1 a N12 de [ADR-016](0016-decisiones-del-hito-5.md) con sus elecciones Q1 a Q6 se aceptaron el 2026-11-18. Las decisiones V1 a V12 de ADR-015 con sus elecciones W1 a W9, K1 a K22 de ADR-014 con sus elecciones L1 a L7, y las elecciones C1 a C5 de ADR-013 se aceptaron el 2026-11-16.

## Convenciones

- Un archivo por decisión, con el nombre `NNNN-titulo-corto.md` y numeración correlativa.
- Estados posibles: **Propuesta**, **Aceptada**, **Aceptada, modificada por ADR-NNN (decisiones)**, **Sustituida por ADR-NNN** y **Obsoleta**. Si un ADR se aceptó con algún cambio respecto a su recomendación, el estado lo dice: "Aceptada, con un cambio en S14".
- Una decisión aceptada no se reescribe. Cuando un ADR posterior la cambia, la precisa o cierra algo que dejaba aplazado, se hacen tres cosas, sin borrar el texto original:
  1. En la decisión afectada se añade, en cursiva, una línea con la fecha y el origen: *Precisada*, *Sustituida*, *Añadida*, *Cerrado* o *Confirmada el AAAA-MM-DD (ADR-NNN, decisión): resumen del cambio*.
  2. Si la cambia o la sustituye, el estado del ADR anterior pasa a "Aceptada, modificada por ADR-NNN (decisiones)". Cerrar un punto aplazado no cambia el estado.
  3. Se anota en la columna "Cambios posteriores" de este índice.
- Si cambia un ADR entero, se añade uno nuevo que lo sustituye y el anterior pasa a "Sustituida por ADR-NNN".
- Convención fijada el 2026-11-19 a partir de lo que ya se hacía (tarea T-28 del [análisis de la aplicación](../../planning/analisis/informe-de-analisis-y-tareas.md)).
- Solo se marca como aceptada una decisión con confirmación explícita de quien decide.
- Los códigos como C-05, G-03, P4 o R-2 remiten a los hallazgos de la auditoría inicial, en [`docs/auditoria/`](../auditoria/).
