import type { MatchView } from '@gameboard/contracts';
import { expect, type Page, test } from '@playwright/test';
import { adminApi, grantAdmin } from '../support/account.ts';
import { fetchMatch, type Player, seatOf, sendAction, signUp } from '../support/app.ts';

/**
 * Expedición en varios navegadores (ADR-024): tres personas empiezan una
 * partida y, por turnos, cada una juega sus cartas por energía desde el
 * tablero, compra una Cantimplora y termina el turno. Cada una ve solo su
 * propia mano, y el servidor rechaza jugar una carta que no es de quien
 * juega.
 */

interface ExpeditionView {
  readonly turn: { readonly seat: number; readonly energy: number } | null;
  readonly hand: readonly { readonly id: string }[];
  readonly seats: readonly {
    readonly handCount: number;
    readonly owned: readonly { readonly type: string; readonly count: number }[];
  }[];
}

const viewOf = (match: MatchView) => match.view as ExpeditionView;
const board = (page: Page) => page.locator('.ex-board');

/** El juego entra inactivo (ADR-018, Z8): se activa como se hace de verdad, por la API. */
test.beforeAll(async ({ browser }) => {
  const admin = await signUp(browser, 'admin');
  grantAdmin(admin.name);
  const api = await adminApi(admin);
  for (const [path, data] of [
    ['admin/games/expedition/versions/1.0.0/status', { status: 'ACTIVE' }],
    ['admin/games/expedition/current-version', { gameVersion: '1.0.0' }],
    ['admin/games/expedition/status', { status: 'ACTIVE' }],
  ] as const) {
    const response = await api.put(path, { data });
    expect(response.status(), await response.text()).toBe(200);
  }
  await api.dispose();
  await admin.page.context().close();
});

/** Abren una sala de Expedición con una plaza por persona y empiezan la partida. */
async function startMatch(
  players: readonly Player[],
): Promise<{ matchId: string; bySeat: Player[] }> {
  const [owner, ...guests] = players as [Player, ...Player[]];
  await owner.page.getByRole('link', { name: 'Salas', exact: true }).click();
  await owner.page.locator('#create-game').selectOption({ label: 'Expedición' });
  await owner.page.locator('#create-mode').selectOption({ label: 'En tiempo real' });
  await owner.page.getByLabel('Tiempo por jugador').selectOption({ label: '15 minutos' });
  await owner.page.locator('#create-players').selectOption(`${players.length}`);
  await owner.page.getByRole('button', { name: 'Crear sala' }).click();
  await owner.page.waitForURL(/\/salas\/[0-9a-f-]{36}$/);
  const roomId = new URL(owner.page.url()).pathname.split('/').at(-1) ?? '';

  for (const { page } of guests) {
    await page.goto(`/salas/${roomId}`);
    await page.getByRole('button', { name: 'Entrar a la sala' }).click();
  }
  for (const { page } of players) {
    await page.getByRole('button', { name: 'Estoy listo' }).click();
  }
  for (const { page } of players) {
    await page.waitForURL(/\/partidas\/[0-9a-f-]{36}$/);
    await expect(board(page)).toBeVisible();
  }
  const matchId = new URL(owner.page.url()).pathname.split('/').at(-1) ?? '';
  const bySeat: Player[] = [];
  for (const player of players) bySeat[await seatOf(player)] = player;
  return { matchId, bySeat };
}

/** Las cartas que se ven en la mano de una página, por su identificador. */
async function handIds(page: Page): Promise<string[]> {
  return page
    .locator('[data-card]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-card') ?? ''));
}

test('con tres, cada uno juega por energía, compra y termina el turno, y solo ve su mano', async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const players = await Promise.all(
    ['ana', 'bea', 'cris'].map((prefix) => signUp(browser, prefix)),
  );
  const { matchId, bySeat } = await startMatch(players);

  for (const [seat, player] of bySeat.entries()) {
    const { page } = player;
    // Tres rutas, el mercado con sus nueve huecos y el aviso neutro.
    await expect(page.locator('[data-route]')).toHaveCount(3);
    await expect(page.locator('[data-slot]')).toHaveCount(9);
    await expect(page.getByText('Inspirado en un juego de mesa comercial.')).toBeVisible();
    // La mano escalonada: 3, 4 y 5 cartas. Cada uno ve la suya y ninguna ajena.
    const view = viewOf(await fetchMatch(player, matchId));
    expect(view.hand).toHaveLength(3 + seat);
    await expect(page.locator('[data-card]')).toHaveCount(3 + seat);
    expect((await handIds(page)).sort()).toEqual(view.hand.map((card) => card.id).sort());
  }
  const handsBySeat = await Promise.all(
    bySeat.map(async (player) =>
      viewOf(await fetchMatch(player, matchId)).hand.map((one) => one.id),
    ),
  );
  for (const [seat, player] of bySeat.entries()) {
    const others = handsBySeat.filter((_, index) => index !== seat).flat();
    const shown = await handIds(player.page);
    expect(shown.filter((id) => others.includes(id))).toEqual([]);
  }

  // Una carta ajena no se puede jugar: el servidor la rechaza y nada cambia.
  const second = bySeat[1] as Player;
  const before = await fetchMatch(second, matchId);
  const reply = await sendAction(second, matchId, before.stateVersion, {
    type: 'PLAY',
    card: handsBySeat[0]?.[0],
    mode: 'ENERGY',
  });
  expect(reply.type).not.toBe('MATCH_UPDATED');
  expect((await fetchMatch(second, matchId)).stateVersion).toBe(before.stateVersion);

  // Por turnos, desde el tablero: todas las cartas por energía, una Cantimplora y terminar.
  for (const [seat, player] of bySeat.entries()) {
    const { page } = player;
    await expect(page.locator('[data-end-turn]')).toBeEnabled();
    for (let left = 3 + seat; left > 0; left -= 1) {
      await page.locator('[data-play-energy]').first().click();
      await expect(page.locator('[data-card]')).toHaveCount(left - 1);
    }
    await expect(page.locator('[data-energy]')).toContainText(`${3 + seat}`);
    await page.locator('[data-buy="6"]').click();
    await expect(page.locator('[data-energy]')).toContainText(`${1 + seat}`);
    await page.locator('[data-end-turn]').click();
    await expect(page.locator('[data-card]')).toHaveCount(5);
    await expect(page.locator('[data-end-turn]')).toBeDisabled();

    const view = viewOf(await fetchMatch(player, matchId));
    expect(view.turn?.seat).toBe((seat + 1) % 3);
    expect(view.seats[seat]?.owned).toContainEqual({ type: 'CANTEEN', count: 1 });
  }

  // Todos ven las compras de los demás y el turno vuelve al asiento 0.
  for (const { page } of players) {
    await expect(page.locator('.ex-seat.turn[data-seat="0"]')).toBeVisible();
    await expect(page.locator('[data-slot="6"]')).toContainText('quedan 11');
  }
});
