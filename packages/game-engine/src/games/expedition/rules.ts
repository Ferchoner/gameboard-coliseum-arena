/**
 * Expedición 1.0.0: el estado y las reglas (ADR-024, EX5 a EX15; anexo 0.1).
 */
import type { Seat } from '../../contract.js';
import { type RandomState, shuffle } from '../../random.js';
import {
  advanceOf,
  BASICS,
  CARD_INFO,
  FINISH,
  findAt,
  FIRST_REFUGE,
  HAND_SIZE,
  MAX_PROVISIONS,
  SECOND_REFUGE,
  typeOf,
} from './catalog.js';
import type {
  ExpeditionAction,
  ExpeditionBasic,
  ExpeditionCardType,
  ExpeditionEvent,
  ExpeditionPending,
  ExpeditionRejectionReason,
  ExpeditionRoute,
  ExpeditionScoreView,
  ExpeditionSeal,
  ExpeditionSegment,
} from './types.js';

export interface ExpeditionSeatState {
  /** El mazo; la carta de arriba es la primera. */
  deck: string[];
  hand: string[];
  discard: string[];
  /** La casilla de cada explorador, por índice de ruta. */
  positions: number[];
  provisions: number;
  seals: ExpeditionSeal[];
  retired: boolean;
}

export interface ExpeditionTurn {
  seat: Seat;
  energy: number;
  /** Senda abierta: cada compra cuesta 1 menos este turno. */
  discount: boolean;
  /** Las cartas jugadas este turno, en orden. */
  played: string[];
  /** La última carta jugada y cómo, para Eco. */
  last: { type: ExpeditionCardType; mode: 'EFFECT' | 'ENERGY' } | null;
  /** Las cartas que se miran con Remanso. */
  looking: string[];
}

export interface ExpeditionState {
  playerCount: number;
  random: RandomState;
  phase: 'TURNS' | 'FINISHED';
  /** Las tres rutas de la partida. */
  routes: ExpeditionRoute[];
  /** Los nueve tramos: los de la ruta `r` están en `3r`, `3r + 1` y `3r + 2`. */
  segments: ExpeditionSegment[];
  /** El mazo de cada ruta, por índice de ruta; la de arriba es la primera. */
  routeDecks: string[][];
  /** Los seis huecos de ruta del mercado: los de la ruta `r` son `2r` y `2r + 1`. */
  market: (string | null)[];
  /** Los montones básicos; se compra la primera. */
  basics: Record<ExpeditionBasic, string[]>;
  /** Los sellos que quedan, de más a menos valor. */
  routeSeals: number[][];
  crossingSeals: number[];
  summitSeals: number[];
  seats: ExpeditionSeatState[];
  turn: ExpeditionTurn | null;
  /** Las decisiones pendientes; se resuelve la primera. */
  pending: ExpeditionPending[];
  lastRound: boolean;
  scores: ExpeditionScoreView[] | null;
  winners: Seat[];
}

export type Outcome =
  { ok: true; action: ExpeditionAction } | { ok: false; reason: ExpeditionRejectionReason };

export const reject = (reason: ExpeditionRejectionReason): Outcome => ({ ok: false, reason });

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export const MARKET_ROUTE_SLOTS = 6;
/** Los huecos 6, 7 y 8 del mercado son los montones básicos, en este orden. */
export const basicOfSlot = (slot: number): ExpeditionBasic | null =>
  slot >= MARKET_ROUTE_SLOTS ? (BASICS[slot - MARKET_ROUTE_SLOTS] ?? null) : null;

export const seatsOf = (playerCount: number): Seat[] =>
  Array.from({ length: playerCount }, (_, seat) => seat);

export const seatOf = (state: ExpeditionState, seat: Seat): ExpeditionSeatState =>
  state.seats[seat] as ExpeditionSeatState;

export const inPlay = (state: ExpeditionState): Seat[] =>
  seatsOf(state.playerCount).filter((seat) => !seatOf(state, seat).retired);

export const cardType = (id: string): ExpeditionCardType => typeOf(id) as ExpeditionCardType;

export const routeIndex = (state: ExpeditionState, route: ExpeditionRoute) =>
  state.routes.indexOf(route);

/** Todas las cartas de un jugador: mazo, mano, descarte, y lo jugado y mirado si es su turno. */
export function ownedCards(state: ExpeditionState, seat: Seat): string[] {
  const one = seatOf(state, seat);
  const turn = state.turn?.seat === seat ? state.turn : null;
  return [
    ...one.deck,
    ...one.hand,
    ...one.discard,
    ...(turn?.played ?? []),
    ...(turn?.looking ?? []),
  ];
}

// --- Robar --------------------------------------------------------------------

/** Roba una carta; si el mazo está vacío, baraja antes el descarte. */
export function drawOne(
  draft: ExpeditionState,
  seat: Seat,
  events: ExpeditionEvent[],
): string | null {
  const one = seatOf(draft, seat);
  if (one.deck.length === 0) {
    if (one.discard.length === 0) return null;
    const shuffled = shuffle(one.discard, draft.random);
    draft.random = shuffled.state;
    one.deck = shuffled.items;
    one.discard = [];
    events.push({ type: 'DECK_SHUFFLED', seat });
  }
  return one.deck.shift() ?? null;
}

export function draw(
  draft: ExpeditionState,
  seat: Seat,
  count: number,
  events: ExpeditionEvent[],
): string[] {
  const drawn: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const card = drawOne(draft, seat, events);
    if (card === null) break;
    seatOf(draft, seat).hand.push(card);
    drawn.push(card);
  }
  if (drawn.length > 0) events.push({ type: 'CARDS_DRAWN', seat, count: drawn.length });
  return drawn;
}

// --- Recursos -----------------------------------------------------------------

export function gainEnergy(draft: ExpeditionState, amount: number, events: ExpeditionEvent[]) {
  const turn = draft.turn;
  if (!turn || amount <= 0) return;
  turn.energy += amount;
  events.push({ type: 'ENERGY_GAINED', seat: turn.seat, amount });
}

export function gainProvisions(
  draft: ExpeditionState,
  seat: Seat,
  amount: number,
  events: ExpeditionEvent[],
) {
  const one = seatOf(draft, seat);
  const next = Math.min(MAX_PROVISIONS, one.provisions + amount);
  if (next === one.provisions) return;
  one.provisions = next;
  events.push({ type: 'PROVISIONS_CHANGED', seat, provisions: next });
}

// --- Mover --------------------------------------------------------------------

/**
 * Avanza un explorador. Recibe los hallazgos de cada casilla que pasa y de
 * la que cae; con `double`, el de la casilla donde cae, dos veces (Liana).
 */
export function advance(
  draft: ExpeditionState,
  seat: Seat,
  route: number,
  steps: number,
  events: ExpeditionEvent[],
  options: { finds?: boolean; double?: boolean } = {},
): { from: number; to: number } {
  const one = seatOf(draft, seat);
  const from = one.positions[route] as number;
  let position = from;
  const finds: { position: number; times: number }[] = [];
  for (let step = 0; step < steps && position < FINISH; step += 1) {
    position += 1;
    const landing = step === steps - 1 || position === FINISH;
    finds.push({ position, times: landing && options.double ? 2 : 1 });
  }
  if (position === from) return { from, to: from };
  one.positions[route] = position;
  events.push({ type: 'EXPLORER_MOVED', seat, route, from, to: position });
  if (options.finds !== false) {
    const segments = draft.segments.slice(route * 3, route * 3 + 3);
    for (const entry of finds) {
      const find = findAt(segments, entry.position);
      if (!find) continue;
      for (let time = 0; time < entry.times; time += 1) {
        events.push({ type: 'FIND_TAKEN', seat, route, find });
        if (find === 'BACKPACK') gainProvisions(draft, seat, 1, events);
        else if (find === 'CARD') draw(draft, seat, 1, events);
        else draft.pending.push(routeChoice('BOOT', 1));
      }
    }
  }
  return { from, to: position };
}

export function routeChoice(
  source: ExpeditionCardType | 'BOOT',
  steps: number,
  extra: { move?: 'ADVANCE' | 'TUNNEL'; double?: boolean } = {},
): ExpeditionPending {
  return {
    kind: 'ROUTE',
    source,
    move: extra.move ?? 'ADVANCE',
    steps,
    double: extra.double ?? false,
    options: [],
  };
}

/** Las rutas que se pueden elegir en una decisión de ruta, según su origen. */
function routeOptions(
  draft: ExpeditionState,
  seat: Seat,
  pending: Extract<ExpeditionPending, { kind: 'ROUTE' }>,
): number[] {
  const positions = seatOf(draft, seat).positions;
  const all = positions.map((_, index) => index);
  if (pending.move === 'TUNNEL')
    return all.filter((index) => (positions[index] as number) < SECOND_REFUGE);
  const open = all.filter((index) => (positions[index] as number) < FINISH);
  if (pending.source === 'LOW_TIDE') {
    const coast = routeIndex(draft, 'COAST');
    return open.filter((index) => index !== coast);
  }
  if (pending.source === 'CURRENT') {
    const lowest = Math.min(...open.map((index) => positions[index] as number));
    return open.filter((index) => positions[index] === lowest);
  }
  return open;
}

// --- Decisiones pendientes ----------------------------------------------------

/**
 * Prepara la primera decisión pendiente: calcula sus opciones, quita las que
 * ya no tienen nada que decidir y resuelve sola la que tiene una sola
 * opción. Así nadie tiene que pulsar en balde.
 */
export function settlePending(draft: ExpeditionState, events: ExpeditionEvent[]) {
  const turn = draft.turn;
  for (let guard = 0; guard < 100 && turn; guard += 1) {
    const head = draft.pending[0];
    if (!head) return;
    const one = seatOf(draft, turn.seat);
    switch (head.kind) {
      case 'ROUTE': {
        const options = routeOptions(draft, turn.seat, head);
        if (options.length === 0) {
          draft.pending.shift();
          continue;
        }
        if (options.length === 1) {
          draft.pending.shift();
          applyRoute(draft, turn.seat, head, options[0] as number, events);
          continue;
        }
        draft.pending[0] = { ...head, options };
        return;
      }
      case 'RIVAL': {
        const options = inPlay(draft).filter((seat) => seat !== turn.seat);
        if (options.length <= 1) {
          draft.pending.shift();
          if (options.length === 1) rowRival(draft, options[0] as Seat, events);
          continue;
        }
        draft.pending[0] = { ...head, options };
        return;
      }
      case 'DISCARD': {
        if (one.hand.length === 0) {
          draft.pending.shift();
          continue;
        }
        if (head.count !== null && one.hand.length <= head.count) {
          draft.pending.shift();
          discardFromHand(draft, turn.seat, [...one.hand], events);
          continue;
        }
        return;
      }
      case 'TOP': {
        if (one.hand.length === 0) {
          draft.pending.shift();
          continue;
        }
        if (one.hand.length === 1) {
          draft.pending.shift();
          toTop(draft, turn.seat, one.hand[0] as string, events);
          continue;
        }
        return;
      }
      case 'LOOK': {
        if (turn.looking.length <= 1) {
          draft.pending.shift();
          one.hand.push(...turn.looking);
          if (turn.looking.length > 0) {
            events.push({ type: 'CARDS_DRAWN', seat: turn.seat, count: 1 });
          }
          turn.looking = [];
          continue;
        }
        draft.pending[0] = { kind: 'LOOK', count: turn.looking.length };
        return;
      }
      case 'ASH': {
        const inHand = one.hand.some((card) => cardType(card) === 'REST');
        const inDiscard = one.discard.some((card) => cardType(card) === 'REST');
        if (!inHand || !inDiscard) {
          draft.pending.shift();
          if (inHand) removeRest(draft, turn.seat, 'HAND', events);
          else if (inDiscard) removeRest(draft, turn.seat, 'DISCARD', events);
          continue;
        }
        return;
      }
      case 'RIVAL_DISCARD': {
        const seats = head.seats.filter(
          (seat) => !seatOf(draft, seat).retired && seatOf(draft, seat).hand.length > 0,
        );
        if (seats.length === 0) {
          draft.pending.shift();
          continue;
        }
        draft.pending[0] = { kind: 'RIVAL_DISCARD', seats };
        return;
      }
    }
  }
}

export function applyRoute(
  draft: ExpeditionState,
  seat: Seat,
  pending: Extract<ExpeditionPending, { kind: 'ROUTE' }>,
  route: number,
  events: ExpeditionEvent[],
) {
  if (pending.move === 'TUNNEL') {
    const one = seatOf(draft, seat);
    const from = one.positions[route] as number;
    const to = from < FIRST_REFUGE ? FIRST_REFUGE : SECOND_REFUGE;
    one.positions[route] = to;
    events.push({ type: 'EXPLORER_MOVED', seat, route, from, to });
    return;
  }
  advance(draft, seat, route, pending.steps, events, { double: pending.double });
}

/** Remo compartido: el rival avanza 1 en la ruta de la costa, sin hallazgos. */
export function rowRival(draft: ExpeditionState, rival: Seat, events: ExpeditionEvent[]) {
  const coast = routeIndex(draft, 'COAST');
  if (coast >= 0) advance(draft, rival, coast, 1, events, { finds: false });
}

export function discardFromHand(
  draft: ExpeditionState,
  seat: Seat,
  cards: readonly string[],
  events: ExpeditionEvent[],
) {
  const one = seatOf(draft, seat);
  for (const card of cards) {
    one.hand = one.hand.filter((other) => other !== card);
    one.discard.push(card);
    events.push({ type: 'CARD_DISCARDED', seat, card: cardType(card) });
  }
}

export function toTop(draft: ExpeditionState, seat: Seat, card: string, events: ExpeditionEvent[]) {
  const one = seatOf(draft, seat);
  one.hand = one.hand.filter((other) => other !== card);
  one.deck.unshift(card);
  events.push({ type: 'CARD_TO_DECK', seat });
}

export function removeRest(
  draft: ExpeditionState,
  seat: Seat,
  from: 'HAND' | 'DISCARD',
  events: ExpeditionEvent[],
) {
  const one = seatOf(draft, seat);
  const pile = from === 'HAND' ? one.hand : one.discard;
  const index = pile.findIndex((card) => cardType(card) === 'REST');
  if (index < 0) return;
  pile.splice(index, 1);
  events.push({ type: 'CARD_REMOVED', seat, card: 'REST' });
}

// --- Efectos de las cartas ----------------------------------------------------

/**
 * Aplica el efecto de una carta jugada por su efecto (anexo, secciones 4 y
 * 5). Las elecciones quedan como decisiones pendientes.
 */
export function applyEffect(
  draft: ExpeditionState,
  seat: Seat,
  type: ExpeditionCardType,
  events: ExpeditionEvent[],
) {
  const turn = draft.turn as ExpeditionTurn;
  const one = seatOf(draft, seat);
  const own = CARD_INFO[type].route;
  const steps = advanceOf(type);
  if (steps !== null && own) {
    advance(draft, seat, routeIndex(draft, own), steps, events);
    return;
  }
  const moveOn = (route: ExpeditionRoute, count: number) => {
    const index = routeIndex(draft, route);
    return index >= 0 ? advance(draft, seat, index, count, events) : { from: 0, to: 0 };
  };
  switch (type) {
    case 'REST':
      return;
    case 'CANTEEN':
      gainEnergy(draft, 1, events);
      gainProvisions(draft, seat, 1, events);
      return;
    case 'BINOCULARS':
      draw(draft, seat, 2, events);
      draft.pending.push({ kind: 'DISCARD', count: 2 });
      return;
    case 'SHORTCUT':
      draft.pending.push(routeChoice('SHORTCUT', 1));
      return;
    case 'LOW_TIDE':
      moveOn('COAST', 1);
      draft.pending.push(routeChoice('LOW_TIDE', 1));
      return;
    case 'BOTTLE': {
      draw(draft, seat, 1, events);
      if (one.hand.some((card) => CARD_INFO[cardType(card)].route === 'COAST')) {
        draw(draft, seat, 1, events);
      }
      return;
    }
    case 'SHELLFISH':
      gainEnergy(
        draft,
        one.positions.filter((position) => position >= FIRST_REFUGE).length,
        events,
      );
      return;
    case 'SHARED_OAR':
      moveOn('COAST', 2);
      draft.pending.push({ kind: 'RIVAL', options: [] });
      return;
    case 'VINE':
      draft.pending.push(routeChoice('VINE', 1, { double: true }));
      return;
    case 'MACHETE':
      draw(draft, seat, 2, events);
      draft.pending.push({ kind: 'TOP' });
      return;
    case 'WILD_FRUIT': {
      const rivals = inPlay(draft);
      const leading = one.positions.filter((position, route) =>
        rivals.every((other) => (seatOf(draft, other).positions[route] as number) <= position),
      ).length;
      gainProvisions(draft, seat, leading, events);
      return;
    }
    case 'OPEN_TRAIL':
      turn.discount = true;
      return;
    case 'FORCED_CLIMB': {
      const { from, to } = moveOn('VOLCANO', 2);
      const crossed = [FIRST_REFUGE, SECOND_REFUGE].some((refuge) => from < refuge && to >= refuge);
      if (crossed) draft.pending.push(routeChoice('FORCED_CLIMB', 1));
      return;
    }
    case 'FUMAROLE':
      draw(draft, seat, 2, events);
      draft.pending.push({ kind: 'DISCARD', count: null });
      return;
    case 'GEYSER':
      gainEnergy(draft, Math.min(4, turn.played.length - 1), events);
      return;
    case 'ASH':
      gainEnergy(draft, 1, events);
      draft.pending.push({ kind: 'ASH' });
      return;
    case 'CURRENT':
      draft.pending.push(routeChoice('CURRENT', 2));
      return;
    case 'BACKWATER': {
      for (let index = 0; index < 3; index += 1) {
        const card = drawOne(draft, seat, events);
        if (card === null) break;
        turn.looking.push(card);
      }
      draft.pending.push({ kind: 'LOOK', count: turn.looking.length });
      return;
    }
    case 'RIVER_FISHING':
      gainEnergy(draft, 2, events);
      if (one.provisions <= 2) gainProvisions(draft, seat, 1, events);
      return;
    case 'FLOOD': {
      moveOn('RIVER', 1);
      const seats = inPlay(draft).filter((other) => other !== seat);
      draft.pending.push({ kind: 'RIVAL_DISCARD', seats });
      events.push({ type: 'DISCARD_REQUESTED', seats });
      return;
    }
    case 'TUNNEL':
      draft.pending.push(routeChoice('TUNNEL', 0, { move: 'TUNNEL' }));
      return;
    case 'TORCH': {
      const [card] = draw(draft, seat, 1, events);
      if (card && cardType(card) === 'REST') {
        discardFromHand(draft, seat, [card], events);
        draw(draft, seat, 1, events);
      }
      return;
    }
    case 'CRYSTAL_VEIN':
      gainEnergy(draft, 2, events);
      return;
    case 'ECHO': {
      const last = turn.last;
      if (last && last.mode === 'EFFECT' && last.type !== 'ECHO')
        applyEffect(draft, seat, last.type, events);
      return;
    }
    default:
      return;
  }
}

// --- Fin del turno y de la partida --------------------------------------------

function hasSeal(
  seals: readonly ExpeditionSeal[],
  kind: ExpeditionSeal['kind'],
  route: ExpeditionRoute | null,
) {
  return seals.some((seal) => seal.kind === kind && seal.route === route);
}

/** Comprueba los sellos de un jugador al acabar su turno (EX10). */
export function checkSeals(draft: ExpeditionState, seat: Seat, events: ExpeditionEvent[]) {
  const one = seatOf(draft, seat);
  const earn = (seal: ExpeditionSeal) => {
    one.seals.push(seal);
    events.push({ type: 'SEAL_EARNED', seat, seal });
  };
  draft.routes.forEach((route, index) => {
    if (one.positions[index] !== FINISH || hasSeal(one.seals, 'ROUTE', route)) return;
    const value = draft.routeSeals[index]?.shift();
    if (value !== undefined) earn({ kind: 'ROUTE', route, value });
  });
  if (!hasSeal(one.seals, 'CROSSING', null) && one.positions.every((p) => p >= FIRST_REFUGE)) {
    const value = draft.crossingSeals.shift();
    if (value !== undefined) earn({ kind: 'CROSSING', route: null, value });
  }
  if (!hasSeal(one.seals, 'SUMMIT', null) && one.positions.every((p) => p >= SECOND_REFUGE)) {
    const value = draft.summitSeals.shift();
    if (value !== undefined) earn({ kind: 'SUMMIT', route: null, value });
  }
}

export function scoreOf(state: ExpeditionState, seat: Seat): ExpeditionScoreView {
  const one = seatOf(state, seat);
  const seals = one.seals.reduce((sum, seal) => sum + seal.value, 0);
  const cards = ownedCards(state, seat).reduce(
    (sum, card) => sum + CARD_INFO[cardType(card)].points,
    0,
  );
  const explorers = one.positions.reduce(
    (sum, position) =>
      sum + (position > SECOND_REFUGE && position < FINISH ? position - SECOND_REFUGE : 0),
    0,
  );
  return { seals, cards, explorers, total: seals + cards + explorers };
}

/** Cuenta los puntos y decide quién gana (EX14). */
export function finish(draft: ExpeditionState, events: ExpeditionEvent[]) {
  draft.phase = 'FINISHED';
  draft.pending = [];
  draft.turn = null;
  const scores = seatsOf(draft.playerCount).map((seat) => scoreOf(draft, seat));
  draft.scores = scores;
  const contenders = inPlay(draft);
  const best = Math.max(...contenders.map((seat) => (scores[seat] as ExpeditionScoreView).total));
  const top = contenders.filter((seat) => (scores[seat] as ExpeditionScoreView).total === best);
  const most = Math.max(...top.map((seat) => seatOf(draft, seat).provisions));
  draft.winners = top.filter((seat) => seatOf(draft, seat).provisions === most);
  events.push({ type: 'GAME_SCORED', scores });
}

export function startTurn(draft: ExpeditionState, seat: Seat) {
  draft.turn = { seat, energy: 0, discount: false, played: [], last: null, looking: [] };
}

/** El siguiente asiento en juego, o `null` si se acaba la última ronda (EX11). */
function nextSeat(draft: ExpeditionState, seat: Seat): Seat | null {
  const order = inPlay(draft);
  const next = order.find((other) => other > seat) ?? order[0];
  if (next === undefined) return null;
  if (draft.lastRound && next <= seat) return null;
  return next;
}

export function passTurn(draft: ExpeditionState, seat: Seat, events: ExpeditionEvent[]) {
  const next = nextSeat(draft, seat);
  if (next === null) finish(draft, events);
  else startTurn(draft, next);
}

/** Terminar turno: descartar, robar 5, reponer el mercado y comprobar sellos. */
export function endTurn(draft: ExpeditionState, events: ExpeditionEvent[]) {
  const turn = draft.turn as ExpeditionTurn;
  const seat = turn.seat;
  const one = seatOf(draft, seat);
  one.discard.push(...one.hand, ...turn.played);
  one.hand = [];
  turn.played = [];
  draw(draft, seat, HAND_SIZE, events);
  draft.market.forEach((card, slot) => {
    if (card !== null) return;
    const next = draft.routeDecks[Math.floor(slot / 2)]?.shift();
    if (next === undefined) return;
    draft.market[slot] = next;
    events.push({ type: 'MARKET_REFILLED', slot, card: cardType(next) });
  });
  checkSeals(draft, seat, events);
  events.push({ type: 'TURN_ENDED', seat });
  if (!draft.lastRound && one.positions.every((position) => position === FINISH)) {
    draft.lastRound = true;
    events.push({ type: 'LAST_ROUND', seat });
  }
  passTurn(draft, seat, events);
}
