---
name: verificar-cambio
description: Revisa un diff y ejecuta las comprobaciones pertinentes del repositorio.
disable-model-invocation: true
---

Alcance o criterio de aceptación: $ARGUMENTS

1. Delimita el diff. Para cambios locales, considera índice, árbol de trabajo y archivos nuevos pertinentes. Para un PR, declara la base revisada.
2. Lee las instrucciones del repositorio y el criterio de aceptación. Ejecuta las comprobaciones aplicables de abajo.
3. Solicita al agente `revisor-de-cambios` una revisión independiente. Pásale el diff o los fragmentos relevantes, los archivos nuevos pertinentes, la base, el criterio de aceptación y las referencias. Si el agente no está disponible, realiza la revisión directamente e indícalo.
4. Reporta hallazgos ordenados por impacto con archivo y línea, comandos y resultados observados, y lo que quedó pendiente con su motivo.

## Comprobaciones del repositorio

Son las de `.github/workflows/ci.yml`. Ejecútalas desde la raíz con la versión de Node de `.nvmrc` y pnpm de `packageManager` en `package.json`.

- **Base de datos:** `pnpm db:up` arranca PostgreSQL 18 en Docker, en el puerto 5432, y al crear el volumen crea también `gameboard_test`. Al terminar, `pnpm db:down` la detiene si la arrancaste tú. `POSTGRES_PORT` solo cambia el puerto de Docker: si lo usas, define también `TEST_DATABASE_URL`, `E2E_DATABASE_URL` y `DATABASE_URL` con ese puerto, porque sus valores por defecto llevan el 5432.
- **General:** `pnpm check` hace formato, análisis, compilación, migraciones al día con el esquema (`pnpm db:check`), reglas de dependencias, tipos y pruebas. Las del backend usan `TEST_DATABASE_URL`, que por defecto apunta a `gameboard_test` local.
- **Navegador:** para cambios que crucen navegador, servidor o WebSocket, ejecuta `pnpm build` y después `pnpm test:e2e`. La primera vez instala el navegador con `pnpm --filter @gameboard/e2e exec playwright install chromium`. Las pruebas usan los puertos 3000, 3001 y 3010: `pnpm dev` y `pnpm local` sin `--https` tienen que estar parados. `pnpm dev:https` usa otros puertos, pero recompila `apps/backend/dist` mientras está en marcha; páralo también si cambias el backend. Las pruebas crean de cero su base `gameboard_e2e`. `pnpm test:e2e` usa Chromium; para Firefox y WebKit, que el CI prueba en un trabajo aparte, instala sus navegadores con `pnpm --filter @gameboard/e2e exec playwright install firefox webkit` y ejecuta `pnpm test:e2e:otros`. Para cambios en la sesión, las cookies, CORS o la conexión de tiempo real, ejecuta también `pnpm test:e2e:https`: necesita `pnpm dev:cert`, construir con `NUXT_PUBLIC_API_ORIGIN=https://localhost:3443` y los puertos 3443 y 3444 libres. Después construye de nuevo sin esa variable para volver a `pnpm test:e2e`.
- **Motores o sesiones:** aplica también `../verificar-partida/SKILL.md`, relativo a esta skill.

En Windows, las órdenes `pnpm` funcionan igual en PowerShell. Define las variables con `$env:NOMBRE = 'valor'`, no con la sintaxis de bash.
