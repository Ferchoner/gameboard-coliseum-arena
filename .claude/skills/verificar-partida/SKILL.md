---
name: verificar-partida
description: Comprueba motores, sesiones y comportamiento multijugador en Coliseum Arena.
disable-model-invocation: true
---

Juego, versión o escenario: $ARGUMENTS

1. Consulta `docs/guia-nuevo-juego.md`, `contracts/03-game-engine.md` y el `README.md` del motor en `packages/game-engine/src/games/<gameSlug>/`. Para interfaces, consulta también `contracts/01-rest-api.yaml`, `contracts/02-realtime.md` y `contracts/04-error-catalog.md` según el alcance.
2. Para un motor nuevo o versionado:
   - Comprueba su registro en `packages/game-engine/src/engines.ts` y sus datos en `FIXTURES` de `packages/game-engine/src/conformance.test.ts`. El `gameVersion` del motor tiene que ser el de su migración de alta.
   - Comprueba sus casos propios y la vista que recibe cada asiento: ningún asiento ve información oculta de otro.
   - Si tiene azar, comprueba que es determinista con la misma semilla (M7; ver `packages/game-engine/src/random.ts`).
3. Para sesiones, elige pruebas en `apps/backend/test/` según el cambio, como `recovery.test.ts`, `simultaneous.test.ts`, `out-of-turn.test.ts`, `retired-seats.test.ts` o `match-realtime.test.ts`. Aplica las excepciones de turno solo si el juego las define. Para la reconexión en el navegador, usa `e2e/tests/corte-de-red.spec.ts`; para un juego concreto, su prueba en `e2e/tests/`.
4. Usa `pnpm test` para la suite de los paquetes y `pnpm test:e2e` cuando aplique el flujo de navegador, con los requisitos de `../verificar-cambio/SKILL.md`. Puedes acotar las pruebas con los scripts y las opciones de Vitest o Playwright del workspace.
5. Para probarlo a mano en `pnpm dev`: un juego nuevo entra inactivo y no sale en el catálogo hasta que una cuenta con rol ADMIN (`pnpm admin:role <usuario> ADMIN`) activa la versión, la hace vigente y activa el juego, en ese orden (`docs/guia-administracion.md`, sección 5).
6. Reporta qué versiones, reglas y escenarios se comprobaron.
