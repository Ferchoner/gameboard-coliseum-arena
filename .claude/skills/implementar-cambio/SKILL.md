---
name: implementar-cambio
description: Implementa un cambio acotado en Coliseum Arena y verifica sus criterios de aceptación.
disable-model-invocation: true
---

Cambio solicitado: $ARGUMENTS

1. Lee el criterio de aceptación, el diff existente y los documentos pertinentes de `docs/`, `docs/adr/` y `contracts/`. Identifica si el cambio toca frontend (`apps/frontend`), backend (`apps/backend`), contratos compartidos (`packages/contracts`, `contracts/`) o motores (`packages/game-engine`). No cambies una decisión aprobada sin confirmación explícita.
2. Sigue las convenciones de las capas afectadas y las reglas de dependencias de `.dependency-cruiser.cjs`. Conserva el modelo server-authoritative: el frontend no decide si una jugada es válida. Conserva la compatibilidad con las partidas en curso según el contrato.
3. Para un juego nuevo o una versión nueva, sigue `docs/guia-nuevo-juego.md` y su lista de comprobación:
   - Motor en `packages/game-engine/src/games/<gameSlug>/` con `types.ts`, `engine.ts`, pruebas y `README.md`. Si tiene azar, usa la semilla que da la plataforma (`contracts/03-game-engine.md`, M7).
   - Metadatos y controles de tiempo dentro de la regla 7.2; si no, el servidor no arranca.
   - Entrada en `GAME_ENGINES` (`packages/game-engine/src/engines.ts`) y en `FIXTURES` (`packages/game-engine/src/conformance.test.ts`).
   - Migración de alta escrita a mano con el juego y la versión en `INACTIVE` e `is_current` en `false`; `pnpm db:check` sin diferencias. No actives el juego en la migración: se activa desde la administración (`docs/guia-administracion.md`, sección 5).
   - Tablero, textos y entrada en `GAME_UIS` (`apps/frontend/app/games/index.ts`), y una prueba con el juego y su versión en `apps/frontend/app/games/games.test.ts`: es lo único que comprueba que el motor tiene tablero.
   - Si el juego tiene algo que Cuatro en raya no tiene (más de dos asientos, jugadas simultáneas o información oculta), una prueba en navegador en `e2e/tests/` que juegue una partida.
4. Implementa el cambio, actualiza la documentación afectada y añade cobertura dirigida cuando las pruebas actuales no detecten la regresión.
5. Aplica `../verificar-cambio/SKILL.md` desde esta carpeta. Reporta los cambios, las pruebas con su resultado y lo que quede pendiente.
