import type { EngineResponse, GameEngine, GameStatus, Seat } from '../../contract.js';
import { isRandomState, type RandomState, seedRandom, shuffle } from '../../random.js';
import {
  BASIC_COUNTS,
  BASICS,
  CARD_INFO,
  cardId,
  CROSSING_SEALS,
  FINISH,
  findAt,
  HAND_SIZE,
  MAX_PROVISIONS,
  RESTS_PER_PLAYER,
  ROUTE_SEALS,
  ROUTES,
  ROUTES_PER_GAME,
  routeDeckCards,
  SEGMENTS,
  START_POSITION,
  SUMMIT_SEALS,
  typeOf,
} from './catalog.js';
import {
  applyEffect,
  applyRoute,
  basicOfSlot,
  cardType,
  discardFromHand,
  draw,
  endTurn,
  type ExpeditionSeatState,
  type ExpeditionState,
  type ExpeditionTurn,
  finish,
  gainEnergy,
  inPlay,
  isRecord,
  MARKET_ROUTE_SLOTS,
  type Outcome,
  ownedCards,
  passTurn,
  reject,
  removeRest,
  rowRival,
  scoreOf,
  seatOf,
  seatsOf,
  settlePending,
  startTurn,
  toTop,
} from './rules.js';
import type {
  ExpeditionAction,
  ExpeditionCardType,
  ExpeditionCardView,
  ExpeditionEvent,
  ExpeditionPending,
  ExpeditionRoute,
  ExpeditionSeal,
  ExpeditionSegment,
  ExpeditionSettings,
  ExpeditionView,
} from './types.js';

export type { ExpeditionState } from './rules.js';

export const EXPEDITION_SLUG = 'expedition';
export const EXPEDITION_VERSION = '1.0.0';

const MINUTE_MS = 60_000;

const clone = (state: ExpeditionState): ExpeditionState =>
  JSON.parse(JSON.stringify(state)) as ExpeditionState;

const cardView = (id: string): ExpeditionCardView => ({ id, ...CARD_INFO[cardType(id)] });

// --- Acciones -----------------------------------------------------------------

const isCount = (value: unknown, min = 0) => Number.isInteger(value) && (value as number) >= min;

function play(
  draft: ExpeditionState,
  seat: Seat,
  input: Record<string, unknown>,
  events: ExpeditionEvent[],
): Outcome {
  const { card, mode } = input;
  if (typeof card !== 'string' || (mode !== 'EFFECT' && mode !== 'ENERGY')) {
    return reject('MALFORMED_ACTION');
  }
  if (draft.pending.length > 0) return reject('PENDING_DECISION');
  const one = seatOf(draft, seat);
  if (!one.hand.includes(card)) return reject('CARD_NOT_IN_HAND');
  const type = cardType(card);
  if (mode === 'EFFECT' && type === 'REST') return reject('NO_EFFECT');
  const turn = draft.turn as ExpeditionTurn;
  one.hand = one.hand.filter((other) => other !== card);
  turn.played.push(card);
  events.push({ type: 'CARD_PLAYED', seat, card: type, mode });
  if (mode === 'ENERGY') gainEnergy(draft, 1, events);
  else applyEffect(draft, seat, type, events);
  turn.last = { type, mode };
  return { ok: true, action: { type: 'PLAY', card, mode } };
}

function spend(
  draft: ExpeditionState,
  seat: Seat,
  input: Record<string, unknown>,
  events: ExpeditionEvent[],
): Outcome {
  const { count } = input;
  if (!isCount(count, 1)) return reject('MALFORMED_ACTION');
  if (draft.pending.length > 0) return reject('PENDING_DECISION');
  const one = seatOf(draft, seat);
  if ((count as number) > one.provisions) return reject('NOT_ENOUGH_PROVISIONS');
  one.provisions -= count as number;
  events.push({ type: 'PROVISIONS_CHANGED', seat, provisions: one.provisions });
  gainEnergy(draft, count as number, events);
  return { ok: true, action: { type: 'SPEND', count: count as number } };
}

/** Lo que cuesta comprar una carta este turno, con Senda abierta si se jugó. */
export function priceOf(state: ExpeditionState, card: string): number {
  const cost = CARD_INFO[cardType(card)].cost ?? 0;
  return state.turn?.discount ? Math.max(1, cost - 1) : cost;
}

export function marketCard(state: ExpeditionState, slot: number): string | null {
  const basic = basicOfSlot(slot);
  if (basic) return state.basics[basic][0] ?? null;
  return state.market[slot] ?? null;
}

function buy(
  draft: ExpeditionState,
  seat: Seat,
  input: Record<string, unknown>,
  events: ExpeditionEvent[],
): Outcome {
  const { slot } = input;
  if (!isCount(slot) || (slot as number) >= MARKET_ROUTE_SLOTS + BASICS.length) {
    return reject('MALFORMED_ACTION');
  }
  if (draft.pending.length > 0) return reject('PENDING_DECISION');
  const card = marketCard(draft, slot as number);
  if (card === null) return reject('MARKET_SLOT_EMPTY');
  const turn = draft.turn as ExpeditionTurn;
  const price = priceOf(draft, card);
  if (turn.energy < price) return reject('CANNOT_AFFORD');
  turn.energy -= price;
  const basic = basicOfSlot(slot as number);
  if (basic) draft.basics[basic].shift();
  else draft.market[slot as number] = null;
  seatOf(draft, seat).discard.push(card);
  events.push({ type: 'CARD_BOUGHT', seat, card: cardType(card), cost: price });
  return { ok: true, action: { type: 'BUY', slot: slot as number } };
}

const distinct = (values: readonly unknown[]) => new Set(values).size === values.length;

function isCardList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((one) => typeof one === 'string') && distinct(value);
}

function resolve(
  draft: ExpeditionState,
  seat: Seat,
  input: Record<string, unknown>,
  events: ExpeditionEvent[],
): Outcome {
  const head = draft.pending[0];
  if (!head) return reject('NO_PENDING_DECISION');
  const one = seatOf(draft, seat);
  const turn = draft.turn as ExpeditionTurn;
  switch (head.kind) {
    case 'ROUTE': {
      const { route } = input;
      if (!isCount(route)) return reject('MALFORMED_ACTION');
      if (!head.options.includes(route as number)) return reject('BAD_CHOICE');
      draft.pending.shift();
      applyRoute(draft, seat, head, route as number, events);
      return { ok: true, action: { type: 'RESOLVE', route: route as number } };
    }
    case 'RIVAL': {
      const { seat: rival } = input;
      if (!isCount(rival)) return reject('MALFORMED_ACTION');
      if (!head.options.includes(rival as number)) return reject('BAD_CHOICE');
      draft.pending.shift();
      rowRival(draft, rival as Seat, events);
      return { ok: true, action: { type: 'RESOLVE', seat: rival as number } };
    }
    case 'DISCARD': {
      const { cards } = input;
      if (!isCardList(cards)) return reject('MALFORMED_ACTION');
      if (!cards.every((card) => one.hand.includes(card))) return reject('BAD_CHOICE');
      if (head.count !== null && cards.length !== head.count) return reject('BAD_CHOICE');
      draft.pending.shift();
      discardFromHand(draft, seat, cards, events);
      if (head.count === null) gainEnergy(draft, cards.length, events);
      return { ok: true, action: { type: 'RESOLVE', cards: [...cards] } };
    }
    case 'TOP': {
      const { card } = input;
      if (typeof card !== 'string') return reject('MALFORMED_ACTION');
      if (!one.hand.includes(card)) return reject('BAD_CHOICE');
      draft.pending.shift();
      toTop(draft, seat, card, events);
      return { ok: true, action: { type: 'RESOLVE', card } };
    }
    case 'LOOK': {
      const { card, order } = input;
      if (typeof card !== 'string' || !isCardList(order)) return reject('MALFORMED_ACTION');
      const rest = turn.looking.filter((other) => other !== card);
      if (rest.length === turn.looking.length) return reject('BAD_CHOICE');
      if (order.length !== rest.length || !order.every((other) => rest.includes(other))) {
        return reject('BAD_CHOICE');
      }
      draft.pending.shift();
      one.hand.push(card);
      one.deck.unshift(...order);
      turn.looking = [];
      events.push({ type: 'CARDS_DRAWN', seat, count: 1 });
      if (order.length > 0) events.push({ type: 'CARD_TO_DECK', seat });
      return { ok: true, action: { type: 'RESOLVE', card, order: [...order] } };
    }
    case 'ASH': {
      const { from } = input;
      if (from !== 'HAND' && from !== 'DISCARD') return reject('MALFORMED_ACTION');
      const pile = from === 'HAND' ? one.hand : one.discard;
      if (!pile.some((card) => cardType(card) === 'REST')) return reject('BAD_CHOICE');
      draft.pending.shift();
      removeRest(draft, seat, from, events);
      return { ok: true, action: { type: 'RESOLVE', from } };
    }
    case 'RIVAL_DISCARD':
      return reject('PENDING_DECISION');
  }
}

/** Descarte de un rival por la Crecida (EX8). */
function rivalDiscard(
  draft: ExpeditionState,
  seat: Seat,
  input: Record<string, unknown>,
  events: ExpeditionEvent[],
): Outcome {
  const { card } = input;
  if (typeof card !== 'string') return reject('MALFORMED_ACTION');
  const head = draft.pending[0];
  if (head?.kind !== 'RIVAL_DISCARD') return reject('NO_PENDING_DECISION');
  if (!seatOf(draft, seat).hand.includes(card)) return reject('CARD_NOT_IN_HAND');
  discardFromHand(draft, seat, [card], events);
  const seats = head.seats.filter((other) => other !== seat);
  if (seats.length === 0) draft.pending.shift();
  else draft.pending[0] = { kind: 'RIVAL_DISCARD', seats };
  return { ok: true, action: { type: 'DISCARD', card } };
}

function endTurnAction(draft: ExpeditionState, events: ExpeditionEvent[]): Outcome {
  if (draft.pending.length > 0) return reject('PENDING_DECISION');
  endTurn(draft, events);
  return { ok: true, action: { type: 'END_TURN' } };
}

type Handler = (
  draft: ExpeditionState,
  seat: Seat,
  input: Record<string, unknown>,
  events: ExpeditionEvent[],
) => Outcome;

const HANDLERS: Readonly<Record<string, Handler>> = {
  PLAY: play,
  SPEND: spend,
  BUY: buy,
  RESOLVE: resolve,
  DISCARD: rivalDiscard,
  END_TURN: (draft, _seat, _input, events) => endTurnAction(draft, events),
};

// --- Estado -------------------------------------------------------------------

function statusOf(state: ExpeditionState): GameStatus {
  if (state.phase === 'FINISHED') {
    return {
      finished: true,
      results: seatsOf(state.playerCount).map((seat) => ({
        seat,
        outcome: state.winners.includes(seat) ? 'WIN' : 'LOSS',
        score: state.scores?.[seat]?.total ?? 0,
      })),
    };
  }
  const head = state.pending[0];
  if (head?.kind === 'RIVAL_DISCARD') return { finished: false, activeSeats: [...head.seats] };
  return { finished: false, activeSeats: [state.turn?.seat ?? 0] };
}

// --- Restaurar ----------------------------------------------------------------

const isSeatOf = (playerCount: number, value: unknown) =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) < playerCount;

const isCardIdList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((one) => typeof one === 'string' && typeOf(one) !== null);

const isNumberList = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((one) => isCount(one));

function parseSeal(value: unknown): ExpeditionSeal | null {
  if (!isRecord(value) || !isCount(value.value)) return null;
  const { kind, route } = value;
  if (kind === 'ROUTE') {
    if (!ROUTES.includes(route as ExpeditionRoute)) return null;
  } else if ((kind !== 'CROSSING' && kind !== 'SUMMIT') || route !== null) return null;
  return { kind, route: route as ExpeditionRoute | null, value: value.value as number };
}

function parseSeatState(value: unknown): ExpeditionSeatState | null {
  if (!isRecord(value)) return null;
  const { deck, hand, discard, positions, provisions, seals, retired } = value;
  if (!isCardIdList(deck) || !isCardIdList(hand) || !isCardIdList(discard)) return null;
  if (!isNumberList(positions) || positions.length !== ROUTES_PER_GAME) return null;
  if (positions.some((position) => position > FINISH)) return null;
  if (!isCount(provisions) || (provisions as number) > MAX_PROVISIONS) return null;
  if (typeof retired !== 'boolean' || !Array.isArray(seals)) return null;
  const parsedSeals = seals.map(parseSeal);
  if (parsedSeals.some((seal) => seal === null)) return null;
  return {
    deck: [...deck],
    hand: [...hand],
    discard: [...discard],
    positions: [...positions],
    provisions: provisions as number,
    seals: parsedSeals as ExpeditionSeal[],
    retired,
  };
}

const PENDING_KINDS = ['ROUTE', 'RIVAL', 'DISCARD', 'TOP', 'LOOK', 'ASH', 'RIVAL_DISCARD'];

function parsePending(value: unknown, playerCount: number): ExpeditionPending | null {
  if (!isRecord(value) || !PENDING_KINDS.includes(value.kind as string)) return null;
  switch (value.kind) {
    case 'ROUTE': {
      const { source, move, steps, double, options } = value;
      if (source !== 'BOOT' && !(typeof source === 'string' && source in CARD_INFO)) return null;
      if (
        (move !== 'ADVANCE' && move !== 'TUNNEL') ||
        !isCount(steps) ||
        typeof double !== 'boolean'
      )
        return null;
      if (!isNumberList(options) || options.some((one) => one >= ROUTES_PER_GAME)) return null;
      return {
        kind: 'ROUTE',
        source: source as ExpeditionCardType | 'BOOT',
        move,
        steps: steps as number,
        double,
        options: [...options],
      };
    }
    case 'RIVAL':
    case 'RIVAL_DISCARD': {
      const list = value.kind === 'RIVAL' ? value.options : value.seats;
      if (!Array.isArray(list) || !list.every((one) => isSeatOf(playerCount, one))) return null;
      return value.kind === 'RIVAL'
        ? { kind: 'RIVAL', options: [...(list as number[])] }
        : { kind: 'RIVAL_DISCARD', seats: [...(list as number[])] };
    }
    case 'DISCARD':
      if (value.count !== null && !isCount(value.count, 1)) return null;
      return { kind: 'DISCARD', count: value.count as number | null };
    case 'LOOK':
      return isCount(value.count) ? { kind: 'LOOK', count: value.count as number } : null;
    case 'TOP':
      return { kind: 'TOP' };
    default:
      return { kind: 'ASH' };
  }
}

function parseTurn(value: unknown, playerCount: number): ExpeditionTurn | null {
  if (!isRecord(value)) return null;
  const { seat, energy, discount, played, last, looking } = value;
  if (!isSeatOf(playerCount, seat) || !isCount(energy) || typeof discount !== 'boolean')
    return null;
  if (!isCardIdList(played) || !isCardIdList(looking)) return null;
  let parsedLast: ExpeditionTurn['last'] = null;
  if (last !== null) {
    if (!isRecord(last) || !(typeof last.type === 'string' && last.type in CARD_INFO)) return null;
    if (last.mode !== 'EFFECT' && last.mode !== 'ENERGY') return null;
    parsedLast = { type: last.type as ExpeditionCardType, mode: last.mode };
  }
  return {
    seat: seat as Seat,
    energy: energy as number,
    discount,
    played: [...played],
    last: parsedLast,
    looking: [...looking],
  };
}

function parseState(snapshot: unknown): ExpeditionState | null {
  if (!isRecord(snapshot)) return null;
  const { playerCount, random, phase, routes, segments, routeDecks, market, basics } = snapshot;
  if (!Number.isInteger(playerCount) || (playerCount as number) < 2 || (playerCount as number) > 4)
    return null;
  const count = playerCount as number;
  if (!isRandomState(random) || (phase !== 'TURNS' && phase !== 'FINISHED')) return null;
  if (!Array.isArray(routes) || routes.length !== ROUTES_PER_GAME || !distinct(routes)) return null;
  if (!routes.every((route) => ROUTES.includes(route as ExpeditionRoute))) return null;
  if (!Array.isArray(segments) || segments.length !== SEGMENTS.length || !distinct(segments))
    return null;
  if (!segments.every((segment) => SEGMENTS.includes(segment as ExpeditionSegment))) return null;
  if (
    !Array.isArray(routeDecks) ||
    routeDecks.length !== ROUTES_PER_GAME ||
    !routeDecks.every(isCardIdList)
  ) {
    return null;
  }
  if (
    !Array.isArray(market) ||
    market.length !== MARKET_ROUTE_SLOTS ||
    !market.every((one) => one === null || (typeof one === 'string' && typeOf(one) !== null))
  ) {
    return null;
  }
  if (!isRecord(basics) || !BASICS.every((basic) => isCardIdList(basics[basic]))) return null;
  const {
    routeSeals,
    crossingSeals,
    summitSeals,
    seats,
    turn,
    pending,
    lastRound,
    scores,
    winners,
  } = snapshot;
  if (
    !Array.isArray(routeSeals) ||
    routeSeals.length !== ROUTES_PER_GAME ||
    !routeSeals.every(isNumberList)
  ) {
    return null;
  }
  if (!isNumberList(crossingSeals) || !isNumberList(summitSeals) || typeof lastRound !== 'boolean')
    return null;
  if (!Array.isArray(seats) || seats.length !== count) return null;
  const seatStates = seats.map(parseSeatState);
  if (seatStates.some((one) => one === null)) return null;
  const parsedTurn = turn === null ? null : parseTurn(turn, count);
  if (turn !== null && parsedTurn === null) return null;
  if ((phase === 'TURNS') !== (parsedTurn !== null)) return null;
  if (!Array.isArray(pending)) return null;
  const parsedPending = pending.map((one) => parsePending(one, count));
  if (parsedPending.some((one) => one === null)) return null;
  if (!Array.isArray(winners) || !winners.every((one) => isSeatOf(count, one))) return null;
  let parsedScores: ExpeditionState['scores'] = null;
  if (scores !== null) {
    if (!Array.isArray(scores) || scores.length !== count) return null;
    const ok = scores.every(
      (one) =>
        isRecord(one) && ['seals', 'cards', 'explorers', 'total'].every((key) => isCount(one[key])),
    );
    if (!ok) return null;
    parsedScores = (scores as Record<string, number>[]).map((one) => ({
      seals: one.seals as number,
      cards: one.cards as number,
      explorers: one.explorers as number,
      total: one.total as number,
    }));
  }
  if ((phase === 'FINISHED') !== (parsedScores !== null)) return null;

  const state: ExpeditionState = {
    playerCount: count,
    random: [...random] as unknown as RandomState,
    phase,
    routes: [...(routes as ExpeditionRoute[])],
    segments: [...(segments as ExpeditionSegment[])],
    routeDecks: (routeDecks as string[][]).map((deck) => [...deck]),
    market: [...(market as (string | null)[])],
    basics: Object.fromEntries(
      BASICS.map((basic) => [basic, [...(basics[basic] as string[])]]),
    ) as Record<(typeof BASICS)[number], string[]>,
    routeSeals: (routeSeals as number[][]).map((seals) => [...seals]),
    crossingSeals: [...crossingSeals],
    summitSeals: [...summitSeals],
    seats: seatStates as ExpeditionSeatState[],
    turn: parsedTurn,
    pending: parsedPending as ExpeditionPending[],
    lastRound,
    scores: parsedScores,
    winners: [...(winners as Seat[])],
  };
  // Cada carta está en un solo sitio.
  const all = [
    ...state.routeDecks.flat(),
    ...state.market.flatMap((one) => (one ? [one] : [])),
    ...BASICS.flatMap((basic) => state.basics[basic]),
    ...seatsOf(count).flatMap((seat) => ownedCards(state, seat)),
  ];
  return distinct(all) ? state : null;
}

// --- Vista --------------------------------------------------------------------

function viewOf(state: ExpeditionState, viewer: Seat | null): ExpeditionView {
  const turn = state.turn;
  const deciding = viewer !== null && turn?.seat === viewer;
  const head = state.pending[0] ?? null;
  return {
    playerCount: state.playerCount,
    phase: state.phase,
    routes: state.routes.map((route, index) => {
      const segments = state.segments.slice(index * 3, index * 3 + 3);
      return {
        route,
        segments,
        finds: Array.from({ length: FINISH + 1 }, (_, position) => findAt(segments, position)),
        deckCount: state.routeDecks[index]?.length ?? 0,
        seals: [...(state.routeSeals[index] ?? [])],
      };
    }),
    market: [
      ...state.market.map((card, slot) => ({
        slot,
        card: card ? cardView(card) : null,
        count: null,
      })),
      ...BASICS.map((basic, index) => {
        const top = state.basics[basic][0];
        return {
          slot: MARKET_ROUTE_SLOTS + index,
          card: top ? cardView(top) : null,
          count: state.basics[basic].length,
        };
      }),
    ],
    crossingSeals: [...state.crossingSeals],
    summitSeals: [...state.summitSeals],
    seats: state.seats.map((one, seat) => {
      const owned = new Map<ExpeditionCardType, number>();
      for (const card of ownedCards(state, seat)) {
        const type = cardType(card);
        owned.set(type, (owned.get(type) ?? 0) + 1);
      }
      return {
        positions: [...one.positions],
        provisions: one.provisions,
        seals: one.seals.map((seal) => ({ ...seal })),
        handCount: one.hand.length,
        deckCount: one.deck.length,
        discard: one.discard.map(cardView),
        owned: [...owned.entries()].map(([type, count]) => ({ type, count })),
        retired: one.retired,
        score: state.scores?.[seat] ?? scoreOf(state, seat),
      };
    }),
    turn: turn
      ? {
          seat: turn.seat,
          energy: turn.energy,
          discount: turn.discount,
          played: turn.played.map(cardView),
        }
      : null,
    lastRound: state.lastRound,
    hand:
      viewer === null || viewer >= state.playerCount
        ? []
        : seatOf(state, viewer).hand.map(cardView),
    pending:
      head === null
        ? null
        : head.kind === 'RIVAL_DISCARD' || deciding
          ? head
          : head.kind === 'LOOK'
            ? { kind: 'LOOK', count: head.count }
            : head,
    looking: deciding && turn ? turn.looking.map(cardView) : [],
    winners: [...state.winners],
  };
}

// --- Motor --------------------------------------------------------------------

function createInitialState(playerCount: number, seed: string): ExpeditionState {
  let random = seedRandom(seed);
  const routes = shuffle(ROUTES, random);
  random = routes.state;
  const chosen = routes.items.slice(0, ROUTES_PER_GAME);
  const segments = shuffle(SEGMENTS, random);
  random = segments.state;
  const routeDecks: string[][] = [];
  for (const route of chosen) {
    const deck = shuffle(routeDeckCards(route), random);
    random = deck.state;
    routeDecks.push(deck.items);
  }
  const start = START_POSITION[playerCount] ?? 0;
  const seats: ExpeditionSeatState[] = [];
  for (const seat of seatsOf(playerCount)) {
    const cards = [
      ...Array.from({ length: RESTS_PER_PLAYER }, (_, index) =>
        cardId('REST', seat * RESTS_PER_PLAYER + index + 1),
      ),
      ...chosen.map((route) => cardId(`${route}_STEP`, seat + 1)),
    ];
    const deck = shuffle(cards, random);
    random = deck.state;
    seats.push({
      deck: deck.items,
      hand: [],
      discard: [],
      positions: chosen.map(() => start),
      provisions: 1,
      seals: [],
      retired: false,
    });
  }
  const draft: ExpeditionState = {
    playerCount,
    random,
    phase: 'TURNS',
    routes: chosen,
    segments: segments.items,
    routeDecks,
    market: [],
    basics: Object.fromEntries(
      BASICS.map((basic) => [
        basic,
        Array.from({ length: BASIC_COUNTS[basic] }, (_, index) => cardId(basic, index + 1)),
      ]),
    ) as ExpeditionState['basics'],
    routeSeals: chosen.map(() => [...(ROUTE_SEALS[playerCount] ?? [])]),
    crossingSeals: [...(CROSSING_SEALS[playerCount] ?? [])],
    summitSeals: [...(SUMMIT_SEALS[playerCount] ?? [])],
    seats,
    turn: null,
    pending: [],
    lastRound: false,
    scores: null,
    winners: [],
  };
  draft.market = Array.from(
    { length: MARKET_ROUTE_SLOTS },
    (_, slot) => draft.routeDecks[Math.floor(slot / 2)]?.shift() ?? null,
  );
  // Mano inicial escalonada: 3, 4, 5 y 6 cartas por orden de asiento (EX5).
  const events: ExpeditionEvent[] = [];
  for (const seat of seatsOf(playerCount)) draw(draft, seat, HAND_SIZE - 2 + seat, events);
  startTurn(draft, 0);
  return draft;
}

/**
 * Motor de Expedición, versión 1.0.0 (ADR-024, EX2 a EX16; anexo 0.1).
 *
 * De 2 a 4 jugadores. Cada uno lleva un explorador en cada una de tres rutas
 * y un mazo de cartas. En su turno juega cartas, por su efecto o por
 * energía, y compra cartas del mercado. Gana quien más puntos tiene cuando
 * alguien lleva sus tres exploradores al final y se completa la ronda.
 */
export const expeditionEngine: GameEngine<
  ExpeditionSettings,
  ExpeditionState,
  ExpeditionAction,
  ExpeditionEvent,
  ExpeditionView
> = {
  gameSlug: EXPEDITION_SLUG,
  gameVersion: EXPEDITION_VERSION,

  metadata: {
    minPlayers: 2,
    maxPlayers: 4,
    timeControls: {
      // De 15 a 20 turnos por jugador. Por turnos no, en la versión 1 (EX12).
      REALTIME: [10, 15, 20].map((minutes) => ({
        type: 'TOTAL_PER_PLAYER',
        totalMs: minutes * MINUTE_MS,
      })),
      TURN_BASED: [],
    },
  },

  parseSettings(input): EngineResponse<ExpeditionSettings> {
    if (isRecord(input) && Object.keys(input).length === 0) return { ok: true, value: {} };
    return { ok: false, code: 'INVALID_SETTINGS' };
  },

  createInitialState({ playerCount, seed }) {
    return createInitialState(playerCount, seed);
  },

  restoreState(snapshot) {
    const state = parseState(snapshot);
    return state ? { ok: true, value: state } : { ok: false, code: 'INVALID_GAME_STATE' };
  },

  getStatus: statusOf,

  applyAction(state, seat, input) {
    if (state.phase === 'FINISHED') return { ok: false, code: 'GAME_ALREADY_FINISHED' };
    const status = statusOf(state);
    if (status.finished || !status.activeSeats.includes(seat)) {
      return { ok: false, code: 'NOT_YOUR_TURN' };
    }
    if (!isRecord(input) || typeof input.type !== 'string' || !HANDLERS[input.type]) {
      return { ok: false, code: 'INVALID_ACTION', reason: 'MALFORMED_ACTION' };
    }
    const rivalTurn = state.pending[0]?.kind === 'RIVAL_DISCARD';
    if (rivalTurn !== (input.type === 'DISCARD')) {
      return {
        ok: false,
        code: 'INVALID_ACTION',
        reason: rivalTurn ? 'PENDING_DECISION' : 'NO_PENDING_DECISION',
      };
    }
    const draft = clone(state);
    const events: ExpeditionEvent[] = [];
    const handler = HANDLERS[input.type] as Handler;
    const outcome = handler(draft, seat, input, events);
    if (!outcome.ok) return { ok: false, code: 'INVALID_ACTION', reason: outcome.reason };
    if (draft.phase === 'TURNS') settlePending(draft, events);
    return { ok: true, value: { state: draft, action: outcome.action, events } };
  },

  retireSeat(state, seat) {
    if (state.phase === 'FINISHED' || !isSeatOf(state.playerCount, seat))
      return { state, events: [] };
    if (seatOf(state, seat).retired) return { state, events: [] };
    const draft = clone(state);
    const events: ExpeditionEvent[] = [{ type: 'SEAT_RETIRED', seat }];
    const one = seatOf(draft, seat);
    // Sus cartas salen del juego y no juega más (EX13).
    one.retired = true;
    one.deck = [];
    one.hand = [];
    one.discard = [];
    if (inPlay(draft).length <= 1) {
      finish(draft, events);
    } else if (draft.turn?.seat === seat) {
      draft.pending = [];
      passTurn(draft, seat, events);
    } else {
      settlePending(draft, events);
    }
    return { state: draft, events };
  },

  getView: viewOf,
};
