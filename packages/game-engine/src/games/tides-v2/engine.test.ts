import { describe, expect, it } from 'vitest';
import type { Seat } from '../../contract.js';
import { BIRDS, ISLANDS, ORDERS, SEASONS } from './catalog.js';
import { tidesV2Engine as engine, type TidesState } from './engine.js';
import { legalActions } from './legal.js';
import { leaderOf } from './rules.js';
import { playGame, simulate } from './simulation.js';
import type { TidesEvent, TidesFace } from './types.js';

/** Las reglas de Mareas 2.0.0 (ADR-023 y anexo 0.4), una por una. */

/** Encargos caros (7 ingredientes): con ellos en el mercado nadie puede cumplir sin querer. */
const EXPENSIVE = ['E05', 'E06', 'E07', 'E08'];

type Seats = TidesState['seats'][number];

/** Un estado inicial de 2 jugadores, con el mercado caro y la fila que se pida. */
function setup(options: { players?: number; seed?: string; row?: readonly string[] } = {}) {
  const state = engine.createInitialState({
    playerCount: options.players ?? 2,
    seed: options.seed ?? 'pruebas',
    settings: {},
  });
  return edit(state, (draft) => {
    setMarket(draft, EXPENSIVE);
    if (options.row) setRow(draft, options.row);
  });
}

/** Cambia una copia del estado y comprueba que sigue siendo un estado válido. */
function edit(state: TidesState, change: (draft: TidesState) => void): TidesState {
  const draft = JSON.parse(JSON.stringify(state)) as TidesState;
  change(draft);
  const restored = engine.restoreState(JSON.parse(JSON.stringify(draft)));
  if (!restored.ok) throw new Error('El estado de la prueba no es válido');
  return draft;
}

function setMarket(draft: TidesState, ids: readonly (string | null)[]) {
  const pool = [...draft.orderDeck, ...draft.market.flatMap((one) => (one ? [one] : []))];
  draft.market = [...ids];
  draft.orderDeck = pool.filter((one) => !ids.includes(one));
}

function setRow(draft: TidesState, ids: readonly string[]) {
  const pool = [...draft.islandDeck, ...draft.row.map((slot) => slot.id)];
  draft.row = ids.map((id) => {
    const size = ISLANDS.find((card) => card.id === id)?.spaces.length ?? 0;
    return {
      id,
      stacks: Array.from({ length: size }, () => []),
      burned: Array.from({ length: size }, () => false),
    };
  });
  draft.islandDeck = pool.filter((one) => !ids.includes(one));
}

/** Pone un dado de una reserva directamente en una casilla de isla. */
function put(draft: TidesState, die: string, island: number, space: number) {
  for (const one of draft.seats) one.pool = one.pool.filter((other) => other !== die);
  draft.row[island]?.stacks[space]?.push(die);
}

/** Sube a bordo de un asiento un ave concreta, sacándola de su montón. */
function giveBird(draft: TidesState, seat: Seat, bird: string) {
  for (const season of SEASONS) {
    draft.birdPiles[season] = draft.birdPiles[season].filter((one) => one !== bird);
  }
  (draft.seats[seat] as Seats).aboard.push({ bird, die: null });
}

/** Deja a cada asiento con un solo dado en la reserva (o ninguno). */
function onlyDice(draft: TidesState, dice: readonly (string | null)[]) {
  for (const [seat, die] of dice.entries()) {
    const one = draft.seats[seat] as Seats;
    const all = [...one.pool, ...one.aside];
    one.pool = die ? [die] : [];
    one.aside = all.filter((other) => other !== die);
  }
}

function apply(state: TidesState, seat: Seat, action: unknown) {
  const result = engine.applyAction(state, seat, action);
  if (!result.ok) throw new Error(`Rechazada: ${result.code} ${result.reason ?? ''}`);
  return result.value;
}

function rejection(state: TidesState, seat: Seat, action: unknown) {
  const result = engine.applyAction(state, seat, action);
  return result.ok ? null : (result.reason ?? result.code);
}

const island = (index: number, space: number) => ({ kind: 'ISLAND', island: index, space });
const port = (space: string) => ({ kind: 'PORT', space });
const types = (events: readonly TidesEvent[]) => events.map((event) => event.type);
const activeSeats = (state: TidesState) => {
  const status = engine.getStatus(state);
  return status.finished ? [] : status.activeSeats;
};

// I07 Bajo de los Peces (primavera): red→pescado, vela→ave, red→pescado, ancla→algas.
// I06 Punta Brava (otoño): vela→ave, ancla→pescado, red→sal, ancla→algas.
// I03 Isla del Faro (invierno): vela→ave, ancla→algas, red→sal.
const ROW = ['I07', 'I06', 'I03'];

describe('el catálogo propio (anexo 0.4)', () => {
  it('tiene 20 islas: 12 para 2, 4 desde 3 y 4 para 4, ocho de cada estación', () => {
    expect(ISLANDS).toHaveLength(20);
    const byPlayers = [2, 3, 4].map(
      (count) => ISLANDS.filter((card) => card.minPlayers === count).length,
    );
    expect(byPlayers).toEqual([12, 4, 4]);
    for (const season of SEASONS) {
      expect(ISLANDS.filter((card) => card.seasons.includes(season))).toHaveLength(8);
    }
    expect(new Set(ISLANDS.map((card) => card.id)).size).toBe(20);
  });

  it('cada casilla es de una estación de su isla, y las islas de dos estaciones tienen las dos', () => {
    for (const card of ISLANDS) {
      const seasons = new Set(card.spaces.map((space) => space.season));
      expect([...seasons].sort()).toEqual([...card.seasons].sort());
    }
  });

  it('una isla de dos estaciones vale un punto menos que una de una del mismo tamaño', () => {
    const single: Record<number, number> = { 3: 4, 4: 6, 5: 8 };
    for (const card of ISLANDS) {
      const points = single[card.spaces.length] as number;
      expect(card.points).toBe(card.seasons.length === 2 ? points - 1 : points);
    }
  });

  it('tiene 36 aves distintas, nueve por estación, y su momento encaja con su poder', () => {
    expect(BIRDS).toHaveLength(36);
    expect(new Set(BIRDS.map((card) => card.id)).size).toBe(36);
    for (const season of SEASONS) {
      expect(BIRDS.filter((card) => card.season === season)).toHaveLength(9);
    }
    const roundEnd = ['PEARL_PER_ACTIVE', 'POINTS_ON_CLAIM', 'PEARLS_FOR_POINTS', 'SETS_FOR_POINTS'];
    for (const card of BIRDS) {
      const expected =
        card.power.kind === 'SPACE'
          ? 'SPACE'
          : roundEnd.includes(card.power.kind)
            ? 'ROUND_END'
            : 'ON_PLAY';
      expect(card.timing, card.id).toBe(expected);
    }
  });

  it('tiene 32 encargos con los nueve usos, 39 de cada ingrediente y 102 puntos', () => {
    expect(ORDERS).toHaveLength(32);
    expect(new Set(ORDERS.map((card) => card.use)).size).toBe(9);
    for (const basic of ['FISH', 'SALT', 'ALGAE'] as const) {
      expect(ORDERS.reduce((sum, card) => sum + card.cost[basic], 0)).toBe(39);
    }
    expect(ORDERS.reduce((sum, card) => sum + card.points, 0)).toBe(102);
    const pointsByCost: Record<number, number> = { 2: 2, 3: 3, 5: 4, 7: 5 };
    for (const card of ORDERS) {
      const cost = card.cost.FISH + card.cost.SALT + card.cost.ALGAE;
      expect(card.points).toBe(pointsByCost[cost]);
    }
  });
});

describe('opciones, controles de tiempo y versión', () => {
  it('es la 2.0.0 de Mareas y solo acepta la partida sin opciones', () => {
    expect(engine.gameSlug).toBe('tides');
    expect(engine.gameVersion).toBe('2.0.0');
    expect(engine.parseSettings({})).toEqual({ ok: true, value: {} });
    expect(engine.parseSettings({ cofradias: true })).toEqual({
      ok: false,
      code: 'INVALID_SETTINGS',
    });
  });

  it('se juega de 2 a 4 en tiempo real, con 15, 20 o 30 minutos, y no por turnos', () => {
    expect(engine.metadata.minPlayers).toBe(2);
    expect(engine.metadata.maxPlayers).toBe(4);
    expect(engine.metadata.timeControls.REALTIME.map((one) => one.totalMs / 60_000)).toEqual([
      15, 20, 30,
    ]);
    expect(engine.metadata.timeControls.TURN_BASED).toEqual([]);
  });
});

describe('la preparación', () => {
  it('reparte la fila, el mercado, una perla y seis dados tirados a cada uno', () => {
    const state = engine.createInitialState({ playerCount: 2, seed: 'a', settings: {} });
    expect(state.row).toHaveLength(3);
    expect(state.islandDeck.length + state.row.length).toBe(12);
    expect(state.market.filter((one) => one !== null)).toHaveLength(4);
    expect(state.orderDeck).toHaveLength(28);
    for (const one of state.seats) {
      expect(one.pool).toHaveLength(6);
      expect(one.pool.filter((die) => die.includes('E'))).toHaveLength(2);
      expect(one.ingredients).toEqual({ FISH: 0, SALT: 0, ALGAE: 0, PEARL: 1 });
    }
    expect(state.portSide).toBe('HIGH');
    expect(activeSeats(state)).toEqual([0]);
  });

  it('con 4 jugadores usa las 20 islas y una fila de 5', () => {
    const state = engine.createInitialState({ playerCount: 4, seed: 'a', settings: {} });
    expect(state.row).toHaveLength(5);
    expect(state.islandDeck.length + state.row.length).toBe(20);
  });

  it('la misma semilla da la misma partida y otra semilla, otra', () => {
    const one = engine.createInitialState({ playerCount: 3, seed: 'a', settings: {} });
    const same = engine.createInitialState({ playerCount: 3, seed: 'a', settings: {} });
    const other = engine.createInitialState({ playerCount: 3, seed: 'b', settings: {} });
    expect(same).toEqual(one);
    expect(other).not.toEqual(one);
  });
});

describe('colocar barcas en las islas', () => {
  const base = (faces: Record<string, TidesFace>) =>
    edit(setup({ row: ROW }), (draft) => Object.assign(draft.faces, faces));

  it('en una casilla de su figura recoge su ingrediente y, sin nada más que hacer, el turno pasa', () => {
    const state = base({ '0B0': 'NET' });
    const { state: next, events } = apply(state, 0, {
      type: 'PLACE',
      die: '0B0',
      target: island(0, 0),
    });
    expect(next.seats[0]?.ingredients.FISH).toBe(1);
    expect(next.row[0]?.stacks[0]).toEqual(['0B0']);
    expect(types(events)).toEqual(['DIE_PLACED', 'GATHERED', 'TURN_ENDED']);
    expect(activeSeats(next)).toEqual([1]);
  });

  it('en una casilla de otra figura hay que forzar pagando su ingrediente o una perla, y no recoge', () => {
    const state = base({ '0B0': 'SAIL' });
    expect(rejection(state, 0, { type: 'PLACE', die: '0B0', target: island(0, 0) })).toBe(
      'FACE_MISMATCH',
    );
    expect(
      rejection(state, 0, { type: 'PLACE', die: '0B0', target: island(0, 0), force: 'FISH' }),
    ).toBe('CANNOT_AFFORD');
    expect(
      rejection(state, 0, { type: 'PLACE', die: '0B0', target: island(0, 0), force: 'SALT' }),
    ).toBe('CANNOT_FORCE');
    const { state: next, events } = apply(state, 0, {
      type: 'PLACE',
      die: '0B0',
      target: island(0, 0),
      force: 'PEARL',
    });
    expect(next.seats[0]?.ingredients).toEqual({ FISH: 0, SALT: 0, ALGAE: 0, PEARL: 0 });
    expect(events[0]).toMatchObject({ type: 'DIE_PLACED', forced: true });
    expect(types(events)).not.toContain('GATHERED');
  });

  it('no se pone una barca sobre otro dado, ni en una casilla quemada', () => {
    const state = edit(base({ '0B0': 'NET', '1B0': 'NET' }), (draft) => {
      put(draft, '1B0', 0, 0);
      (draft.row[0] as TidesState['row'][number]).burned[2] = true;
    });
    expect(rejection(state, 0, { type: 'PLACE', die: '0B0', target: island(0, 0) })).toBe(
      'SPACE_OCCUPIED',
    );
    expect(rejection(state, 0, { type: 'PLACE', die: '0B0', target: island(0, 2) })).toBe(
      'SPACE_BURNED',
    );
  });

  it('solo se colocan dados propios de la reserva, una vez por turno', () => {
    const state = base({ '0B0': 'NET', '0B1': 'NET' });
    expect(rejection(state, 0, { type: 'PLACE', die: '1B0', target: island(0, 0) })).toBe(
      'DIE_NOT_IN_POOL',
    );
    expect(rejection(state, 1, { type: 'PLACE', die: '1B0', target: island(0, 0) })).toBe(
      'NOT_YOUR_TURN',
    );
    // Con un encargo que se puede cumplir, el turno no se termina solo.
    const open = edit(state, (draft) => setMarket(draft, ['E17', 'E05', 'E06', 'E07']));
    const { state: next } = apply(open, 0, { type: 'PLACE', die: '0B0', target: island(0, 0) });
    expect(activeSeats(next)).toEqual([0]);
    expect(rejection(next, 0, { type: 'PLACE', die: '0B1', target: island(0, 2) })).toBe(
      'ALREADY_PLACED',
    );
    expect(rejection(open, 0, { type: 'END_TURN' })).toBe('MUST_PLACE_FIRST');
    expect(activeSeats(apply(next, 0, { type: 'END_TURN' }).state)).toEqual([1]);
  });
});

describe('los dados de elemento', () => {
  it('el agua recoge dos más del ingrediente de la casilla', () => {
    const state = edit(setup({ row: ROW }), (draft) => (draft.faces['0E0'] = 'WATER'));
    const { state: next } = apply(state, 0, { type: 'PLACE', die: '0E0', target: island(0, 3) });
    expect(next.seats[0]?.ingredients.ALGAE).toBe(3);
  });

  it('el fuego se pone encima de cualquier dado y le quita la isla a quien la dominaba', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      draft.faces['0E0'] = 'FIRE';
      put(draft, '1B0', 0, 0);
    });
    expect(leaderOf(state.row[0] as TidesState['row'][number])).toBe(1);
    const { state: next } = apply(state, 0, { type: 'PLACE', die: '0E0', target: island(0, 0) });
    expect(next.row[0]?.stacks[0]).toEqual(['1B0', '0E0']);
    expect(leaderOf(next.row[0] as TidesState['row'][number])).toBeNull();
  });

  it('el aire solo va encima de una barca propia, que vuelve a la reserva', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      draft.faces['0E0'] = 'AIR';
      draft.faces['0E1'] = 'WATER';
      put(draft, '0B0', 1, 1);
      put(draft, '1B0', 1, 2);
    });
    expect(rejection(state, 0, { type: 'PLACE', die: '0E0', target: island(1, 2) })).toBe(
      'SPACE_OCCUPIED',
    );
    expect(rejection(state, 0, { type: 'PLACE', die: '0E1', target: island(1, 1) })).toBe(
      'SPACE_OCCUPIED',
    );
    const { state: next, events } = apply(state, 0, {
      type: 'PLACE',
      die: '0E0',
      target: island(1, 1),
    });
    expect(next.row[1]?.stacks[1]).toEqual(['0E0']);
    expect(next.seats[0]?.pool).toContain('0B0');
    expect(types(events)).toContain('DIE_RETURNED');
  });
});

describe('el puerto (anexo 0.4, sección 3)', () => {
  it('la casilla de cualquier dado 1 da un ingrediente a elegir en las dos mareas (R11)', () => {
    for (const side of ['HIGH', 'LOW'] as const) {
      const state = edit(setup({ row: ROW }), (draft) => {
        draft.portSide = side;
        draft.port.ANY_1.push(draft.seats[1]?.pool.shift() as string);
      });
      const { state: waiting } = apply(state, 0, {
        type: 'PLACE',
        die: '0B0',
        target: port('ANY_1'),
      });
      expect(waiting.pending[0]).toEqual({ kind: 'CHOOSE_INGREDIENTS', mode: 'ONE' });
      expect(rejection(waiting, 0, { type: 'RESOLVE', ingredients: ['FISH', 'FISH'] })).toBe(
        'BAD_CHOICE',
      );
      const { state: next } = apply(waiting, 0, { type: 'RESOLVE', ingredients: ['SALT'] });
      expect(next.seats[0]?.ingredients.SALT).toBe(1);
      expect(next.port.ANY_1).toHaveLength(2);
    }
  });

  it('en bajamar, la casilla de cualquier dado 2 apalabra la carta de arriba sin elegir (R15)', () => {
    const state = edit(setup({ row: ROW }), (draft) => (draft.portSide = 'LOW'));
    const top = state.orderDeck[0];
    const { state: next, events } = apply(state, 0, {
      type: 'PLACE',
      die: '0B0',
      target: port('ANY_2'),
    });
    expect(next.seats[0]?.promised).toEqual([top]);
    expect(events).toContainEqual({ type: 'ORDER_PROMISED', seat: 0, order: top });
    expect(next.pending).toEqual([]);
  });

  it('el agua en pleamar da uno de cada; en bajamar cambia hasta 3 ingredientes por perlas', () => {
    const high = edit(setup({ row: ROW }), (draft) => (draft.faces['0E0'] = 'WATER'));
    const { state: gathered } = apply(high, 0, {
      type: 'PLACE',
      die: '0E0',
      target: port('WATER'),
    });
    expect(gathered.seats[0]?.ingredients).toEqual({ FISH: 1, SALT: 1, ALGAE: 1, PEARL: 1 });

    const low = edit(setup({ row: ROW }), (draft) => {
      draft.portSide = 'LOW';
      draft.faces['0E0'] = 'WATER';
      (draft.seats[0] as Seats).ingredients = { FISH: 2, SALT: 1, ALGAE: 1, PEARL: 0 };
    });
    const { state: waiting } = apply(low, 0, { type: 'PLACE', die: '0E0', target: port('WATER') });
    expect(waiting.pending[0]).toEqual({ kind: 'TO_PEARLS', upTo: 3 });
    expect(rejection(waiting, 0, { type: 'RESOLVE', give: ['SALT', 'SALT'] })).toBe(
      'CANNOT_AFFORD',
    );
    expect(
      rejection(waiting, 0, { type: 'RESOLVE', give: ['FISH', 'FISH', 'SALT', 'ALGAE'] }),
    ).toBe('BAD_CHOICE');
    const { state: next } = apply(waiting, 0, {
      type: 'RESOLVE',
      give: ['FISH', 'FISH', 'ALGAE'],
    });
    expect(next.seats[0]?.ingredients).toEqual({ FISH: 0, SALT: 1, ALGAE: 0, PEARL: 3 });
  });

  it('las casillas de elemento piden esa cara y se usan una vez por ronda', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      draft.faces['0E0'] = 'WATER';
      draft.faces['0B0'] = 'NET';
    });
    expect(rejection(state, 0, { type: 'PLACE', die: '0B0', target: port('WATER') })).toBe(
      'FACE_MISMATCH',
    );
    const { state: next } = apply(state, 0, { type: 'PLACE', die: '0E0', target: port('WATER') });
    const again = edit(next, (draft) => (draft.faces['1E0'] = 'WATER'));
    expect(rejection(again, 1, { type: 'PLACE', die: '1E0', target: port('WATER') })).toBe(
      'PORT_SPACE_USED',
    );
  });

  it('el fuego en pleamar aparta todos los dados de elemento de las islas (D1)', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      draft.faces['0E0'] = 'FIRE';
      put(draft, '1E0', 0, 0);
      put(draft, '1B0', 1, 1);
    });
    const { state: next } = apply(state, 0, { type: 'PLACE', die: '0E0', target: port('FIRE') });
    expect(next.row[0]?.stacks[0]).toEqual([]);
    expect(next.seats[1]?.aside).toContain('1E0');
    expect(next.row[1]?.stacks[1]).toEqual(['1B0']);
  });

  it('el fuego en bajamar quema todas las casillas vacías de una isla a elegir', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      draft.portSide = 'LOW';
      draft.faces['0E0'] = 'FIRE';
      put(draft, '1B0', 1, 1);
    });
    const { state: waiting } = apply(state, 0, {
      type: 'PLACE',
      die: '0E0',
      target: port('FIRE'),
    });
    expect(waiting.pending[0]).toEqual({ kind: 'BURN_ISLAND' });
    const { state: next, events } = apply(waiting, 0, { type: 'RESOLVE', island: 1 });
    expect(next.row[1]?.burned).toEqual([true, false, true, true]);
    expect(types(events).filter((type) => type === 'SPACE_BURNED')).toHaveLength(3);
    const blocked = edit(next, (draft) => (draft.faces['1B1'] = 'SAIL'));
    expect(rejection(blocked, 1, { type: 'PLACE', die: '1B1', target: island(1, 0) })).toBe(
      'SPACE_BURNED',
    );
  });

  it('el aire da una perla y, en pleamar, apalabra; en bajamar, sube un ave', () => {
    const high = edit(setup({ row: ROW }), (draft) => (draft.faces['0E0'] = 'AIR'));
    const { state: promise } = apply(high, 0, { type: 'PLACE', die: '0E0', target: port('AIR') });
    expect(promise.seats[0]?.ingredients.PEARL).toBe(2);
    expect(promise.pending[0]).toMatchObject({ kind: 'PROMISE', remaining: 1, optional: false });

    const low = edit(setup({ row: ROW }), (draft) => {
      draft.portSide = 'LOW';
      draft.faces['0E0'] = 'AIR';
    });
    const { state: bird } = apply(low, 0, { type: 'PLACE', die: '0E0', target: port('AIR') });
    expect(bird.seats[0]?.ingredients.PEARL).toBe(2);
    expect(bird.pending[0]).toEqual({ kind: 'BOARD_BIRD' });
  });
});

describe('los encargos (MA7, MA15, B4)', () => {
  const rich = (market: readonly (string | null)[]) =>
    edit(setup({ row: ROW }), (draft) => {
      setMarket(draft, market);
      (draft.seats[0] as Seats).ingredients = { FISH: 2, SALT: 2, ALGAE: 1, PEARL: 1 };
    });

  it('se cumplen con el coste justo, la perla por cualquiera, y el mercado se repone', () => {
    // E20 Canción de faena: pescado y sal.
    const state = rich(['E20', 'E05', 'E06', 'E07']);
    const top = state.orderDeck[0];
    expect(
      rejection(state, 0, { type: 'FULFIL', order: 'E20', payment: { FISH: 2, SALT: 1 } }),
    ).toBe('BAD_PAYMENT');
    const { state: next } = apply(state, 0, {
      type: 'FULFIL',
      order: 'E20',
      payment: { FISH: 1, PEARL: 1 },
    });
    expect(next.seats[0]?.hand).toEqual(['E20']);
    expect(next.seats[0]?.ingredients).toEqual({ FISH: 1, SALT: 2, ALGAE: 1, PEARL: 0 });
    expect(next.market[0]).toBe(top);
    expect(rejection(next, 0, { type: 'FULFIL', order: 'E05', payment: {} })).toBe(
      'ALREADY_FULFILLED',
    );
  });

  it('cumplir uno apalabrado no repone el mercado', () => {
    const state = edit(rich([null, 'E05', 'E06', 'E07']), (draft) => {
      draft.orderDeck = draft.orderDeck.filter((one) => one !== 'E20');
      (draft.seats[0] as Seats).promised = ['E20'];
    });
    const { state: next } = apply(state, 0, {
      type: 'FULFIL',
      order: 'E20',
      payment: { FISH: 1, SALT: 1 },
    });
    expect(next.market[0]).toBeNull();
    expect(next.seats[0]?.promised).toEqual([]);
    expect(next.seats[0]?.hand).toEqual(['E20']);
  });

  it('apalabrar deja elegir la carta revelada o una del mercado, que se repone con la revelada', () => {
    const state = edit(setup({ row: ROW }), (draft) => (draft.faces['0E0'] = 'AIR'));
    const { state: waiting } = apply(state, 0, {
      type: 'PLACE',
      die: '0E0',
      target: port('AIR'),
    });
    const revealed = (waiting.pending[0] as { revealed: string }).revealed;
    expect(engine.getView(waiting, 0).revealed?.id).toBe(revealed);
    expect(engine.getView(waiting, 1).pending).toMatchObject({ revealed: null });
    expect(rejection(waiting, 0, { type: 'RESOLVE', skip: true })).toBe('BAD_CHOICE');
    const { state: next } = apply(waiting, 0, { type: 'RESOLVE', order: 'E06' });
    expect(next.seats[0]?.promised).toEqual(['E06']);
    expect(next.market).toEqual(['E05', revealed, 'E07', 'E08']);
  });
});

describe('usar encargos', () => {
  const withHand = (hand: readonly string[], change?: (draft: TidesState) => void) =>
    edit(setup({ row: ROW }), (draft) => {
      draft.orderDeck = draft.orderDeck.filter((one) => !hand.includes(one));
      draft.market = draft.market.map((one) => (one && hand.includes(one) ? null : one));
      (draft.seats[0] as Seats).hand = [...hand];
      change?.(draft);
    });

  it('remolcar mueve una barca a una casilla vacía de una isla, sin recoger', () => {
    const state = withHand(['E21'], (draft) => put(draft, '1B0', 0, 0));
    const { state: next } = apply(state, 0, {
      type: 'USE',
      order: 'E21',
      die: '1B0',
      to: { island: 2, space: 1 },
    });
    expect(next.row[0]?.stacks[0]).toEqual([]);
    expect(next.row[2]?.stacks[1]).toEqual(['1B0']);
    expect(next.seats[1]?.ingredients.ALGAE).toBe(0);
    expect(next.seats[0]?.used).toEqual(['E21']);
    expect(
      rejection(next, 0, { type: 'USE', order: 'E21', die: '1B0', to: { island: 0, space: 0 } }),
    ).toBe('ALREADY_USED');
  });

  it('amarrar aparta cualquier dado colocado; amarrar elemento, solo un dado de elemento', () => {
    const state = withHand(['E05', 'E25'], (draft) => {
      put(draft, '1B0', 0, 0);
      put(draft, '1E0', 1, 1);
    });
    expect(rejection(state, 0, { type: 'USE', order: 'E25', die: '1B0' })).toBe('BAD_TARGET');
    const { state: element } = apply(state, 0, { type: 'USE', order: 'E25', die: '1E0' });
    expect(element.seats[1]?.aside).toContain('1E0');
    const { state: any } = apply(state, 0, { type: 'USE', order: 'E05', die: '1B0' });
    expect(any.row[0]?.stacks[0]).toEqual([]);
    expect(any.seats[1]?.aside).toContain('1B0');
  });

  it('quemar tapa una casilla vacía de isla', () => {
    const state = withHand(['E12'], (draft) => put(draft, '1B0', 0, 0));
    expect(rejection(state, 0, { type: 'USE', order: 'E12', to: { island: 0, space: 0 } })).toBe(
      'BAD_TARGET',
    );
    const { state: next, events } = apply(state, 0, {
      type: 'USE',
      order: 'E12',
      to: { island: 0, space: 1 },
    });
    expect(next.row[0]?.burned[1]).toBe(true);
    expect(events).toContainEqual({ type: 'SPACE_BURNED', island: 0, space: 1 });
  });

  it('doble jornada deja colocar dos dados en el turno', () => {
    const state = withHand(['E29'], (draft) => {
      draft.faces['0B0'] = 'NET';
      draft.faces['0B1'] = 'NET';
    });
    const { state: one } = apply(state, 0, { type: 'USE', order: 'E29' });
    const { state: two } = apply(one, 0, { type: 'PLACE', die: '0B0', target: island(0, 0) });
    expect(activeSeats(two)).toEqual([0]);
    const { state: three } = apply(two, 0, { type: 'PLACE', die: '0B1', target: island(0, 2) });
    expect(three.seats[0]?.ingredients.FISH).toBe(2);
    expect(activeSeats(three)).toEqual([1]);
  });

  it('girar un dado cambia su cara a la elegida', () => {
    const state = withHand(['E01'], (draft) => (draft.faces['0B0'] = 'NET'));
    const { state: next } = apply(state, 0, {
      type: 'USE',
      order: 'E01',
      die: '0B0',
      face: 'SAIL',
    });
    expect(next.faces['0B0']).toBe('SAIL');
    expect(rejection(state, 0, { type: 'USE', order: 'E01', die: '0B0', face: 'WATER' })).toBe(
      'BAD_CHOICE',
    );
  });
});

describe('subir, soltar y anidar aves', () => {
  it('una casilla de ave sube un ave del montón elegido; con cuatro a bordo hay que soltar una', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      draft.faces['0B0'] = 'SAIL';
      const one = draft.seats[0] as Seats;
      // Aves sin poder que actúe aquí: tres de las que dan perlas al final de la ronda.
      for (const bird of ['B02', 'B06', 'B08']) giveBird(draft, 0, bird);
      expect(one.aboard).toHaveLength(3);
    });
    const { state: board } = apply(state, 0, { type: 'PLACE', die: '0B0', target: island(0, 1) });
    expect(board.pending[0]).toEqual({ kind: 'BOARD_BIRD' });
    expect(rejection(board, 0, { type: 'RESOLVE', pearl: true })).toBe('BAD_CHOICE');
    const top = board.birdPiles.WINTER[0] as string;
    const { state: release } = apply(board, 0, { type: 'RESOLVE', season: 'WINTER' });
    expect(release.pending[0]).toEqual({ kind: 'RELEASE_BIRD' });
    expect(release.seats[0]?.aboard).toHaveLength(4);
    const { state: next } = apply(release, 0, { type: 'RESOLVE', bird: top });
    expect(next.seats[0]?.aboard).toHaveLength(3);
    expect(next.seats[0]?.free).toEqual([top]);
  });

  it('un ave suelta anida en una isla reclamada de su estación, una por isla', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      draft.birdPiles.WINTER = draft.birdPiles.WINTER.filter((one) => one !== 'B28');
      draft.birdPiles.SUMMER = draft.birdPiles.SUMMER.filter((one) => one !== 'B10');
      draft.islandDeck = draft.islandDeck.filter((one) => one !== 'I08');
      const one = draft.seats[0] as Seats;
      one.free = ['B28', 'B10'];
      one.claimed = ['I08'];
    });
    // I08 Isla Verde es de primavera e invierno.
    expect(rejection(state, 0, { type: 'NEST', bird: 'B10', island: 'I08' })).toBe(
      'NEST_NOT_ALLOWED',
    );
    const { state: next } = apply(state, 0, { type: 'NEST', bird: 'B28', island: 'I08' });
    expect(next.seats[0]?.nests).toEqual([{ bird: 'B28', island: 'I08' }]);
    expect(engine.getView(next, null).seats[0]?.score.birds).toBe(4);
  });
});

describe('los poderes de las aves (anexo 0.4, sección 5)', () => {
  it('B01: al obtener pescado, uno se cambia por perla, siempre (R10)', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      giveBird(draft, 0, 'B01');
      draft.faces['0B0'] = 'NET';
    });
    const { state: next } = apply(state, 0, { type: 'PLACE', die: '0B0', target: island(0, 0) });
    expect(next.seats[0]?.ingredients).toMatchObject({ FISH: 0, PEARL: 2 });
  });

  it('B02: al final de la ronda, una perla por cada ave de otoño a bordo', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      for (const bird of ['B02', 'B19', 'B22']) giveBird(draft, 0, bird);
      onlyDice(draft, ['0B0', null]);
      draft.faces['0B0'] = 'NET';
    });
    const { state: next } = apply(state, 0, { type: 'PLACE', die: '0B0', target: island(0, 0) });
    expect(next.round).toBe(2);
    expect(next.seats[0]?.ingredients.PEARL).toBe(3);
  });

  it('B03 y B12: al colocar en una casilla de primavera se puede quemar, y quemar da perla una vez (R4, R5)', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      giveBird(draft, 0, 'B03');
      giveBird(draft, 0, 'B12');
      draft.faces['0B0'] = 'NET';
      draft.faces['0B1'] = 'ANCHOR';
    });
    const { state: waiting } = apply(state, 0, {
      type: 'PLACE',
      die: '0B0',
      target: island(0, 0),
    });
    expect(waiting.pending).toEqual([{ kind: 'BURN' }]);
    const { state: skipped } = apply(waiting, 0, { type: 'RESOLVE', skip: true });
    expect(skipped.seats[0]?.ingredients.PEARL).toBe(1);
    const { state: burned } = apply(waiting, 0, { type: 'RESOLVE', island: 2, space: 0 });
    expect(burned.row[2]?.burned[0]).toBe(true);
    expect(burned.seats[0]?.ingredients.PEARL).toBe(2);
    // En una casilla de otoño no pasa nada.
    const { state: autumn } = apply(state, 0, {
      type: 'PLACE',
      die: '0B1',
      target: island(1, 1),
    });
    expect(autumn.pending).toEqual([]);
  });

  it('en una isla de dos estaciones cuenta la estación de la casilla al colocar (R1)', () => {
    // I01 Roca Gris: vela→pescado (otoño), vela→ave (primavera), red→sal (otoño).
    const state = edit(setup({ row: ['I01', 'I06', 'I03'] }), (draft) => {
      giveBird(draft, 0, 'B12');
      draft.faces['0B0'] = 'SAIL';
    });
    const { state: autumn } = apply(state, 0, {
      type: 'PLACE',
      die: '0B0',
      target: island(0, 0),
    });
    expect(autumn.pending).toEqual([]);
    const { state: spring } = apply(state, 0, {
      type: 'PLACE',
      die: '0B0',
      target: island(0, 1),
    });
    expect(spring.pending).toEqual([{ kind: 'BOARD_BIRD' }, { kind: 'BURN' }]);
  });

  it('B04: en una casilla de ave se puede tomar una perla en su lugar (R9)', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      giveBird(draft, 0, 'B04');
      draft.faces['0B0'] = 'SAIL';
    });
    const { state: waiting } = apply(state, 0, {
      type: 'PLACE',
      die: '0B0',
      target: island(0, 1),
    });
    const { state: next } = apply(waiting, 0, { type: 'RESOLVE', pearl: true });
    expect(next.seats[0]?.ingredients.PEARL).toBe(2);
    expect(next.seats[0]?.aboard).toHaveLength(1);
  });

  it('B16: una vez por turno, un dado de elemento de la reserva pasa a fuego (R6)', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      giveBird(draft, 0, 'B16');
      draft.faces['0E0'] = 'WATER';
      draft.faces['0E1'] = 'AIR';
    });
    expect(rejection(state, 0, { type: 'SET_FACE', bird: 'B16', die: '0B0' })).toBe(
      'BAD_TARGET',
    );
    const { state: next, events } = apply(state, 0, {
      type: 'SET_FACE',
      bird: 'B16',
      die: '0E0',
    });
    expect(next.faces['0E0']).toBe('FIRE');
    expect(types(events)).toEqual(['FACE_SET']);
    expect(activeSeats(next)).toEqual([0]);
    expect(rejection(next, 0, { type: 'SET_FACE', bird: 'B16', die: '0E1' })).toBe(
      'ALREADY_USED',
    );
    expect(rejection(state, 1, { type: 'SET_FACE', bird: 'B16', die: '1E0' })).toBe(
      'NOT_YOUR_TURN',
    );
  });

  it('B25: una barca en una casilla de primavera recoge uno más; un dado de elemento, no (R7, R8)', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      giveBird(draft, 0, 'B25');
      draft.faces['0B0'] = 'NET';
      draft.faces['0E0'] = 'WATER';
    });
    const { state: boat } = apply(state, 0, { type: 'PLACE', die: '0B0', target: island(0, 0) });
    expect(boat.seats[0]?.ingredients.FISH).toBe(2);
    const { state: element } = apply(state, 0, {
      type: 'PLACE',
      die: '0E0',
      target: island(0, 0),
    });
    expect(element.seats[0]?.ingredients.FISH).toBe(3);
  });

  it('B27 y B14: al colocar en el puerto, un ingrediente más a elegir y una quema opcional', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      giveBird(draft, 0, 'B27');
      giveBird(draft, 0, 'B14');
    });
    const { state: waiting } = apply(state, 0, {
      type: 'PLACE',
      die: '0B0',
      target: port('ANY_1'),
    });
    expect(waiting.pending).toEqual([
      { kind: 'CHOOSE_INGREDIENTS', mode: 'ONE' },
      { kind: 'CHOOSE_INGREDIENTS', mode: 'ONE' },
      { kind: 'BURN' },
    ]);
  });

  it('las casillas propias: perlas, ingredientes, puntos o mover una barca', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      for (const bird of ['B07', 'B20', 'B31']) giveBird(draft, 0, bird);
      put(draft, '1B0', 0, 0);
    });
    const bird = (id: string) => ({ kind: 'BIRD', bird: id });
    expect(rejection(state, 0, { type: 'PLACE', die: '0B0', target: bird('B07') })).toBe(
      'FACE_MISMATCH',
    );
    expect(
      apply(state, 0, { type: 'PLACE', die: '0E0', target: bird('B07') }).state.seats[0]
        ?.ingredients.PEARL,
    ).toBe(3);
    expect(
      apply(state, 0, { type: 'PLACE', die: '0B0', target: bird('B20') }).state.seats[0]
        ?.ingredients.FISH,
    ).toBe(3);
    expect(
      apply(state, 0, { type: 'PLACE', die: '0E0', target: bird('B31') }).state.seats[0]?.tokens,
    ).toBe(2);

    const mover = edit(state, (draft) => {
      (draft.seats[0] as Seats).aboard = [];
      giveBird(draft, 0, 'B17');
    });
    const { state: moving } = apply(mover, 0, {
      type: 'PLACE',
      die: '0E0',
      target: bird('B17'),
    });
    expect(moving.pending).toEqual([{ kind: 'MOVE_BOAT' }]);
    // A una casilla de otra figura (R14).
    const { state: moved } = apply(moving, 0, {
      type: 'RESOLVE',
      die: '1B0',
      to: { island: 1, space: 2 },
    });
    expect(moved.row[1]?.stacks[2]).toEqual(['1B0']);
  });

  it('B28 y B29: al reclamar una isla de dos estaciones cuentan las dos (R1)', () => {
    // I08 Isla Verde (primavera e invierno): la casilla 1 pide red.
    const state = edit(setup({ row: ['I08', 'I06', 'I03'] }), (draft) => {
      giveBird(draft, 0, 'B28');
      giveBird(draft, 0, 'B29');
      onlyDice(draft, ['0B0', null]);
      draft.faces['0B0'] = 'NET';
    });
    const { state: next, events } = apply(state, 0, {
      type: 'PLACE',
      die: '0B0',
      target: island(0, 1),
    });
    expect(events).toContainEqual({ type: 'ISLAND_CLAIMED', seat: 0, island: 'I08' });
    expect(next.seats[0]?.tokens).toBe(4);
  });

  it('B30 y B36: al final de la ronda se eligen perlas y grupos por puntos', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      giveBird(draft, 0, 'B30');
      giveBird(draft, 0, 'B36');
      onlyDice(draft, ['0B0', null]);
      draft.faces['0B0'] = 'SAIL';
      (draft.seats[0] as Seats).ingredients = { FISH: 3, SALT: 1, ALGAE: 0, PEARL: 3 };
    });
    // Forzar con perla no recoge: la ronda acaba y toca elegir.
    const { state: choosing } = apply(state, 0, {
      type: 'PLACE',
      die: '0B0',
      target: island(0, 0),
      force: 'PEARL',
    });
    expect(choosing.phase).toBe('ROUND_END');
    expect(activeSeats(choosing)).toEqual([0]);
    expect(rejection(choosing, 0, { type: 'ROUND_CHOICES', pearls: 3, set: null })).toBe(
      'CANNOT_AFFORD',
    );
    expect(
      rejection(choosing, 0, {
        type: 'ROUND_CHOICES',
        pearls: 0,
        set: { ingredient: 'SALT', count: 2 },
      }),
    ).toBe('CANNOT_AFFORD');
    const { state: next } = apply(choosing, 0, {
      type: 'ROUND_CHOICES',
      pearls: 2,
      set: { ingredient: 'FISH', count: 3 },
    });
    expect(next.seats[0]?.tokens).toBe(8);
    expect(next.seats[0]?.ingredients).toEqual({ FISH: 0, SALT: 1, ALGAE: 0, PEARL: 0 });
    expect(next.round).toBe(2);
  });

  it('B32 y B33: un punto al usar un encargo y al subir otra ave, no la propia (R3)', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      giveBird(draft, 0, 'B32');
      draft.orderDeck = draft.orderDeck.filter((one) => one !== 'E16');
      (draft.seats[0] as Seats).hand = ['E16'];
    });
    const { state: used } = apply(state, 0, { type: 'USE', order: 'E16', dice: ['0B0'] });
    expect(used.seats[0]?.tokens).toBe(1);

    const boarding = edit(setup({ row: ROW }), (draft) => {
      draft.faces['0B0'] = 'SAIL';
      draft.birdPiles.WINTER = [
        'B33',
        ...draft.birdPiles.WINTER.filter((one) => one !== 'B33'),
      ];
    });
    const { state: waiting } = apply(boarding, 0, {
      type: 'PLACE',
      die: '0B0',
      target: island(0, 1),
    });
    const { state: self } = apply(waiting, 0, { type: 'RESOLVE', season: 'WINTER' });
    expect(self.seats[0]?.tokens).toBe(0);
    const second = edit(self, (draft) => {
      draft.turn = null;
      draft.turn = {
        seat: 0,
        placementsLeft: 1,
        placed: 0,
        fulfilled: false,
        used: false,
        facesSet: [],
      };
      draft.faces['0B1'] = 'SAIL';
    });
    const { state: again } = apply(second, 0, {
      type: 'PLACE',
      die: '0B1',
      target: island(1, 0),
    });
    const { state: other } = apply(again, 0, { type: 'RESOLVE', season: 'SPRING' });
    expect(other.seats[0]?.tokens).toBe(1);
  });
});

describe('el fin de ronda (B6)', () => {
  it('quien domina una isla se la queda; con empate o más elemento, se descarta', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      put(draft, '0B1', 0, 0);
      put(draft, '1B1', 1, 1);
      put(draft, '0B2', 1, 2);
      put(draft, '1E1', 2, 1);
      put(draft, '0B3', 2, 2);
      const [zero, one] = draft.seats as [Seats, Seats];
      zero.aside = zero.pool.filter((die) => die !== '0B0');
      zero.pool = ['0B0'];
      one.aside = one.pool.filter((die) => die !== '1B0');
      one.pool = ['1B0'];
      draft.faces['0B0'] = 'NET';
    });
    const { state: mid } = apply(state, 0, { type: 'PLACE', die: '0B0', target: island(0, 2) });
    const { state: next, events } = apply(mid, 1, {
      type: 'PLACE',
      die: '1B0',
      target: port('ANY_1'),
    });
    const { state: after, events: more } = apply(next, 1, {
      type: 'RESOLVE',
      ingredients: ['FISH'],
    });
    const all = [...events, ...more];
    expect(all).toContainEqual({ type: 'ISLAND_CLAIMED', seat: 0, island: 'I07' });
    expect(all).toContainEqual({ type: 'ISLAND_DISCARDED', island: 'I06' });
    expect(all).toContainEqual({ type: 'ISLAND_DISCARDED', island: 'I03' });
    expect(after.seats[0]?.claimed).toEqual(['I07']);
    expect(after.round).toBe(2);
    expect(after.portSide).toBe('LOW');
    expect(after.firstSeat).toBe(1);
    expect(after.seats.map((one) => one.pool.length)).toEqual([6, 6]);
    expect(after.row.every((slot) => slot.burned.every((one) => !one))).toBe(true);
  });

  it('con 2 jugadores la partida dura 4 rondas y termina cuando no hay islas para otra fila (B1)', () => {
    const record = playGame(2, 'cuatro-rondas', ['GREEDY', 'GREEDY']);
    expect(record?.rounds).toBe(4);
    expect(record?.winners.length).toBeGreaterThan(0);
  });
});

describe('la puntuación final (B3, MA14)', () => {
  it('cuenta islas, encargos, aves, fichas y un punto por cada 3 sobrantes', () => {
    const state = edit(setup({ row: ROW }), (draft) => {
      draft.islandDeck = draft.islandDeck.filter((one) => !['I09', 'I10'].includes(one));
      draft.orderDeck = draft.orderDeck.filter((one) => one !== 'E01');
      const one = draft.seats[0] as Seats;
      one.claimed = ['I09', 'I10'];
      giveBird(draft, 0, 'B33');
      one.hand = ['E01'];
      one.tokens = 2;
      one.ingredients = { FISH: 3, SALT: 1, ALGAE: 0, PEARL: 1 };
      draft.islandDeck = [];
      onlyDice(draft, ['0B0', null]);
    });
    const { state: next } = apply(state, 0, { type: 'PLACE', die: '0B0', target: port('ANY_2') });
    const { state: done } = apply(next, 0, { type: 'RESOLVE', season: 'SUMMER' });
    expect(done.phase).toBe('FINISHED');
    // I09 7 + I10 7; E01 3; el ave de invierno anida (3) y la de verano en I10 (3);
    // 2 fichas y 1 del Pelícano al subir otra; 5 sobrantes dan 1 punto.
    expect(done.scores?.[0]).toEqual({
      islands: 14,
      orders: 3,
      birds: 6,
      tokens: 3,
      leftovers: 1,
      total: 27,
    });
    expect(rejection(done, 0, { type: 'END_TURN' })).toBe('GAME_ALREADY_FINISHED');
  });
});

describe('las retiradas (MA13)', () => {
  it('con 2 jugadores gana quien queda', () => {
    const { state: next } = engine.retireSeat(setup({ row: ROW }), 0, 'RESIGNATION');
    expect(engine.getStatus(next)).toMatchObject({
      finished: true,
      results: [
        { seat: 0, outcome: 'LOSS' },
        { seat: 1, outcome: 'WIN' },
      ],
    });
  });

  it('con 3, sus barcas salen de las islas y la partida sigue sin su asiento', () => {
    const state = edit(setup({ players: 3, row: ['I07', 'I06', 'I08', 'I03'] }), (draft) => {
      put(draft, '0B1', 0, 0);
      put(draft, '0E1', 1, 1);
    });
    const { state: next, events } = engine.retireSeat(state, 0, 'RESIGNATION');
    expect(types(events)).toEqual(['SEAT_RETIRED']);
    expect(next.row[0]?.stacks[0]).toEqual([]);
    expect(next.row[1]?.stacks[1]).toEqual(['0E1']);
    expect(activeSeats(next)).toEqual([1]);
    expect(engine.restoreState(JSON.parse(JSON.stringify(next))).ok).toBe(true);
  });
});

describe('el estado guardado (MA16)', () => {
  it('rechaza un snapshot con un dado repetido, una carta que no existe o un dado en una casilla quemada', () => {
    const state = setup({ row: ROW });
    const repeated = JSON.parse(JSON.stringify(state)) as TidesState;
    repeated.seats[1]?.pool.push('0B0');
    expect(engine.restoreState(repeated)).toEqual({ ok: false, code: 'INVALID_GAME_STATE' });
    const unknown = JSON.parse(JSON.stringify(state)) as TidesState;
    unknown.market[0] = 'E99';
    expect(engine.restoreState(unknown)).toEqual({ ok: false, code: 'INVALID_GAME_STATE' });
    const burned = JSON.parse(JSON.stringify(state)) as TidesState;
    const die = burned.seats[0]?.pool.shift() as string;
    burned.row[0]?.stacks[0]?.push(die);
    (burned.row[0] as TidesState['row'][number]).burned[0] = true;
    expect(engine.restoreState(burned)).toEqual({ ok: false, code: 'INVALID_GAME_STATE' });
    // Un estado de la 1.0.0 no es de esta versión.
    const old = JSON.parse(JSON.stringify(state)) as Record<string, unknown>;
    old.row = state.row.map((slot) => ({ id: slot.id, stacks: slot.stacks, shoals: slot.burned }));
    expect(engine.restoreState(old)).toEqual({ ok: false, code: 'INVALID_GAME_STATE' });
  });

  it('una acción desconocida o mal formada se rechaza sin cambiar nada', () => {
    const state = setup({ row: ROW });
    const copy = JSON.parse(JSON.stringify(state)) as TidesState;
    expect(rejection(state, 0, { type: 'OTRA_COSA' })).toBe('MALFORMED_ACTION');
    expect(rejection(state, 0, { type: 'PLACE', die: 7 })).toBe('MALFORMED_ACTION');
    expect(rejection(state, 0, { type: 'ROUND_CHOICES', pearls: 0, set: null })).toBe(
      'WRONG_PHASE',
    );
    expect(state).toEqual(copy);
  });
});

describe('partidas completas y equilibrio (MA4 y MA18)', () => {
  it('siempre hay una jugada válida y las partidas de 2, 3 y 4 terminan', () => {
    for (const players of [2, 3, 4]) {
      let state = engine.createInitialState({
        playerCount: players,
        seed: `l${players}`,
        settings: {},
      });
      for (let step = 0; step < 4000 && !engine.getStatus(state).finished; step += 1) {
        const seat = activeSeats(state)[0] as Seat;
        const legal = legalActions(state, seat);
        expect(legal.length).toBeGreaterThan(0);
        state = apply(state, seat, legal[(step * 7) % legal.length]).state;
      }
      expect(engine.getStatus(state).finished).toBe(true);
    }
  });

  it('con jugadores automáticos voraces, las partidas terminan en 4 rondas con un ganador razonable', () => {
    const report = simulate({ games: 6, playerCount: 3, seed: 'equilibrio' });
    expect(report.unfinished).toBe(0);
    expect(report.rounds).toBe(4);
    expect(report.winner.mean).toBeGreaterThan(30);
    expect(report.winner.mean).toBeLessThan(90);
  });
});
