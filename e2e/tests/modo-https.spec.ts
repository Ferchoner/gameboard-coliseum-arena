import { expect, test } from '@playwright/test';
import { signUp } from '../support/app.ts';
import { API_ORIGIN, HTTPS } from '../support/settings.mjs';

/**
 * Lo propio del modo HTTPS (ADR-014, sección 13), que es como funcionará
 * publicado: la sesión va en la cookie `__Host-session`, con `Secure`
 * (ADR-012, decisión S13), y el tiempo real, por `wss`. Las demás pruebas
 * recorren en este modo la aplicación entera.
 */

test.skip(!HTTPS, 'Solo en el modo HTTPS: pnpm test:e2e:https');

test('la sesión va en una cookie __Host- con Secure y el tiempo real por wss', async ({
  browser,
}) => {
  const ana = await signUp(browser, 'ana');

  const cookies = await ana.page.context().cookies(API_ORIGIN);
  expect(cookies.map((cookie) => cookie.name)).toEqual(['__Host-session']);
  expect(cookies[0]).toMatchObject({
    domain: 'localhost',
    path: '/',
    secure: true,
    httpOnly: true,
    sameSite: 'Lax',
  });

  // Al volver a abrir la página, la aplicación conecta el tiempo real con esa sesión.
  const socket = ana.page.waitForEvent('websocket');
  await ana.page.reload();
  expect((await socket).url()).toMatch(new RegExp(`^wss://localhost:${new URL(API_ORIGIN).port}/`));
  await expect(ana.page.getByText(`Hola, ${ana.name}.`)).toBeVisible();
});
