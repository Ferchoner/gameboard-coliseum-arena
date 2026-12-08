/**
 * Mareas 2.0.0: las jugadas posibles de un asiento en un estado. Sirve a las
 * pruebas, a la comprobación común y a la simulación de equilibrio; la
 * plataforma no lo usa. Genera candidatas a partir del estado y se queda con
 * las que el motor acepta, así que nunca devuelve una jugada que no valga.
 */
import type { Seat } from '../../contract.js';
import { SEASONS } from './catalog.js';
import { tidesV2Engine } from './engine.js';
import {
  BASICS,
  birdCard,
  birdSpaceKind,
  boatsOnIslands,
  canTradeSet,
  cheapestPayment,
  dieKind,
  emptyIslandSpaces,
  facesFor,
  islandCard,
  orderCard,
  pearlsForPoints,
  placedDice,
  PORT_SPACES,
  seatOf,
  SET_POINTS,
  type TidesState,
} from './rules.js';
import type { TidesAction, TidesBasic } from './types.js';

/** Las colocaciones con sentido: cada dado distinto (tipo y cara) en cada sitio. */
function placements(state: TidesState, seat: Seat): TidesAction[] {
  const one = seatOf(state, seat);
  const seen = new Set<string>();
  const dice = one.pool.filter((die) => {
    const key = `${die.includes('B') ? 'B' : 'W'}${state.faces[die]}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const actions: TidesAction[] = [];
  for (const die of dice) {
    for (const [island, slot] of state.row.entries()) {
      for (const [space, card] of islandCard(slot.id).spaces.entries()) {
        const target = { kind: 'ISLAND', island, space } as const;
        actions.push({ type: 'PLACE', die, target });
        if (die.includes('B') && state.faces[die] !== card.figure) {
          if (card.reward !== 'BIRD')
            actions.push({ type: 'PLACE', die, target, force: card.reward });
          actions.push({ type: 'PLACE', die, target, force: 'PEARL' });
        }
      }
    }
    for (const space of PORT_SPACES)
      actions.push({ type: 'PLACE', die, target: { kind: 'PORT', space } });
    for (const entry of one.aboard) {
      if (birdSpaceKind(entry.bird) !== undefined) {
        actions.push({ type: 'PLACE', die, target: { kind: 'BIRD', bird: entry.bird } });
      }
    }
  }
  return actions;
}

function uses(state: TidesState, seat: Seat): TidesAction[] {
  const one = seatOf(state, seat);
  const actions: TidesAction[] = [];
  const open = emptyIslandSpaces(state);
  const boats = boatsOnIslands(state).map(({ die }) => die);
  for (const order of one.hand) {
    switch (orderCard(order).use) {
      case 'TURN_DIE':
        for (const die of one.pool) {
          for (const face of facesFor(die)) actions.push({ type: 'USE', order, die, face });
        }
        break;
      case 'REROLL':
        if (one.pool.length > 0) actions.push({ type: 'USE', order, dice: [...one.pool] });
        for (const die of one.pool.slice(0, 2)) actions.push({ type: 'USE', order, dice: [die] });
        break;
      case 'DOUBLE_SHIFT':
        actions.push({ type: 'USE', order });
        break;
      case 'TOW':
        for (const die of boats) {
          for (const to of open.slice(0, 6)) actions.push({ type: 'USE', order, die, to });
        }
        break;
      case 'CROSS':
        for (const [index, a] of boats.entries()) {
          for (const b of boats.slice(index + 1))
            actions.push({ type: 'USE', order, dice: [a, b] });
        }
        break;
      case 'MOOR':
        for (const die of placedDice(state)) actions.push({ type: 'USE', order, die });
        break;
      case 'MOOR_ELEMENT':
        for (const die of placedDice(state)) {
          if (dieKind(die) === 'ELEMENT') actions.push({ type: 'USE', order, die });
        }
        break;
      case 'BURN':
        for (const to of open) actions.push({ type: 'USE', order, to });
        break;
      case 'RETURN_BOAT':
        for (const die of placedDice(state)) actions.push({ type: 'USE', order, die });
        break;
    }
  }
  return actions;
}

/** Cambiar la cara de un dado de elemento con un ave `SET_ELEMENT`. */
function faceSets(state: TidesState, seat: Seat): TidesAction[] {
  const one = seatOf(state, seat);
  const actions: TidesAction[] = [];
  for (const entry of one.aboard) {
    const { power } = birdCard(entry.bird);
    if (power.kind !== 'SET_ELEMENT' || state.turn?.facesSet.includes(entry.bird)) continue;
    for (const die of one.pool) {
      if (dieKind(die) === 'ELEMENT' && state.faces[die] !== power.face) {
        actions.push({ type: 'SET_FACE', bird: entry.bird, die });
      }
    }
  }
  return actions;
}

/** Hasta tres ingredientes para cambiar por perlas, sin repetir combinaciones. */
function toPearls(state: TidesState, seat: Seat, upTo: number): TidesBasic[][] {
  const have = seatOf(state, seat).ingredients;
  const lists: TidesBasic[][] = [[]];
  const grow = (list: TidesBasic[], from: number) => {
    if (list.length >= upTo) return;
    for (const [index, basic] of BASICS.entries()) {
      if (index < from) continue;
      const next = [...list, basic];
      if (next.filter((one) => one === basic).length > have[basic]) continue;
      lists.push(next);
      grow(next, index);
    }
  };
  grow([], 0);
  return lists;
}

function resolutions(state: TidesState, seat: Seat): TidesAction[] {
  const head = state.pending[0];
  const one = seatOf(state, seat);
  if (!head) return [];
  switch (head.kind) {
    case 'BOARD_BIRD':
      return [
        ...SEASONS.map((season): TidesAction => ({ type: 'RESOLVE', season })),
        { type: 'RESOLVE', pearl: true },
      ];
    case 'RELEASE_BIRD':
      return one.aboard.map((entry) => ({ type: 'RESOLVE', bird: entry.bird }));
    case 'CHOOSE_INGREDIENTS':
      return BASICS.map((basic) => ({ type: 'RESOLVE', ingredients: [basic] }));
    case 'TO_PEARLS':
      return toPearls(state, seat, head.upTo).map((give) => ({ type: 'RESOLVE', give }));
    case 'BURN':
      return [
        ...emptyIslandSpaces(state).map((at): TidesAction => ({ type: 'RESOLVE', ...at })),
        { type: 'RESOLVE', skip: true },
      ];
    case 'BURN_ISLAND':
      return state.row.map((_, island): TidesAction => ({ type: 'RESOLVE', island }));
    case 'MOVE_BOAT': {
      const open = emptyIslandSpaces(state);
      return boatsOnIslands(state).flatMap(({ die }) =>
        open.map((to): TidesAction => ({ type: 'RESOLVE', die, to })),
      );
    }
    case 'PROMISE': {
      const choices = [head.revealed, ...state.market].flatMap((order) =>
        order ? [{ type: 'RESOLVE', order } as TidesAction] : [],
      );
      return head.optional ? [...choices, { type: 'RESOLVE', skip: true }] : choices;
    }
  }
}

function fulfilments(state: TidesState, seat: Seat): TidesAction[] {
  const one = seatOf(state, seat);
  return [...state.market, ...one.promised].flatMap((order) => {
    if (!order) return [];
    const payment = cheapestPayment(one.ingredients, orderCard(order));
    return payment ? [{ type: 'FULFIL', order, payment } as TidesAction] : [];
  });
}

/** Todas las candidatas, válidas o no, para un asiento. */
export function candidateActions(state: TidesState, seat: Seat): TidesAction[] {
  if (state.phase === 'ROUND_END') {
    const choosing = state.roundChoices.includes(seat);
    const most = choosing ? pearlsForPoints(state, seat) : 0;
    const sets: ({ ingredient: TidesBasic; count: number } | null)[] = [null];
    if (choosing && canTradeSet(state, seat)) {
      for (const ingredient of BASICS) {
        for (const count of Object.keys(SET_POINTS).map(Number)) sets.push({ ingredient, count });
      }
    }
    return Array.from({ length: most + 1 }, (_, pearls) =>
      sets.map((set): TidesAction => ({ type: 'ROUND_CHOICES', pearls, set })),
    ).flat();
  }
  if (state.phase !== 'TURNS') return [];
  if (state.pending.length > 0) return resolutions(state, seat);
  const one = seatOf(state, seat);
  return [
    ...placements(state, seat),
    ...fulfilments(state, seat),
    ...uses(state, seat),
    ...faceSets(state, seat),
    ...one.free.flatMap((bird) =>
      one.claimed.map((island): TidesAction => ({ type: 'NEST', bird, island })),
    ),
    { type: 'END_TURN' },
  ];
}

/** Las jugadas que el motor acepta ahora, con la jugada normalizada que devuelve. */
export function legalActions(state: TidesState, seat: Seat): TidesAction[] {
  return candidateActions(state, seat).filter(
    (action) => tidesV2Engine.applyAction(state, seat, action).ok,
  );
}
