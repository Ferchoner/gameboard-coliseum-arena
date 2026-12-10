/**
 * Expedición 1.0.0: simulación de equilibrio (ADR-024, EX4 y EX18; anexo
 * 0.1). Juega partidas enteras con jugadores automáticos y resume las
 * puntuaciones, para ajustar el catálogo propio. La plataforma no lo usa;
 * lo usan las pruebas.
 */
import type { Seat } from '../../contract.js';
import { randomInt, type RandomState, seedRandom } from '../../random.js';
import { advanceOf, CARD_INFO, FINISH } from './catalog.js';
import { expeditionEngine, marketCard, priceOf } from './engine.js';
import { candidateActions } from './legal.js';
import { cardType, ownedCards, seatOf, type ExpeditionState } from './rules.js';
import type { ExpeditionAction, ExpeditionCardType, ExpeditionScoreView } from './types.js';

export type ExpeditionBot = 'RANDOM' | 'GREEDY';

export interface ExpeditionSimulationOptions {
  readonly games: number;
  readonly playerCount: number;
  readonly seed: string;
  /** Cómo juega cada asiento. Por defecto, todos `GREEDY`. */
  readonly bots?: readonly ExpeditionBot[];
  readonly maxSteps?: number;
}

export interface ExpeditionGameRecord {
  readonly turns: number;
  readonly steps: number;
  readonly scores: readonly ExpeditionScoreView[];
  readonly winners: readonly Seat[];
  /** Los tipos de carta que tenía cada jugador al acabar. */
  readonly decks: readonly (readonly ExpeditionCardType[])[];
}

export interface ExpeditionSimulationReport {
  readonly playerCount: number;
  readonly games: readonly ExpeditionGameRecord[];
  readonly unfinished: number;
  readonly winner: { readonly mean: number; readonly min: number; readonly max: number };
  readonly mean: number;
  /** Turnos por jugador, de media. */
  readonly turns: number;
  readonly winsBySeat: readonly number[];
  readonly bySource: Omit<ExpeditionScoreView, 'total'>;
  /** Cuántas veces está cada carta en los mazos de los ganadores, por partida. */
  readonly winnerCards: Readonly<Partial<Record<ExpeditionCardType, number>>>;
}

/**
 * Lo que aporta una carta cada vez que sale, más o menos en casillas de
 * avance. Es una estimación para comprar; el mazo vale por la media de sus
 * cartas, porque cada carta floja diluye las buenas.
 */
const EFFECT_WORTH: Partial<Record<ExpeditionCardType, number>> = {
  REST: 0.3,
  CANTEEN: 0.6,
  BINOCULARS: 0.4,
  SHORTCUT: 1.1,
  LOW_TIDE: 2,
  BOTTLE: 0.9,
  SHELLFISH: 0.9,
  SHARED_OAR: 1.6,
  VINE: 1.4,
  MACHETE: 0.7,
  WILD_FRUIT: 0.7,
  OPEN_TRAIL: 0.6,
  FORCED_CLIMB: 2.4,
  FUMAROLE: 1.1,
  GEYSER: 1.2,
  ASH: 1,
  CURRENT: 2,
  BACKWATER: 0.8,
  RIVER_FISHING: 0.9,
  FLOOD: 1.4,
  TUNNEL: 2.8,
  TORCH: 0.8,
  CRYSTAL_VEIN: 0.8,
  ECHO: 1.3,
};

const effectWorth = (type: ExpeditionCardType) => EFFECT_WORTH[type] ?? advanceOf(type) ?? 0;

/** Las cartas que roban se juegan primero, y Géiser y Eco al final. */
const PLAY_ORDER = (type: ExpeditionCardType): number => {
  if (['BOTTLE', 'MACHETE', 'TORCH', 'BINOCULARS', 'FUMAROLE', 'BACKWATER'].includes(type))
    return 0;
  if (type === 'GEYSER') return 3;
  if (type === 'ECHO') return 4;
  if (type === 'REST') return 5;
  return 1;
};

/** Lo que vale comprar una carta para un jugador: más si es de una ruta que aún no terminó. */
function buyWorth(state: ExpeditionState, seat: Seat, card: string): number {
  const type = cardType(card);
  const info = CARD_INFO[type];
  const one = seatOf(state, seat);
  const route = info.route ? state.routes.indexOf(info.route) : -1;
  const finished = route >= 0 && one.positions[route] === FINISH;
  const moves = advanceOf(type) !== null;
  return info.points + effectWorth(type) * (moves && finished ? 0.2 : 1);
}

/**
 * El jugador automático "voraz": juega primero lo que roba, después lo que
 * mueve y da recursos, y lo demás por energía; resuelve las decisiones con
 * reglas sencillas y compra la mejor carta que puede pagar. Es una
 * aproximación a cómo juega una persona, no un rival fuerte.
 */
function greedyAction(state: ExpeditionState, seat: Seat): ExpeditionAction {
  const one = seatOf(state, seat);
  const turn = state.turn as NonNullable<ExpeditionState['turn']>;
  const head = state.pending[0];
  const byWorth = (cards: readonly string[]) =>
    [...cards].sort((x, y) => effectWorth(cardType(x)) - effectWorth(cardType(y)));
  if (head?.kind === 'RIVAL_DISCARD')
    return { type: 'DISCARD', card: byWorth(one.hand)[0] as string };
  if (head) {
    switch (head.kind) {
      case 'ROUTE': {
        const route = [...head.options].sort(
          (x, y) => (one.positions[x] as number) - (one.positions[y] as number),
        )[0] as number;
        return { type: 'RESOLVE', route };
      }
      case 'RIVAL':
        return { type: 'RESOLVE', seat: head.options[0] as number };
      case 'DISCARD':
        return head.count === null
          ? { type: 'RESOLVE', cards: one.hand.filter((card) => cardType(card) === 'REST') }
          : { type: 'RESOLVE', cards: byWorth(one.hand).slice(0, head.count) };
      case 'TOP':
        return { type: 'RESOLVE', card: byWorth(one.hand).at(-1) as string };
      case 'LOOK': {
        const sorted = byWorth(turn.looking);
        return {
          type: 'RESOLVE',
          card: sorted.at(-1) as string,
          order: sorted.slice(0, -1).reverse(),
        };
      }
      case 'ASH':
        return { type: 'RESOLVE', from: 'DISCARD' };
    }
  }
  // Jugar: por su efecto lo que sirve; por energía, los descansos y lo que ya no mueve.
  const playable = [...one.hand].sort((x, y) => PLAY_ORDER(cardType(x)) - PLAY_ORDER(cardType(y)));
  const next = playable[0];
  if (next) {
    const type = cardType(next);
    const route = CARD_INFO[type].route;
    const useless =
      type === 'REST' ||
      (advanceOf(type) !== null &&
        route !== null &&
        one.positions[state.routes.indexOf(route)] === FINISH) ||
      (type === 'ECHO' && turn.last?.mode !== 'EFFECT');
    return { type: 'PLAY', card: next, mode: useless ? 'ENERGY' : 'EFFECT' };
  }
  // Comprar la mejor carta que se pueda pagar, gastando provisiones si hace falta.
  const slots = Array.from({ length: 9 }, (_, slot) => slot);
  const options = slots
    .map((slot) => ({ slot, card: marketCard(state, slot) }))
    .filter((entry): entry is { slot: number; card: string } => entry.card !== null)
    .filter((entry) => priceOf(state, entry.card) <= turn.energy + one.provisions)
    .map((entry) => ({ ...entry, worth: buyWorth(state, seat, entry.card) }))
    .filter((entry) => entry.worth >= 1)
    .sort((x, y) => y.worth - x.worth);
  const target = options[0];
  if (target) {
    const missing = priceOf(state, target.card) - turn.energy;
    if (missing > 0) return { type: 'SPEND', count: missing };
    return { type: 'BUY', slot: target.slot };
  }
  return { type: 'END_TURN' };
}

function choose(
  state: ExpeditionState,
  seat: Seat,
  bot: ExpeditionBot,
  random: RandomState,
): { next: ExpeditionState; random: RandomState; action: ExpeditionAction } {
  if (bot === 'GREEDY') {
    const result = expeditionEngine.applyAction(state, seat, greedyAction(state, seat));
    if (!result.ok) throw new Error(`Jugada rechazada: ${result.reason ?? result.code}`);
    return { next: result.value.state, random, action: result.value.action };
  }
  const options: { action: ExpeditionAction; next: ExpeditionState }[] = [];
  for (const action of candidateActions(state, seat)) {
    const result = expeditionEngine.applyAction(state, seat, action);
    if (result.ok) options.push({ action: result.value.action, next: result.value.state });
  }
  if (options.length === 0) throw new Error(`Sin jugadas para el asiento ${seat}`);
  const roll = randomInt(random, options.length);
  return { ...(options[roll.value] as (typeof options)[number]), random: roll.state };
}

/** Juega una partida y devuelve cómo acabó, o `null` si pasó del límite. */
export function playGame(
  playerCount: number,
  seed: string,
  bots: readonly ExpeditionBot[],
  maxSteps = 8000,
  onAction?: (seat: Seat, action: ExpeditionAction, next: ExpeditionState) => void,
): ExpeditionGameRecord | null {
  let state = expeditionEngine.createInitialState({ playerCount, seed, settings: {} });
  let random = seedRandom(`${seed}:bots`);
  let turns = 0;
  for (let steps = 0; steps < maxSteps; steps += 1) {
    const status = expeditionEngine.getStatus(state);
    if (status.finished) {
      return {
        turns: turns / playerCount,
        steps,
        scores: state.scores ?? [],
        winners: state.winners,
        decks: [],
      };
    }
    const seat = status.activeSeats[0] as Seat;
    const before = state;
    const chosen = choose(state, seat, bots[seat] ?? 'GREEDY', random);
    if (chosen.action.type === 'END_TURN') turns += 1;
    onAction?.(seat, chosen.action, chosen.next);
    state = chosen.next;
    random = chosen.random;
    if (state.phase === 'FINISHED') {
      return {
        turns: turns / playerCount,
        steps: steps + 1,
        scores: state.scores ?? [],
        winners: state.winners,
        // Los mazos, del estado de antes de contar: al acabar no cambian.
        decks: before.seats.map((_, other) => ownedCards(before, other).map(cardType)),
      };
    }
  }
  return null;
}

const mean = (values: readonly number[]) =>
  values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;

export function simulate(options: ExpeditionSimulationOptions): ExpeditionSimulationReport {
  const { games: count, playerCount, seed } = options;
  const bots = options.bots ?? Array.from({ length: playerCount }, () => 'GREEDY' as const);
  const games: ExpeditionGameRecord[] = [];
  let unfinished = 0;
  for (let index = 0; index < count; index += 1) {
    const record = playGame(playerCount, `${seed}-${index}`, bots, options.maxSteps);
    if (record) games.push(record);
    else unfinished += 1;
  }
  const winnerScores = games.flatMap((game) =>
    game.winners.map((seat) => game.scores[seat]?.total ?? 0),
  );
  const all = games.flatMap((game) => game.scores);
  const winnerCards: Partial<Record<ExpeditionCardType, number>> = {};
  for (const game of games) {
    for (const seat of game.winners) {
      for (const type of game.decks[seat] ?? [])
        winnerCards[type] = (winnerCards[type] ?? 0) + 1 / games.length;
    }
  }
  return {
    playerCount,
    games,
    unfinished,
    winner: {
      mean: mean(winnerScores),
      min: Math.min(...winnerScores),
      max: Math.max(...winnerScores),
    },
    mean: mean(all.map((score) => score.total)),
    turns: mean(games.map((game) => game.turns)),
    winsBySeat: Array.from(
      { length: playerCount },
      (_, seat) => games.filter((game) => game.winners.includes(seat)).length,
    ),
    bySource: {
      seals: mean(all.map((score) => score.seals)),
      cards: mean(all.map((score) => score.cards)),
      explorers: mean(all.map((score) => score.explorers)),
    },
    winnerCards,
  };
}
