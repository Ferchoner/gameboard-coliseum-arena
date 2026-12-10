/**
 * Expedición 1.0.0: el catálogo propio (anexo del ADR-024, versión 0.1).
 */
import type {
  ExpeditionBasic,
  ExpeditionCardInfo,
  ExpeditionCardType,
  ExpeditionFind,
  ExpeditionRoute,
  ExpeditionSegment,
  ExpeditionSpecial,
} from './types.js';

export const ROUTES: readonly ExpeditionRoute[] = ['COAST', 'JUNGLE', 'VOLCANO', 'RIVER', 'CAVES'];

export const SEGMENTS: readonly ExpeditionSegment[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

/** Casillas de una ruta (anexo, sección 1). */
export const FIRST_REFUGE = 6;
export const SECOND_REFUGE = 12;
export const FINISH = 18;
export const MAX_PROVISIONS = 6;
export const HAND_SIZE = 5;
export const ROUTES_PER_GAME = 3;

/** Dónde empiezan los exploradores, según los jugadores (EX5). */
export const START_POSITION: Readonly<Record<number, number>> = { 2: 0, 3: 1, 4: 3 };

/** Los hallazgos de cada tramo, por casilla del 1 al 5 (anexo, sección 2). */
export const SEGMENT_FINDS: Readonly<
  Record<ExpeditionSegment, readonly (ExpeditionFind | null)[]>
> = {
  A: [null, 'BACKPACK', null, 'CARD', null],
  B: ['CARD', null, null, null, 'BOOT'],
  C: [null, null, 'BOOT', null, 'BACKPACK'],
  D: ['BACKPACK', null, null, 'CARD', null],
  E: [null, 'CARD', null, null, 'BOOT'],
  F: [null, 'BOOT', 'BACKPACK', null, null],
  G: ['BOOT', null, null, 'BACKPACK', null],
  H: [null, null, 'CARD', null, 'BACKPACK'],
  I: [null, 'CARD', null, 'BOOT', null],
};

/** Los sellos según los jugadores, de más a menos valor (anexo, sección 3). */
export const ROUTE_SEALS: Readonly<Record<number, readonly number[]>> = {
  2: [10, 6],
  3: [10, 8, 6],
  4: [12, 10, 8, 6],
};
export const CROSSING_SEALS: Readonly<Record<number, readonly number[]>> = {
  2: [6, 2],
  3: [6, 4, 2],
  4: [6, 4, 2],
};
export const SUMMIT_SEALS: Readonly<Record<number, readonly number[]>> = {
  2: [8, 4],
  3: [8, 6, 4],
  4: [8, 6, 4],
};

/** Las cartas básicas: cuántas hay, coste y puntos (anexo, sección 4). */
export const BASICS: readonly ExpeditionBasic[] = ['CANTEEN', 'BINOCULARS', 'SHORTCUT'];
export const BASIC_COUNTS: Readonly<Record<ExpeditionBasic, number>> = {
  CANTEEN: 14,
  BINOCULARS: 14,
  SHORTCUT: 8,
};
export const RESTS_PER_PLAYER = 7;

/** Las especiales de cada ruta, en el orden del anexo: movimiento, mano, recursos y mazo o rivales. */
export const SPECIALS: Readonly<Record<ExpeditionRoute, readonly ExpeditionSpecial[]>> = {
  COAST: ['LOW_TIDE', 'BOTTLE', 'SHELLFISH', 'SHARED_OAR'],
  JUNGLE: ['VINE', 'MACHETE', 'WILD_FRUIT', 'OPEN_TRAIL'],
  VOLCANO: ['FORCED_CLIMB', 'FUMAROLE', 'GEYSER', 'ASH'],
  RIVER: ['CURRENT', 'BACKWATER', 'RIVER_FISHING', 'FLOOD'],
  CAVES: ['TUNNEL', 'TORCH', 'CRYSTAL_VEIN', 'ECHO'],
};

/** Coste y puntos de las especiales (anexo, sección 5.2). */
const SPECIAL_VALUES: Readonly<Record<ExpeditionSpecial, readonly [number, number]>> = {
  LOW_TIDE: [5, 1],
  BOTTLE: [3, 0],
  SHELLFISH: [3, 0],
  SHARED_OAR: [2, 0],
  VINE: [5, 1],
  MACHETE: [3, 0],
  WILD_FRUIT: [3, 0],
  OPEN_TRAIL: [4, 0],
  FORCED_CLIMB: [5, 1],
  FUMAROLE: [4, 0],
  GEYSER: [3, 1],
  ASH: [3, 0],
  CURRENT: [5, 1],
  BACKWATER: [3, 0],
  RIVER_FISHING: [3, 0],
  FLOOD: [5, 1],
  TUNNEL: [6, 1],
  TORCH: [2, 0],
  CRYSTAL_VEIN: [3, 2],
  ECHO: [4, 1],
};

/** Cuántas cartas de cada clase hay en el mazo de una ruta (anexo, sección 5). */
export const STEPS_PER_ROUTE = 4;
export const ADVANCE_2_PER_ROUTE = 7;
export const ADVANCE_3_PER_ROUTE = 5;
export const COPIES_PER_SPECIAL = 3;

function buildInfo(): Record<ExpeditionCardType, ExpeditionCardInfo> {
  const info: Partial<Record<ExpeditionCardType, ExpeditionCardInfo>> = {
    REST: { type: 'REST', route: null, cost: null, points: 0 },
    CANTEEN: { type: 'CANTEEN', route: null, cost: 2, points: 0 },
    BINOCULARS: { type: 'BINOCULARS', route: null, cost: 3, points: 0 },
    SHORTCUT: { type: 'SHORTCUT', route: null, cost: 4, points: 0 },
  };
  for (const route of ROUTES) {
    info[`${route}_STEP`] = { type: `${route}_STEP`, route, cost: null, points: 0 };
    info[`${route}_2`] = { type: `${route}_2`, route, cost: 5, points: 1 };
    info[`${route}_3`] = { type: `${route}_3`, route, cost: 8, points: 2 };
    for (const special of SPECIALS[route]) {
      const [cost, points] = SPECIAL_VALUES[special];
      info[special] = { type: special, route, cost, points };
    }
  }
  return info as Record<ExpeditionCardType, ExpeditionCardInfo>;
}

export const CARD_INFO: Readonly<Record<ExpeditionCardType, ExpeditionCardInfo>> = buildInfo();

export const CARD_TYPES = Object.keys(CARD_INFO) as ExpeditionCardType[];

/** El identificador de una carta es su tipo y un número: `COAST_2#3`. */
export const cardId = (type: ExpeditionCardType, index: number) => `${type}#${index}`;

export function typeOf(id: string): ExpeditionCardType | null {
  const hash = id.indexOf('#');
  if (hash <= 0) return null;
  const type = id.slice(0, hash);
  const index = id.slice(hash + 1);
  if (!/^[1-9]\d{0,2}$/.test(index)) return null;
  return type in CARD_INFO ? (type as ExpeditionCardType) : null;
}

/** Las cartas del mazo de una ruta, sin los Pasos (anexo, sección 5). */
export function routeDeckCards(route: ExpeditionRoute): string[] {
  const cards: string[] = [];
  for (let index = 1; index <= ADVANCE_2_PER_ROUTE; index += 1)
    cards.push(cardId(`${route}_2`, index));
  for (let index = 1; index <= ADVANCE_3_PER_ROUTE; index += 1)
    cards.push(cardId(`${route}_3`, index));
  for (const special of SPECIALS[route]) {
    for (let index = 1; index <= COPIES_PER_SPECIAL; index += 1) cards.push(cardId(special, index));
  }
  return cards;
}

/** Cuántas casillas avanza la carta en su propia ruta, si es una de avanzar. */
export function advanceOf(type: ExpeditionCardType): number | null {
  if (type.endsWith('_STEP')) return 1;
  if (type.endsWith('_2')) return 2;
  if (type.endsWith('_3')) return 3;
  return null;
}

/** El hallazgo de una casilla de una ruta con sus tres tramos. */
export function findAt(
  segments: readonly ExpeditionSegment[],
  position: number,
): ExpeditionFind | null {
  for (const [index, start] of [1, 7, 13].entries()) {
    if (position >= start && position < start + 5) {
      const segment = segments[index];
      return segment ? (SEGMENT_FINDS[segment][position - start] ?? null) : null;
    }
  }
  return null;
}
