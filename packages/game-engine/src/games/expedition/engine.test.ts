import { describe, expect, it } from 'vitest';
import type { Seat } from '../../contract.js';
import { FINISH } from './catalog.js';
import { type ExpeditionState, expeditionEngine } from './engine.js';
import type { ExpeditionSeatState, ExpeditionTurn } from './rules.js';
import { candidateActions } from './legal.js';
import { playGame, simulate } from './simulation.js';
import type { ExpeditionCardType, ExpeditionView } from './types.js';

const engine = expeditionEngine;

const seatIn = (state: ExpeditionState, seat: Seat) => state.seats[seat] as ExpeditionSeatState;
const turnOf = (state: ExpeditionState) => state.turn as ExpeditionTurn;

const start = (playerCount = 2, seed = 'prueba') =>
  engine.createInitialState({ playerCount, seed, settings: {} });

/** Una partida con rutas y tramos fijos, manos vacías y mazos de Descansos. */
function fixed(playerCount = 2): ExpeditionState {
  const state = JSON.parse(JSON.stringify(start(playerCount))) as ExpeditionState;
  state.routes = ['COAST', 'VOLCANO', 'RIVER'];
  state.segments = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
  for (const one of state.seats) {
    one.hand = [];
    one.discard = [];
    one.deck = one.deck.filter((card) => card.startsWith('REST'));
  }
  state.routeDecks = [[], [], []];
  state.market = [null, null, null, null, null, null];
  return state;
}

let serial = 900;
/** Da a un asiento cartas nuevas de esos tipos, en la mano. */
function give(state: ExpeditionState, seat: Seat, ...types: ExpeditionCardType[]): string[] {
  const cards = types.map((type) => `${type}#${(serial += 1)}`);
  state.seats[seat]?.hand.push(...cards);
  return cards;
}

function apply(state: ExpeditionState, seat: Seat, action: unknown) {
  const result = engine.applyAction(state, seat, action);
  if (!result.ok) throw new Error(`Rechazada: ${result.reason ?? result.code}`);
  return result.value;
}

function rejection(state: ExpeditionState, seat: Seat, action: unknown) {
  const result = engine.applyAction(state, seat, action);
  return result.ok ? 'ACEPTADA' : (result.reason ?? result.code);
}

const effect = (card: string) => ({ type: 'PLAY', card, mode: 'EFFECT' });
const active = (state: ExpeditionState) => {
  const status = engine.getStatus(state);
  return status.finished ? [] : status.activeSeats;
};

describe('Expedición: preparación (EX5)', () => {
  it('elige 3 rutas distintas, reparte los 9 tramos y llena el mercado', () => {
    const state = start(3);
    expect(new Set(state.routes).size).toBe(3);
    expect(new Set(state.segments).size).toBe(9);
    expect(state.market.every((card) => card !== null)).toBe(true);
    expect(state.routeDecks.map((deck) => deck.length)).toEqual([22, 22, 22]);
    expect(Object.values(state.basics).map((pile) => pile.length)).toEqual([14, 14, 8]);
  });

  it('da 10 cartas a cada uno, con la mano escalonada de 3 a 6', () => {
    const state = start(4);
    expect(state.seats.map((one) => one.hand.length)).toEqual([3, 4, 5, 6]);
    for (const one of state.seats) {
      const cards = [...one.hand, ...one.deck];
      expect(cards).toHaveLength(10);
      expect(cards.filter((card) => card.startsWith('REST'))).toHaveLength(7);
      expect(one.provisions).toBe(1);
    }
  });

  it('coloca los exploradores según los jugadores y prepara los sellos', () => {
    expect(start(2).seats[0]?.positions).toEqual([0, 0, 0]);
    expect(start(3).seats[0]?.positions).toEqual([1, 1, 1]);
    expect(start(4).seats[0]?.positions).toEqual([3, 3, 3]);
    const two = start(2);
    expect(two.routeSeals[0]).toEqual([10, 6]);
    expect(two.crossingSeals).toEqual([6, 2]);
    expect(two.summitSeals).toEqual([8, 4]);
    expect(start(4).routeSeals[0]).toEqual([12, 10, 8, 6]);
  });

  it('solo admite tiempo real: 10, 15 y 20 minutos (EX12)', () => {
    expect(engine.metadata.timeControls.TURN_BASED).toEqual([]);
    expect(engine.metadata.timeControls.REALTIME.map((one) => one.totalMs / 60_000)).toEqual([
      10, 15, 20,
    ]);
  });
});

describe('Expedición: jugar, comprar y terminar el turno (EX6)', () => {
  it('juega una carta por energía o por su efecto; el Descanso solo por energía', () => {
    const state = fixed();
    const [rest, step] = give(state, 0, 'REST', 'COAST_STEP');
    expect(rejection(state, 0, effect(rest as string))).toBe('NO_EFFECT');
    const energy = apply(state, 0, { type: 'PLAY', card: rest, mode: 'ENERGY' }).state;
    expect(energy.turn?.energy).toBe(1);
    const moved = apply(energy, 0, effect(step as string)).state;
    expect(moved.seats[0]?.positions).toEqual([1, 0, 0]);
    expect(rejection(state, 0, effect('COAST_2#1'))).toBe('CARD_NOT_IN_HAND');
    expect(rejection(state, 1, effect(step as string))).toBe('NOT_YOUR_TURN');
  });

  it('compra con energía y provisiones; lo comprado va al descarte y el hueco se repone al terminar', () => {
    const state = fixed();
    state.market[0] = 'COAST_2#1';
    state.routeDecks[0] = ['COAST_3#1'];
    give(state, 0, 'REST', 'REST', 'REST', 'REST');
    seatIn(state, 0).provisions = 1;
    expect(rejection(state, 0, { type: 'BUY', slot: 0 })).toBe('CANNOT_AFFORD');
    let next = state;
    for (const card of [...(state.seats[0]?.hand ?? [])]) {
      next = apply(next, 0, { type: 'PLAY', card, mode: 'ENERGY' }).state;
    }
    next = apply(next, 0, { type: 'SPEND', count: 1 }).state;
    expect(rejection(next, 0, { type: 'SPEND', count: 1 })).toBe('NOT_ENOUGH_PROVISIONS');
    next = apply(next, 0, { type: 'BUY', slot: 0 }).state;
    expect(next.turn?.energy).toBe(0);
    expect(next.market[0]).toBeNull();
    expect(rejection(next, 0, { type: 'BUY', slot: 0 })).toBe('MARKET_SLOT_EMPTY');
    const ended = apply(next, 0, { type: 'END_TURN' }).state;
    expect(ended.market[0]).toBe('COAST_3#1');
    expect([
      ...(ended.seats[0]?.hand ?? []),
      ...(ended.seats[0]?.deck ?? []),
      ...(ended.seats[0]?.discard ?? []),
    ]).toContain('COAST_2#1');
  });

  it('los montones básicos se compran desde los huecos 6 a 8 y se acaban', () => {
    const state = fixed();
    state.basics.SHORTCUT = ['SHORTCUT#1'];
    turnOf(state).energy = 8;
    const bought = apply(state, 0, { type: 'BUY', slot: 8 }).state;
    expect(bought.basics.SHORTCUT).toEqual([]);
    expect(rejection(bought, 0, { type: 'BUY', slot: 8 })).toBe('MARKET_SLOT_EMPTY');
  });

  it('al terminar descarta todo, roba 5 y baraja el descarte si hace falta', () => {
    const state = fixed();
    seatIn(state, 0).deck = seatIn(state, 0).deck.slice(0, 2);
    seatIn(state, 0).discard = ['CAVES_2#1', 'CAVES_2#2', 'CAVES_2#3'];
    give(state, 0, 'REST');
    const { state: next, events } = apply(state, 0, { type: 'END_TURN' });
    expect(next.seats[0]?.hand).toHaveLength(5);
    expect(events.some((event) => event.type === 'DECK_SHUFFLED')).toBe(true);
    expect(active(next)).toEqual([1]);
  });

  it('Senda abierta abarata cada compra en 1, con un mínimo de 1', () => {
    const state = fixed();
    state.market[0] = 'COAST_2#1';
    const [trail] = give(state, 0, 'OPEN_TRAIL');
    turnOf(state).energy = 4;
    const next = apply(state, 0, effect(trail as string)).state;
    expect(apply(next, 0, { type: 'BUY', slot: 0 }).state.turn?.energy).toBe(0);
  });
});

describe('Expedición: rutas y hallazgos (EX3, anexo 2)', () => {
  it('recibe los hallazgos de cada casilla que pasa', () => {
    // Tramo A en la costa: mochila en la casilla 2 y carta en la 4.
    const state = fixed();
    const [three] = give(state, 0, 'COAST_3');
    seatIn(state, 0).positions = [1, 0, 0];
    seatIn(state, 0).provisions = 6;
    const { state: next, events } = apply(state, 0, effect(three as string));
    expect(next.seats[0]?.positions[0]).toBe(4);
    expect(
      events
        .filter((event) => event.type === 'FIND_TAKEN')
        .map((event) => 'find' in event && event.find),
    ).toEqual(['BACKPACK', 'CARD']);
    // Con 6 provisiones no se pasa del máximo.
    expect(next.seats[0]?.provisions).toBe(6);
    expect(next.seats[0]?.hand).toHaveLength(1);
  });

  it('la bota deja avanzar otro explorador; con una sola opción se resuelve sola', () => {
    // Tramo G en el río: bota en la casilla 1.
    const state = fixed();
    const [step] = give(state, 0, 'RIVER_STEP');
    seatIn(state, 0).positions = [3, 3, 0];
    const next = apply(state, 0, effect(step as string)).state;
    expect(next.pending[0]).toMatchObject({ kind: 'ROUTE', source: 'BOOT', options: [0, 1, 2] });
    expect(rejection(next, 0, { type: 'END_TURN' })).toBe('PENDING_DECISION');
    const resolved = apply(next, 0, { type: 'RESOLVE', route: 0 }).state;
    expect(resolved.seats[0]?.positions).toEqual([4, 3, 1]);

    const lone = fixed();
    const [other] = give(lone, 0, 'RIVER_STEP');
    seatIn(lone, 0).positions = [FINISH, FINISH, 0];
    const auto = apply(lone, 0, effect(other as string)).state;
    expect(auto.pending).toEqual([]);
    expect(auto.seats[0]?.positions).toEqual([FINISH, FINISH, 2]);
  });

  it('un explorador se para en la llegada y no se mueve más', () => {
    const state = fixed();
    const [three, step] = give(state, 0, 'COAST_3', 'COAST_STEP');
    seatIn(state, 0).positions = [17, 0, 0];
    const next = apply(state, 0, effect(three as string)).state;
    expect(next.seats[0]?.positions[0]).toBe(FINISH);
    const again = apply(next, 0, effect(step as string)).state;
    expect(again.seats[0]?.positions[0]).toBe(FINISH);
  });
});

describe('Expedición: sellos, final y puntos (EX10, EX11, EX14)', () => {
  it('da el sello de ruta al llegar y los de travesía y cumbre al pasar los refugios', () => {
    const state = fixed();
    seatIn(state, 0).positions = [FINISH, 12, 12];
    const { state: next } = apply(state, 0, { type: 'END_TURN' });
    expect(next.seats[0]?.seals).toEqual([
      { kind: 'ROUTE', route: 'COAST', value: 10 },
      { kind: 'CROSSING', route: null, value: 6 },
      { kind: 'SUMMIT', route: null, value: 8 },
    ]);
    expect(next.routeSeals[0]).toEqual([6]);
    // Con 2 jugadores, el segundo se lleva el de menos valor.
    seatIn(next, 1).positions = [FINISH, 12, 12];
    const second = apply(next, 1, { type: 'END_TURN' }).state;
    expect(second.seats[1]?.seals.map((seal) => seal.value)).toEqual([6, 2, 4]);
  });

  it('termina cuando, tras llegar alguien a las tres llegadas, se completa la ronda', () => {
    const state = fixed(3);
    seatIn(state, 1).positions = [FINISH, FINISH, FINISH];
    turnOf(state).seat = 1;
    const last = apply(state, 1, { type: 'END_TURN' });
    expect(last.state.lastRound).toBe(true);
    expect(active(last.state)).toEqual([2]);
    const done = apply(last.state, 2, { type: 'END_TURN' }).state;
    expect(done.phase).toBe('FINISHED');
  });

  it('cuenta sellos, puntos de cartas y exploradores en el último tramo', () => {
    const state = fixed();
    seatIn(state, 0).positions = [FINISH, 15, 10];
    seatIn(state, 0).discard = ['COAST_3#1', 'CRYSTAL_VEIN#1'];
    seatIn(state, 1).positions = [FINISH, FINISH, FINISH];
    state.lastRound = true;
    turnOf(state).seat = 1;
    const done = apply(state, 1, { type: 'END_TURN' }).state;
    // El asiento 0 no tiene sellos: 2 + 2 puntos de cartas y 3 de un explorador en la casilla 15.
    expect(done.scores?.[0]).toEqual({ seals: 0, cards: 4, explorers: 3, total: 7 });
    expect(done.winners).toEqual([1]);
  });

  it('el empate lo gana quien tiene más provisiones, y si siguen empatados, los dos', () => {
    const tied = fixed();
    tied.lastRound = true;
    turnOf(tied).seat = 1;
    seatIn(tied, 0).provisions = 3;
    expect(apply(tied, 1, { type: 'END_TURN' }).state.winners).toEqual([0]);
    seatIn(tied, 0).provisions = 1;
    const both = apply(tied, 1, { type: 'END_TURN' }).state;
    expect(both.winners).toEqual([0, 1]);
    expect(engine.getStatus(both)).toMatchObject({ finished: true });
  });
});

describe('Expedición: cartas especiales (anexo 5.2)', () => {
  it('Bajamar avanza en la costa y en otra ruta, nunca otra vez en la costa', () => {
    const state = fixed();
    const [card] = give(state, 0, 'LOW_TIDE');
    const next = apply(state, 0, effect(card as string)).state;
    expect(next.pending[0]).toMatchObject({ kind: 'ROUTE', options: [1, 2] });
    expect(rejection(next, 0, { type: 'RESOLVE', route: 0 })).toBe('BAD_CHOICE');
  });

  it('Corriente avanza 2 el explorador más atrasado', () => {
    const state = fixed();
    const [card] = give(state, 0, 'CURRENT');
    seatIn(state, 0).positions = [5, 2, 8];
    expect(apply(state, 0, effect(card as string)).state.seats[0]?.positions).toEqual([5, 4, 8]);
  });

  it('Túnel lleva al siguiente refugio sin hallazgos', () => {
    const state = fixed();
    const [card] = give(state, 0, 'TUNNEL');
    seatIn(state, 0).positions = [0, 9, FINISH];
    const next = apply(state, 0, effect(card as string)).state;
    expect(next.pending[0]).toMatchObject({ kind: 'ROUTE', options: [0, 1] });
    const { state: jumped, events } = apply(next, 0, { type: 'RESOLVE', route: 0 });
    expect(jumped.seats[0]?.positions[0]).toBe(6);
    expect(events.some((event) => event.type === 'FIND_TAKEN')).toBe(false);
  });

  it('Liana da dos veces el hallazgo donde cae', () => {
    const state = fixed();
    const [card] = give(state, 0, 'VINE');
    seatIn(state, 0).positions = [1, 0, 0];
    seatIn(state, 0).provisions = 0;
    const next = apply(state, 0, effect(card as string)).state;
    const landed = apply(next, 0, { type: 'RESOLVE', route: 0 }).state;
    expect(landed.seats[0]?.provisions).toBe(2);
  });

  it('Ascenso forzado da un paso más si llega a un refugio', () => {
    const state = fixed();
    const [card] = give(state, 0, 'FORCED_CLIMB');
    seatIn(state, 0).positions = [0, 4, 0];
    const next = apply(state, 0, effect(card as string)).state;
    expect(next.seats[0]?.positions[1]).toBe(6);
    expect(next.pending[0]).toMatchObject({ kind: 'ROUTE', source: 'FORCED_CLIMB' });
  });

  it('Ceniza elimina un Descanso del juego y da 1 de energía', () => {
    const state = fixed();
    const [card] = give(state, 0, 'ASH', 'REST');
    seatIn(state, 0).discard = ['REST#99'];
    const next = apply(state, 0, effect(card as string)).state;
    expect(next.turn?.energy).toBe(1);
    const removed = apply(next, 0, { type: 'RESOLVE', from: 'DISCARD' }).state;
    expect(removed.seats[0]?.discard).toEqual([]);
    expect(removed.seats[0]?.hand.some((one) => one.startsWith('REST'))).toBe(true);
  });

  it('Eco repite la última carta jugada por su efecto, pero no otro Eco', () => {
    const state = fixed();
    const [two, echo, echo2] = give(state, 0, 'COAST_2', 'ECHO', 'ECHO');
    let next = apply(state, 0, effect(two as string)).state;
    next = apply(next, 0, effect(echo as string)).state;
    expect(next.seats[0]?.positions[0]).toBe(4);
    next = apply(next, 0, effect(echo2 as string)).state;
    expect(next.seats[0]?.positions[0]).toBe(4);
  });

  it('Géiser da 1 de energía por cada carta jugada antes, hasta 4', () => {
    const state = fixed();
    const [a, b, geyser] = give(state, 0, 'REST', 'REST', 'GEYSER');
    let next = apply(state, 0, { type: 'PLAY', card: a, mode: 'ENERGY' }).state;
    next = apply(next, 0, { type: 'PLAY', card: b, mode: 'ENERGY' }).state;
    next = apply(next, 0, effect(geyser as string)).state;
    expect(next.turn?.energy).toBe(4);
  });

  it('Fruta silvestre da una provisión por cada ruta en la que va primero o empatado', () => {
    const state = fixed();
    const [card] = give(state, 0, 'WILD_FRUIT');
    seatIn(state, 0).positions = [5, 2, 3];
    seatIn(state, 1).positions = [4, 3, 3];
    seatIn(state, 0).provisions = 0;
    expect(apply(state, 0, effect(card as string)).state.seats[0]?.provisions).toBe(2);
  });

  it('Remanso mira 3 cartas, se queda una y deja las otras en el orden elegido', () => {
    const state = fixed();
    const [card] = give(state, 0, 'BACKWATER');
    seatIn(state, 0).deck = ['CAVES_2#1', 'CAVES_3#1', 'TORCH#1', 'REST#1'];
    const next = apply(state, 0, effect(card as string)).state;
    expect(engine.getView(next, 0).looking.map((one) => one.id)).toEqual([
      'CAVES_2#1',
      'CAVES_3#1',
      'TORCH#1',
    ]);
    expect(engine.getView(next, 1).looking).toEqual([]);
    const done = apply(next, 0, {
      type: 'RESOLVE',
      card: 'CAVES_3#1',
      order: ['TORCH#1', 'CAVES_2#1'],
    }).state;
    expect(done.seats[0]?.hand).toEqual(['CAVES_3#1']);
    expect(done.seats[0]?.deck).toEqual(['TORCH#1', 'CAVES_2#1', 'REST#1']);
  });

  it('Machete roba 2 y devuelve 1 encima del mazo; Prismáticos roba 2 y descarta 2', () => {
    const state = fixed();
    const [machete, binoculars] = give(state, 0, 'MACHETE', 'BINOCULARS');
    seatIn(state, 0).deck = ['CAVES_2#1', 'CAVES_3#1', 'TORCH#1', 'REST#1'];
    let next = apply(state, 0, effect(machete as string)).state;
    next = apply(next, 0, { type: 'RESOLVE', card: 'CAVES_2#1' }).state;
    expect(next.seats[0]?.deck[0]).toBe('CAVES_2#1');
    next = apply(next, 0, effect(binoculars as string)).state;
    expect(rejection(next, 0, { type: 'RESOLVE', cards: ['CAVES_3#1'] })).toBe('BAD_CHOICE');
    next = apply(next, 0, { type: 'RESOLVE', cards: ['CAVES_3#1', 'CAVES_2#1'] }).state;
    expect(next.seats[0]?.discard).toEqual(['CAVES_3#1', 'CAVES_2#1']);
  });

  it('Remo compartido hace avanzar 1 en la costa al rival elegido', () => {
    const state = fixed(3);
    const [card] = give(state, 0, 'SHARED_OAR');
    const next = apply(state, 0, effect(card as string)).state;
    expect(next.seats[0]?.positions[0]).toBe(3);
    expect(next.pending[0]).toMatchObject({ kind: 'RIVAL', options: [1, 2] });
    const done = apply(next, 0, { type: 'RESOLVE', seat: 2 }).state;
    expect(done.seats[2]?.positions[0]).toBe(2);
  });
});

describe('Expedición: la Crecida y los descartes de los rivales (EX8)', () => {
  it('los rivales con cartas eligen a la vez qué descartan y el turno vuelve', () => {
    const state = fixed(3);
    const [flood] = give(state, 0, 'FLOOD');
    const [one] = give(state, 1, 'REST', 'CAVES_2');
    const next = apply(state, 0, effect(flood as string)).state;
    // El asiento 2 no tiene cartas, así que no entra.
    expect(active(next)).toEqual([1]);
    expect(rejection(next, 0, { type: 'END_TURN' })).toBe('NOT_YOUR_TURN');
    expect(rejection(next, 1, { type: 'END_TURN' })).toBe('PENDING_DECISION');
    const done = apply(next, 1, { type: 'DISCARD', card: one }).state;
    expect(done.seats[1]?.discard).toEqual([one]);
    expect(active(done)).toEqual([0]);
    expect(rejection(done, 0, { type: 'DISCARD', card: 'REST#1' })).toBe('NO_PENDING_DECISION');
  });

  it('si un rival se retira mientras elige, deja de esperarse', () => {
    const state = fixed(3);
    const [flood] = give(state, 0, 'FLOOD');
    give(state, 1, 'REST');
    give(state, 2, 'REST');
    const next = apply(state, 0, effect(flood as string)).state;
    expect(active(next)).toEqual([1, 2]);
    const retired = engine.retireSeat(next, 1, 'TIMEOUT').state;
    expect(active(retired)).toEqual([2]);
  });
});

describe('Expedición: retiradas (EX13)', () => {
  it('con 2, gana el otro', () => {
    const state = start(2);
    const { state: next } = engine.retireSeat(state, 0, 'RESIGNATION');
    expect(engine.getStatus(next)).toMatchObject({
      finished: true,
      results: [
        { seat: 0, outcome: 'LOSS' },
        { seat: 1, outcome: 'WIN' },
      ],
    });
  });

  it('con 3, sus cartas salen del juego, pierde el turno y la partida sigue', () => {
    const state = start(3);
    const { state: next } = engine.retireSeat(state, 0, 'ABANDONMENT');
    expect(next.seats[0]).toMatchObject({ retired: true, hand: [], deck: [], discard: [] });
    expect(active(next)).toEqual([1]);
    expect(candidateActions(next, 0)).toEqual([]);
  });
});

describe('Expedición: lo que ve cada uno (EX9)', () => {
  it('cada uno ve su mano, pero no la de los demás ni el orden de los mazos', () => {
    const state = start(2);
    const mine = engine.getView(state, 0);
    const theirs = engine.getView(state, 1);
    const spectator: ExpeditionView = engine.getView(state, null);
    expect(mine.hand.map((card) => card.id)).toEqual(state.seats[0]?.hand);
    expect(theirs.hand.map((card) => card.id)).toEqual(state.seats[1]?.hand);
    expect(spectator.hand).toEqual([]);
    const text = JSON.stringify(theirs);
    for (const card of [...(state.seats[0]?.hand ?? []), ...(state.seats[0]?.deck ?? [])]) {
      expect(text).not.toContain(`"${card}"`);
    }
    // Pero sí qué cartas tiene cada uno, por tipo.
    expect(theirs.seats[0]?.owned.reduce((sum, entry) => sum + entry.count, 0)).toBe(10);
  });

  it('los eventos no dicen qué carta se roba', () => {
    const state = start(2);
    const { events } = apply(state, 0, { type: 'END_TURN' });
    const text = JSON.stringify(events);
    for (const card of apply(state, 0, { type: 'END_TURN' }).state.seats[0]?.hand ?? []) {
      expect(text).not.toContain(`"${card}"`);
    }
  });
});

describe('Expedición: simulación de equilibrio (EX4)', () => {
  it('las partidas terminan con un ganador en un número razonable de turnos', () => {
    for (const playerCount of [2, 3, 4]) {
      const record = playGame(playerCount, `fin-${playerCount}`, Array(playerCount).fill('GREEDY'));
      expect(record).not.toBeNull();
      expect(record?.winners.length).toBeGreaterThan(0);
      expect(record?.turns).toBeGreaterThan(8);
      expect(record?.turns).toBeLessThan(30);
    }
  });

  it('el ganador hace entre 30 y 60 puntos de media, y nadie gana siempre', () => {
    const report = simulate({ games: 40, playerCount: 3, seed: 'equilibrio' });
    expect(report.unfinished).toBe(0);
    expect(report.winner.mean).toBeGreaterThan(30);
    expect(report.winner.mean).toBeLessThan(60);
    for (const wins of report.winsBySeat) expect(wins).toBeGreaterThan(4);
  });

  it('juega también al azar sin quedarse sin jugadas', () => {
    expect(playGame(3, 'azar', ['RANDOM', 'GREEDY', 'RANDOM'], 20_000)).not.toBeNull();
  });
});
