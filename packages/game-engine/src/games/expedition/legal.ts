/**
 * Expedición 1.0.0: las jugadas posibles de un asiento. Las usan la
 * comprobación común, las pruebas y la simulación; la plataforma no.
 */
import type { Seat } from '../../contract.js';
import { BASICS } from './catalog.js';
import { cardType, MARKET_ROUTE_SLOTS, seatOf, type ExpeditionState } from './rules.js';
import type { ExpeditionAction } from './types.js';

function combinations<T>(items: readonly T[], size: number): T[][] {
  if (size === 0) return [[]];
  const result: T[][] = [];
  items.forEach((item, index) => {
    for (const rest of combinations(items.slice(index + 1), size - 1)) result.push([item, ...rest]);
  });
  return result;
}

function permutations<T>(items: readonly T[]): T[][] {
  if (items.length <= 1) return [[...items]];
  return items.flatMap((item, index) =>
    permutations([...items.slice(0, index), ...items.slice(index + 1)]).map((rest) => [
      item,
      ...rest,
    ]),
  );
}

export function candidateActions(state: ExpeditionState, seat: Seat): ExpeditionAction[] {
  if (state.phase === 'FINISHED' || !state.turn) return [];
  const one = seatOf(state, seat);
  const head = state.pending[0];
  if (head?.kind === 'RIVAL_DISCARD') {
    return head.seats.includes(seat) ? one.hand.map((card) => ({ type: 'DISCARD', card })) : [];
  }
  if (state.turn.seat !== seat) return [];
  if (head) {
    switch (head.kind) {
      case 'ROUTE':
        return head.options.map((route) => ({ type: 'RESOLVE', route }));
      case 'RIVAL':
        return head.options.map((rival) => ({ type: 'RESOLVE', seat: rival }));
      case 'DISCARD':
        if (head.count !== null) {
          return combinations(one.hand, head.count).map((cards) => ({ type: 'RESOLVE', cards }));
        }
        return [
          { type: 'RESOLVE', cards: [] },
          { type: 'RESOLVE', cards: one.hand.filter((card) => cardType(card) === 'REST') },
          { type: 'RESOLVE', cards: [...one.hand] },
          ...one.hand.map((card) => ({ type: 'RESOLVE' as const, cards: [card] })),
        ];
      case 'TOP':
        return one.hand.map((card) => ({ type: 'RESOLVE', card }));
      case 'LOOK':
        return state.turn.looking.flatMap((card) =>
          permutations(state.turn?.looking.filter((other) => other !== card) ?? []).map(
            (order) => ({
              type: 'RESOLVE' as const,
              card,
              order,
            }),
          ),
        );
      case 'ASH':
        return [
          { type: 'RESOLVE', from: 'HAND' },
          { type: 'RESOLVE', from: 'DISCARD' },
        ];
    }
  }
  const slots = Array.from({ length: MARKET_ROUTE_SLOTS + BASICS.length }, (_, slot) => slot);
  return [
    ...one.hand.flatMap((card) => [
      { type: 'PLAY' as const, card, mode: 'EFFECT' as const },
      { type: 'PLAY' as const, card, mode: 'ENERGY' as const },
    ]),
    ...(one.provisions > 0 ? [{ type: 'SPEND' as const, count: 1 }] : []),
    ...slots.map((slot) => ({ type: 'BUY' as const, slot })),
    { type: 'END_TURN' },
  ];
}
