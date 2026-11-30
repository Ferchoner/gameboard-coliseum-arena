/**
 * `pnpm test:e2e:https`: las pruebas en navegador en el modo HTTPS
 * (ADR-014, sección 13), con Chromium. Pone `E2E_HTTPS=1` y lanza
 * Playwright con los argumentos que reciba, de la misma forma en Windows
 * que en Linux.
 *
 * Antes hacen falta el certificado (`pnpm dev:cert`) y el frontend
 * construido con el origen de la API del modo HTTPS:
 * `NUXT_PUBLIC_API_ORIGIN=https://localhost:3443 pnpm build`.
 */
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(import.meta.resolve('@playwright/test/cli'));
const args = process.argv.slice(2);
const result = spawnSync(
  process.execPath,
  [cli, 'test', '--project=chromium', '--project=reinicio', ...args],
  { stdio: 'inherit', env: { ...process.env, E2E_HTTPS: '1' } },
);
process.exit(result.status ?? 1);
