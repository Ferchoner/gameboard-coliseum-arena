import process from 'node:process';
import { defineConfig, devices } from '@playwright/test';
import { API_ORIGIN, FRONTEND_ORIGIN, HTTPS } from './support/settings.mjs';

/**
 * Pruebas en navegador (ADR-014, decisión K8). Levantan la API compilada,
 * con su propia base de datos, y el frontend construido, y los usan con un
 * navegador de verdad. Antes hay que construir: `pnpm build`.
 *
 * Variables de entorno:
 * - `E2E_DATABASE_URL`: base de datos de estas pruebas. Se borra en cada ejecución.
 * - `E2E_CHROMIUM_PATH`: un Chromium ya instalado, para no descargar el de Playwright.
 * - `E2E_HTTPS=1`: el modo HTTPS (ver `support/settings.mjs`). Lo pone `pnpm test:e2e:https`.
 */
const onCi = Boolean(process.env.CI);
const chromiumPath = process.env.E2E_CHROMIUM_PATH;

/**
 * Cómo se lanza Chromium. En el modo HTTPS, además, sin comprobar el
 * certificado: con solo `ignoreHTTPSErrors`, Chromium no registra el
 * service worker de un origen cuyo certificado no reconoce.
 */
const chromiumLaunch = {
  ...(chromiumPath ? { executablePath: chromiumPath } : {}),
  ...(HTTPS ? { args: ['--ignore-certificate-errors'] } : {}),
};

export default defineConfig({
  testDir: './tests',
  // Cada prueba crea sus propias cuentas, así que no se estorban.
  fullyParallel: true,
  forbidOnly: onCi,
  retries: onCi ? 1 : 0,
  ...(onCi ? { workers: 2 } : {}),
  // En GitHub, además, cada fallo queda anotado en la pull request.
  reporter: onCi ? [['list'], ['github']] : 'list',
  timeout: 60_000,
  expect: { timeout: 10_000 },

  use: {
    baseURL: FRONTEND_ORIGIN,
    // El certificado del modo HTTPS puede estar firmado por sí mismo, como en el CI.
    ignoreHTTPSErrors: HTTPS,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: /(reinicio|administracion)\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'], launchOptions: chromiumLaunch },
    },
    // Los otros dos motores (ADR-014, sección 13). Se lanzan aparte, con `pnpm test:e2e:otros`.
    // Las que simulan un corte de red se saltan en ellos: Playwright solo lo simula en Chromium.
    {
      name: 'firefox',
      testIgnore: /(reinicio|administracion)\.spec\.ts$/,
      use: { ...devices['Desktop Firefox'] },
      // En Windows, Firefox prueba antes 127.0.0.1 y los servidores locales escuchan en ::1:
      // cada conexión nueva tarda unos 2 segundos más. Asunto abierto, sin arreglar.
      ...(process.platform === 'win32' ? { timeout: 120_000 } : {}),
    },
    {
      name: 'webkit',
      testIgnore: /(reinicio|administracion)\.spec\.ts$/,
      use: { ...devices['Desktop Safari'] },
    },
    // Las que cambian lo que comparten todas van aparte, después de las demás: una reinicia la
    // API de verdad (ADR-015, V6) y otra retira Cuatro en raya del catálogo (ADR-017, U10).
    {
      name: 'reinicio',
      testMatch: /(reinicio|administracion)\.spec\.ts$/,
      dependencies: ['chromium'],
      // De una en una: se estorbarían entre sí.
      workers: 1,
      use: { ...devices['Desktop Chrome'], launchOptions: chromiumLaunch },
    },
  ],

  webServer: [
    {
      command: 'node support/start-backend.mjs',
      url: `${API_ORIGIN}/health`,
      ignoreHTTPSErrors: HTTPS,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: 'node support/serve-frontend.mjs',
      url: FRONTEND_ORIGIN,
      ignoreHTTPSErrors: HTTPS,
      reuseExistingServer: false,
    },
  ],
});
