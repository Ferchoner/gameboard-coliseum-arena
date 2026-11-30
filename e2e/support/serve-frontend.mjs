/**
 * Sirve el frontend construido para las pruebas en navegador, con el mismo
 * servidor de archivos estáticos que `pnpm local` (ADR-021).
 *
 * El frontend construido lleva dentro el origen de la API. Si no es el de
 * estas pruebas, se para aquí, en lugar de fallar después en cada prueba.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { serveFrontend } from '../../scripts/serve-frontend.mjs';
import { API_ORIGIN, FRONTEND_DIST, FRONTEND_PORT, HTTPS, TLS } from './settings.mjs';

let entry = '';
try {
  entry = readFileSync(join(FRONTEND_DIST, '200.html'), 'utf8');
} catch {
  // `serveFrontend` explica que falta construir.
}
if (entry && !entry.includes(`apiOrigin:"${API_ORIGIN}"`)) {
  const build = HTTPS
    ? `NUXT_PUBLIC_API_ORIGIN=${API_ORIGIN} pnpm build (en PowerShell: $env:NUXT_PUBLIC_API_ORIGIN = '${API_ORIGIN}'; pnpm build)`
    : 'pnpm build, sin NUXT_PUBLIC_API_ORIGIN';
  console.error(`El frontend construido no apunta a la API de estas pruebas, ${API_ORIGIN}.`);
  console.error(`Construye de nuevo con: ${build}`);
  process.exit(1);
}

serveFrontend({ port: FRONTEND_PORT, root: FRONTEND_DIST, tls: TLS });
