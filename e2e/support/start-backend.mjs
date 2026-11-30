/**
 * Arranca la API para las pruebas en navegador: crea de cero su base de
 * datos, aplica las migraciones y levanta el servidor ya compilado.
 *
 * La API corre en un proceso aparte, para que una prueba pueda reiniciarla
 * de verdad a mitad de partida (ADR-015, decisión V6): `POST /restart` en
 * el puerto de control la apaga en orden, como un despliegue, espera
 * `downMs` milisegundos parada, la vuelve a arrancar y responde cuando ya
 * atiende peticiones.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { get as httpsGet } from 'node:https';
import { resolve } from 'node:path';
import process from 'node:process';
import { setTimeout as sleep } from 'node:timers/promises';
import pg from 'pg';
import {
  ABANDON_SECONDS,
  API_ORIGIN,
  API_PORT,
  BACKEND_DIR,
  CONTROL_PORT,
  DATABASE_URL,
  DISCONNECT_GRACE_SECONDS,
  FRONTEND_ORIGIN,
  HEARTBEAT_SECONDS,
  MAIL_OUTBOX_DIR,
  TLS,
} from './settings.mjs';

const migrate = resolve(BACKEND_DIR, 'dist/database/migrate.js');
const main = resolve(BACKEND_DIR, 'dist/main.js');
if (!existsSync(main)) {
  console.error('Falta compilar el backend. Ejecuta antes: pnpm build');
  process.exit(1);
}
if (TLS && !(existsSync(TLS.certFile) && existsSync(TLS.keyFile))) {
  console.error(
    `Falta el certificado del modo HTTPS en ${TLS.certFile}. Créalo con: pnpm dev:cert`,
  );
  process.exit(1);
}

// La base de datos se borra entera, así que solo se acepta una con nombre de pruebas.
const databaseName = decodeURIComponent(new URL(DATABASE_URL).pathname.slice(1));
if (!/^[a-z0-9_]+_e2e$/.test(databaseName)) {
  console.error(
    `La base de datos de las pruebas en navegador debe terminar en "_e2e": "${databaseName}".`,
  );
  process.exit(1);
}

const adminUrl = new URL(DATABASE_URL);
adminUrl.pathname = '/postgres';
const admin = new pg.Client({ connectionString: adminUrl.href });
try {
  await admin.connect();
  await admin.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
  await admin.query(`CREATE DATABASE "${databaseName}"`);
} catch (error) {
  console.error('No se pudo preparar la base de datos. ¿Está en marcha? Prueba con: pnpm db:up');
  console.error(error);
  process.exit(1);
} finally {
  await admin.end();
}

// El correo de ejecuciones anteriores no debe confundir a las pruebas.
rmSync(MAIL_OUTBOX_DIR, { recursive: true, force: true });

const env = {
  ...process.env,
  NODE_ENV: 'development',
  DATABASE_URL,
  HOST: 'localhost',
  PORT: String(API_PORT),
  FRONTEND_ORIGIN,
  SESSION_COOKIE_SECURE: String(TLS !== null),
  TLS_CERT_FILE: TLS?.certFile ?? '',
  TLS_KEY_FILE: TLS?.keyFile ?? '',
  // Las partidas con el reloj vencido se buscan cada segundo, para no esperar en la prueba.
  MATCH_CLOCK_CHECK_SECONDS: '1',
  MATCH_ABANDON_SECONDS: String(ABANDON_SECONDS),
  REALTIME_HEARTBEAT_SECONDS: String(HEARTBEAT_SECONDS),
  REALTIME_DISCONNECT_GRACE_SECONDS: String(DISCONNECT_GRACE_SECONDS),
  MAIL_OUTBOX_DIR,
  LOG_FORMAT: 'text',
  LOG_LEVEL: 'warn',
};

const migrated = spawnSync(process.execPath, [migrate], { stdio: 'inherit', env });
if (migrated.status !== 0) process.exit(migrated.status ?? 1);

// --- La API, en su propio proceso ----------------------------------------------

/** El proceso de la API, o `null` mientras está parada. */
let api = null;
/** Si la API se para porque se pidió, y no porque falló. */
let expectedExit = false;

function startApi() {
  expectedExit = false;
  api = spawn(process.execPath, [main], { stdio: 'inherit', env });
  api.once('exit', (code) => {
    api = null;
    // Si se cae sola, las pruebas no pueden seguir.
    if (!expectedExit) process.exit(code ?? 1);
  });
}

/** Apaga la API en orden, como un despliegue: le da tiempo a cerrar sus conexiones. */
async function stopApi() {
  const running = api;
  if (!running) return;
  expectedExit = true;
  const exited = new Promise((done) => running.once('exit', done));
  running.kill('SIGTERM');
  await exited;
}

/** El código de `GET /health`. Con HTTPS no comprueba el certificado, que puede estar firmado por sí mismo. */
async function healthStatus() {
  const url = `${API_ORIGIN}/health`;
  if (!TLS) return (await fetch(url)).status;
  return new Promise((resolve, reject) => {
    httpsGet(url, { rejectUnauthorized: false }, (response) => {
      response.resume();
      resolve(response.statusCode ?? 0);
    }).on('error', reject);
  });
}

async function waitUntilHealthy() {
  for (;;) {
    try {
      if ((await healthStatus()) === 200) return;
    } catch {
      // Todavía no escucha.
    }
    await sleep(100);
  }
}

startApi();

// --- El puerto de control ------------------------------------------------------

let restarting = false;
/** Lo más que una prueba puede dejar la API parada. */
const MAX_DOWN_MS = 60_000;

const control = createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://localhost:${CONTROL_PORT}`);
  if (request.method !== 'POST' || url.pathname !== '/restart') {
    response.writeHead(404).end();
    return;
  }
  // Solo lo llaman las pruebas, desde Node, que no envían `Origin`. Una página web
  // abierta en el mismo equipo sí lo enviaría, y podría dejar la API parada.
  if (request.headers.origin !== undefined) {
    response.writeHead(403).end();
    return;
  }
  if (restarting) {
    response.writeHead(409).end('Ya se está reiniciando');
    return;
  }
  const downMs = Number(url.searchParams.get('downMs') ?? 0);
  if (!Number.isInteger(downMs) || downMs < 0 || downMs > MAX_DOWN_MS) {
    response.writeHead(400).end(`downMs tiene que ser un entero entre 0 y ${MAX_DOWN_MS}`);
    return;
  }
  restarting = true;
  (async () => {
    await stopApi();
    await sleep(downMs);
    startApi();
    await waitUntilHealthy();
  })().then(
    () => {
      restarting = false;
      response.writeHead(204).end();
    },
    (error) => {
      restarting = false;
      response.writeHead(500).end(String(error));
    },
  );
});
control.listen(CONTROL_PORT, 'localhost');

// Cuando Playwright termina, se apaga todo.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    control.close();
    stopApi().then(() => process.exit(0));
  });
}
