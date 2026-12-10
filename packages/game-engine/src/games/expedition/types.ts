/**
 * Expedición 1.0.0: los tipos que ven la plataforma y el frontend (ADR-024 y
 * anexo del catálogo, versión 0.1).
 *
 * Este archivo contiene solo tipos. Es la entrada `expedition` del paquete, y
 * el frontend la importa para conocer la forma de las acciones, de los
 * eventos y de la vista sin recibir el código del juego (ADR-014, K7).
 */

/** Nombre corto del juego (ADR-011, convención 9.6). */
export type ExpeditionSlug = 'expedition';

/** Las cinco rutas. Cada partida usa tres (EX5). */
export type ExpeditionRoute = 'COAST' | 'JUNGLE' | 'VOLCANO' | 'RIVER' | 'CAVES';

/** Los nueve tramos, de la A a la I (anexo, sección 2). */
export type ExpeditionSegment = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';

/** Los hallazgos: una provisión, robar una carta o un paso extra. */
export type ExpeditionFind = 'BACKPACK' | 'CARD' | 'BOOT';

/** Los tres montones básicos del mercado. */
export type ExpeditionBasic = 'CANTEEN' | 'BINOCULARS' | 'SHORTCUT';

/** Las cartas especiales, cuatro por ruta (anexo, sección 5.2). */
export type ExpeditionSpecial =
  | 'LOW_TIDE'
  | 'BOTTLE'
  | 'SHELLFISH'
  | 'SHARED_OAR'
  | 'VINE'
  | 'MACHETE'
  | 'WILD_FRUIT'
  | 'OPEN_TRAIL'
  | 'FORCED_CLIMB'
  | 'FUMAROLE'
  | 'GEYSER'
  | 'ASH'
  | 'CURRENT'
  | 'BACKWATER'
  | 'RIVER_FISHING'
  | 'FLOOD'
  | 'TUNNEL'
  | 'TORCH'
  | 'CRYSTAL_VEIN'
  | 'ECHO';

/** Las cartas de avanzar de cada ruta: Paso (1), avance 2 y avance 3. */
export type ExpeditionAdvance = `${ExpeditionRoute}_${'STEP' | '2' | '3'}`;

/** Un tipo de carta. Varias cartas pueden tener el mismo tipo. */
export type ExpeditionCardType = 'REST' | ExpeditionBasic | ExpeditionAdvance | ExpeditionSpecial;

/** Cómo es una carta, sin su identificador. */
export interface ExpeditionCardInfo {
  readonly type: ExpeditionCardType;
  /** La ruta a la que pertenece, o `null` si es básica. */
  readonly route: ExpeditionRoute | null;
  /** El coste en energía, o `null` si no se compra (Descanso y Paso). */
  readonly cost: number | null;
  readonly points: number;
}

/** Una carta concreta. El identificador es único en la partida. */
export interface ExpeditionCardView extends ExpeditionCardInfo {
  readonly id: string;
}

/** Los sellos: uno por ruta, y los de travesía y cumbre (EX3, EX10). */
export type ExpeditionSealKind = 'ROUTE' | 'CROSSING' | 'SUMMIT';

export interface ExpeditionSeal {
  readonly kind: ExpeditionSealKind;
  /** La ruta, solo en los sellos de ruta. */
  readonly route: ExpeditionRoute | null;
  readonly value: number;
}

/** Opciones de la sala. La versión 1 no tiene ninguna. */
export type ExpeditionSettings = Readonly<Record<string, never>>;

/**
 * Las decisiones que abre una carta o un hallazgo (EX7). Las resuelve el
 * asiento que juega, salvo `RIVAL_DISCARD`, que resuelven los rivales (EX8).
 */
export type ExpeditionPending =
  | {
      /** Elegir una de las tres rutas, por su índice, para avanzar o saltar. */
      readonly kind: 'ROUTE';
      readonly source: ExpeditionCardType | 'BOOT';
      /** Lo que hace: avanzar unas casillas o saltar al siguiente refugio. */
      readonly move: 'ADVANCE' | 'TUNNEL';
      readonly steps: number;
      /** Si el hallazgo de la casilla donde cae se recibe dos veces (Liana). */
      readonly double: boolean;
      /** Los índices de ruta que se pueden elegir. */
      readonly options: readonly number[];
    }
  | { readonly kind: 'RIVAL'; readonly options: readonly number[] }
  | {
      /** Descartar cartas de la mano: un número exacto, o las que quiera, ganando 1 de energía por cada una. */
      readonly kind: 'DISCARD';
      readonly count: number | null;
    }
  | { readonly kind: 'TOP' }
  | { readonly kind: 'LOOK'; readonly count: number }
  | { readonly kind: 'ASH' }
  | { readonly kind: 'RIVAL_DISCARD'; readonly seats: readonly number[] };

/** Las acciones. `DISCARD` es la única de los rivales (EX8). */
export type ExpeditionAction =
  | { readonly type: 'PLAY'; readonly card: string; readonly mode: 'EFFECT' | 'ENERGY' }
  | { readonly type: 'SPEND'; readonly count: number }
  | { readonly type: 'BUY'; readonly slot: number }
  | {
      readonly type: 'RESOLVE';
      readonly route?: number;
      readonly seat?: number;
      readonly cards?: readonly string[];
      readonly card?: string;
      readonly order?: readonly string[];
      readonly from?: 'HAND' | 'DISCARD';
    }
  | { readonly type: 'DISCARD'; readonly card: string }
  | { readonly type: 'END_TURN' };

/** Los motivos de rechazo propios del juego (EX16), con `INVALID_ACTION`. */
export type ExpeditionRejectionReason =
  | 'MALFORMED_ACTION'
  | 'CARD_NOT_IN_HAND'
  | 'NO_EFFECT'
  | 'CANNOT_AFFORD'
  | 'MARKET_SLOT_EMPTY'
  | 'NOT_ENOUGH_PROVISIONS'
  | 'PENDING_DECISION'
  | 'NO_PENDING_DECISION'
  | 'BAD_CHOICE';

/** Los eventos, todos públicos (M8): no dicen qué carta se roba. */
export type ExpeditionEvent =
  | {
      readonly type: 'CARD_PLAYED';
      readonly seat: number;
      readonly card: ExpeditionCardType;
      readonly mode: 'EFFECT' | 'ENERGY';
    }
  | { readonly type: 'ENERGY_GAINED'; readonly seat: number; readonly amount: number }
  | { readonly type: 'PROVISIONS_CHANGED'; readonly seat: number; readonly provisions: number }
  | {
      readonly type: 'CARD_BOUGHT';
      readonly seat: number;
      readonly card: ExpeditionCardType;
      readonly cost: number;
    }
  | { readonly type: 'CARD_GAINED'; readonly seat: number; readonly card: ExpeditionCardType }
  | { readonly type: 'MARKET_REFILLED'; readonly slot: number; readonly card: ExpeditionCardType }
  | {
      readonly type: 'EXPLORER_MOVED';
      readonly seat: number;
      readonly route: number;
      readonly from: number;
      readonly to: number;
    }
  | {
      readonly type: 'FIND_TAKEN';
      readonly seat: number;
      readonly route: number;
      readonly find: ExpeditionFind;
    }
  | { readonly type: 'CARDS_DRAWN'; readonly seat: number; readonly count: number }
  | { readonly type: 'DECK_SHUFFLED'; readonly seat: number }
  | { readonly type: 'CARD_TO_DECK'; readonly seat: number }
  | { readonly type: 'DISCARD_REQUESTED'; readonly seats: readonly number[] }
  | { readonly type: 'CARD_DISCARDED'; readonly seat: number; readonly card: ExpeditionCardType }
  | { readonly type: 'CARD_REMOVED'; readonly seat: number; readonly card: ExpeditionCardType }
  | { readonly type: 'SEAL_EARNED'; readonly seat: number; readonly seal: ExpeditionSeal }
  | { readonly type: 'TURN_ENDED'; readonly seat: number }
  | { readonly type: 'LAST_ROUND'; readonly seat: number }
  | { readonly type: 'SEAT_RETIRED'; readonly seat: number }
  | { readonly type: 'GAME_SCORED'; readonly scores: readonly ExpeditionScoreView[] };

/** El desglose de los puntos de un jugador (EX14). */
export interface ExpeditionScoreView {
  readonly seals: number;
  readonly cards: number;
  readonly explorers: number;
  readonly total: number;
}

export interface ExpeditionRouteView {
  readonly route: ExpeditionRoute;
  /** Los tres tramos, en orden. */
  readonly segments: readonly ExpeditionSegment[];
  /** El hallazgo de cada casilla, de la 0 a la 18. */
  readonly finds: readonly (ExpeditionFind | null)[];
  /** Cuántas cartas quedan en el mazo de la ruta. */
  readonly deckCount: number;
  /** Los sellos de la ruta que quedan, de más a menos valor. */
  readonly seals: readonly number[];
}

export interface ExpeditionSeatView {
  /** La casilla de cada explorador, por índice de ruta. */
  readonly positions: readonly number[];
  readonly provisions: number;
  readonly seals: readonly ExpeditionSeal[];
  readonly handCount: number;
  readonly deckCount: number;
  readonly discard: readonly ExpeditionCardView[];
  /** Todas las cartas que tiene, por tipo (EX9). */
  readonly owned: readonly { readonly type: ExpeditionCardType; readonly count: number }[];
  readonly retired: boolean;
  /** Los puntos que lleva ahora; al final, los definitivos. */
  readonly score: ExpeditionScoreView;
}

export interface ExpeditionView {
  readonly playerCount: number;
  readonly phase: 'TURNS' | 'FINISHED';
  /** Las tres rutas de la partida (EX5). */
  readonly routes: readonly ExpeditionRouteView[];
  /**
   * El mercado: seis huecos de ruta (dos por ruta, en el orden de las rutas)
   * y los tres montones básicos, en los huecos 6, 7 y 8.
   */
  readonly market: readonly {
    readonly slot: number;
    readonly card: ExpeditionCardView | null;
    /** Cuántas quedan, en los montones básicos. */
    readonly count: number | null;
  }[];
  readonly crossingSeals: readonly number[];
  readonly summitSeals: readonly number[];
  readonly seats: readonly ExpeditionSeatView[];
  readonly turn: {
    readonly seat: number;
    readonly energy: number;
    readonly discount: boolean;
    readonly played: readonly ExpeditionCardView[];
  } | null;
  /** Si alguien ya llegó al final de las tres rutas y se juega la última ronda (EX11). */
  readonly lastRound: boolean;
  /** La mano de quien mira; vacía para quien no juega. */
  readonly hand: readonly ExpeditionCardView[];
  /** La decisión pendiente, si la hay. */
  readonly pending: ExpeditionPending | null;
  /** Las cartas que mira con Remanso, solo para quien decide. */
  readonly looking: readonly ExpeditionCardView[];
  readonly winners: readonly number[];
}
