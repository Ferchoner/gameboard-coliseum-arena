/**
 * Mareas 2.0.0: los tipos que ven la plataforma y el frontend (ADR-023 y
 * anexo del catálogo, versión 0.4).
 *
 * Este archivo contiene solo tipos. Es la entrada `tides-v2` del paquete, y el
 * frontend la importa para conocer la forma de las acciones, de los eventos
 * y de la vista sin recibir el código del juego (ADR-014, K7).
 */

/** Nombre corto del juego (ADR-011, convención 9.6). Es el mismo que el de la 1.0.0. */
export type TidesSlug = 'tides';

/** Las cuatro estaciones. */
export type TidesSeason = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';

/** Las caras de una barca: red, ancla y vela, dos de cada. */
export type TidesBoatFace = 'NET' | 'ANCHOR' | 'SAIL';

/** Las caras de un dado de elemento: agua, fuego y aire, dos de cada. */
export type TidesElementFace = 'WATER' | 'FIRE' | 'AIR';

export type TidesFace = TidesBoatFace | TidesElementFace;

export type TidesDieKind = 'BOAT' | 'ELEMENT';

/** Los ingredientes básicos. */
export type TidesBasic = 'FISH' | 'SALT' | 'ALGAE';

/** Los ingredientes, con la perla, que vale por cualquiera al cumplir un encargo. */
export type TidesIngredient = TidesBasic | 'PEARL';

/** Lo que da una casilla de isla: un ingrediente básico o subir un ave a bordo. */
export type TidesReward = TidesBasic | 'BIRD';

export type TidesIngredients = Readonly<Record<TidesIngredient, number>>;

/** Las cinco casillas del puerto. Las dos `ANY` nunca se ocupan. */
export type TidesPortSpace = 'ANY_1' | 'ANY_2' | 'WATER' | 'FIRE' | 'AIR';

/** Las dos caras del puerto: pleamar en las rondas impares y bajamar en las pares. */
export type TidesPortSide = 'HIGH' | 'LOW';

/** Las seis aves. La especie es solo el nombre: ninguna regla la usa. */
export type TidesBirdSpecies = 'TERN' | 'GULL' | 'PELICAN' | 'PUFFIN' | 'CORMORANT' | 'ALBATROSS';

/** Los nueve usos de un encargo. */
export type TidesOrderUse =
  | 'TURN_DIE'
  | 'REROLL'
  | 'DOUBLE_SHIFT'
  | 'TOW'
  | 'CROSS'
  | 'MOOR'
  | 'MOOR_ELEMENT'
  | 'RETURN_BOAT'
  | 'BURN';

/** Lo que hace la casilla propia de un ave. */
export type TidesBirdSpaceEffect =
  | { readonly type: 'GAIN'; readonly gain: Readonly<Partial<Record<TidesIngredient, number>>> }
  | { readonly type: 'POINTS'; readonly points: number }
  | { readonly type: 'MOVE_BOAT' };

/**
 * El poder de un ave, que vale mientras está a bordo (anexo 0.4, sección 5).
 *
 * - `SWAP_TO_PEARL`: al obtener uno o más de `ingredient`, uno se cambia por perla.
 * - `PEARL_PER_ACTIVE`: al final de la ronda, una perla por cada ave a bordo de `season`.
 * - `PEARL_ON_BURN`: cada vez que quemas, una perla.
 * - `PEARL_FOR_BIRD`: al subir un ave, puedes tomar una perla en su lugar.
 * - `BURN_ON_PLACE`: al colocar un dado en una casilla de `season` (o en el puerto), puedes quemar.
 * - `SET_ELEMENT`: una vez por turno, un dado de elemento de tu reserva pasa a `face`.
 * - `EXTRA_ON_PLACE`: al colocar una barca en una casilla de `season` y recoger, uno más.
 * - `EXTRA_IN_PORT`: al colocar en el puerto, un ingrediente más a elegir.
 * - `SPACE`: casilla propia para un dado de tipo `die`, con su efecto.
 * - `POINTS_ON_CLAIM`: 2 puntos por cada isla de `season` que reclamas.
 * - `PEARLS_FOR_POINTS`: al final de la ronda, puedes cambiar 1 o 2 perlas por 2 o 4 puntos.
 * - `SETS_FOR_POINTS`: al final de la ronda, puedes cambiar 2 o 3 iguales por 2 o 4 puntos.
 * - `POINT_ON_USE`: un punto al usar un encargo.
 * - `POINT_ON_BOARD`: un punto al subir otra ave a bordo.
 */
export type TidesBirdPower =
  | { readonly kind: 'SWAP_TO_PEARL'; readonly ingredient: TidesBasic }
  | { readonly kind: 'PEARL_PER_ACTIVE'; readonly season: TidesSeason }
  | { readonly kind: 'PEARL_ON_BURN' }
  | { readonly kind: 'PEARL_FOR_BIRD' }
  | { readonly kind: 'BURN_ON_PLACE'; readonly season: TidesSeason | 'PORT' }
  | { readonly kind: 'SET_ELEMENT'; readonly face: TidesElementFace }
  | { readonly kind: 'EXTRA_ON_PLACE'; readonly season: TidesSeason }
  | { readonly kind: 'EXTRA_IN_PORT' }
  | {
      readonly kind: 'SPACE';
      readonly die: TidesDieKind;
      readonly effect: TidesBirdSpaceEffect;
    }
  | { readonly kind: 'POINTS_ON_CLAIM'; readonly season: TidesSeason }
  | { readonly kind: 'PEARLS_FOR_POINTS' }
  | { readonly kind: 'SETS_FOR_POINTS' }
  | { readonly kind: 'POINT_ON_USE' }
  | { readonly kind: 'POINT_ON_BOARD' };

/** Cuándo actúa un ave (anexo 0.4, sección 5). */
export type TidesBirdTiming = 'ON_PLAY' | 'ROUND_END' | 'SPACE';

/** Una casilla de isla del catálogo, con su estación. */
export interface TidesIslandSpaceCard {
  readonly figure: TidesBoatFace;
  readonly reward: TidesReward;
  readonly season: TidesSeason;
}

export interface TidesIslandCard {
  readonly id: string;
  /** Las estaciones de la isla: una, o dos si cada casilla lleva la suya. */
  readonly seasons: readonly TidesSeason[];
  /** Desde cuántos jugadores entra en el mazo: 2, 3 o 4. */
  readonly minPlayers: number;
  readonly spaces: readonly TidesIslandSpaceCard[];
  readonly points: number;
}

export interface TidesBirdCard {
  readonly id: string;
  readonly species: TidesBirdSpecies;
  /** El número que distingue dos aves de la misma especie y estación; `null` si es la única. */
  readonly number: number | null;
  readonly season: TidesSeason;
  readonly timing: TidesBirdTiming;
  readonly power: TidesBirdPower;
}

export interface TidesOrderCard {
  readonly id: string;
  /** Lo que cuesta, por ingrediente básico. La perla vale por cualquiera. */
  readonly cost: Readonly<Record<TidesBasic, number>>;
  readonly points: number;
  readonly use: TidesOrderUse;
}

/** El juego no tiene opciones en esta versión (ADR-023, MA11). */
export type TidesSettings = Record<string, never>;

/**
 * Dónde se pone un dado.
 *
 * - `ISLAND`: una casilla de una isla de la fila (`island` es su posición en la fila).
 * - `PORT`: una casilla del puerto.
 * - `BIRD`: la casilla propia de un ave a bordo del propio asiento.
 */
export type TidesTarget =
  | { readonly kind: 'ISLAND'; readonly island: number; readonly space: number }
  | { readonly kind: 'PORT'; readonly space: TidesPortSpace }
  | { readonly kind: 'BIRD'; readonly bird: string };

/**
 * Colocar un dado de la reserva propia (MA6). `force` paga el forzado de una
 * barca en una casilla de isla de otra figura: el ingrediente de la casilla
 * o una perla; en una casilla de ave, solo perla. Forzar no recoge.
 */
export interface TidesPlaceAction {
  readonly type: 'PLACE';
  readonly die: string;
  readonly target: TidesTarget;
  readonly force?: TidesIngredient;
}

/** Lo que se paga al cumplir un encargo. Tiene que cubrir el coste justo. */
export type TidesPayment = Readonly<Record<TidesIngredient, number>>;

/** Cumplir un encargo del mercado o uno apalabrado propio (una vez por turno). */
export interface TidesFulfilAction {
  readonly type: 'FULFIL';
  readonly order: string;
  readonly payment: TidesPayment;
}

/**
 * Usar un encargo de la mano (una vez por turno). Lo que lleva depende del uso:
 *
 * - `TURN_DIE`: `die` (de la reserva propia) y `face`.
 * - `REROLL`: `dice`, los de la reserva propia que se vuelven a tirar.
 * - `DOUBLE_SHIFT`: nada.
 * - `TOW`: `die` (una barca en una isla) y `to` (casilla vacía de isla).
 * - `CROSS`: `dice`, dos barcas en islas con la misma cara.
 * - `MOOR`: `die`, cualquier dado colocado.
 * - `MOOR_ELEMENT`: `die`, un dado de elemento colocado.
 * - `RETURN_BOAT`: `die`, una barca propia colocada.
 * - `BURN`: `to`, la casilla vacía de isla que se quema.
 */
export interface TidesUseAction {
  readonly type: 'USE';
  readonly order: string;
  readonly die?: string;
  readonly dice?: readonly string[];
  readonly face?: TidesFace;
  readonly to?: { readonly island: number; readonly space: number };
}

/** Poner un dado de elemento de la reserva en la cara de un ave (`SET_ELEMENT`). */
export interface TidesSetFaceAction {
  readonly type: 'SET_FACE';
  readonly bird: string;
  readonly die: string;
}

/** Dejar anidar un ave suelta en una isla reclamada de su estación. */
export interface TidesNestAction {
  readonly type: 'NEST';
  readonly bird: string;
  readonly island: string;
}

/**
 * Resolver la decisión pendiente (MA7). Lo que lleva depende de la decisión:
 *
 * - `BOARD_BIRD`: `season`, el montón del que sube el ave, o `pearl` si un ave lo permite.
 * - `RELEASE_BIRD`: `bird`, el ave que se suelta.
 * - `CHOOSE_INGREDIENTS`: `ingredients`, uno.
 * - `TO_PEARLS`: `give`, los ingredientes básicos que se cambian por perlas (vacía para ninguno).
 * - `BURN`: `island` y `space`, o `skip`.
 * - `BURN_ISLAND`: `island`.
 * - `MOVE_BOAT`: `die` y `to`.
 * - `PROMISE`: `order` (la revelada o una del mercado), o `skip` si es opcional.
 */
export interface TidesResolveAction {
  readonly type: 'RESOLVE';
  readonly season?: TidesSeason;
  readonly pearl?: boolean;
  readonly bird?: string;
  readonly ingredients?: readonly TidesBasic[];
  readonly give?: readonly TidesBasic[];
  readonly island?: number;
  readonly space?: number;
  readonly die?: string;
  readonly to?: { readonly island: number; readonly space: number };
  readonly order?: string;
  readonly skip?: boolean;
}

export interface TidesEndTurnAction {
  readonly type: 'END_TURN';
}

/**
 * Las elecciones de fin de ronda: cuántas perlas se cambian por puntos
 * (`PEARLS_FOR_POINTS`) y qué grupo de ingredientes iguales (`SETS_FOR_POINTS`).
 */
export interface TidesRoundChoicesAction {
  readonly type: 'ROUND_CHOICES';
  readonly pearls: number;
  readonly set: { readonly ingredient: TidesBasic; readonly count: number } | null;
}

export type TidesAction =
  | TidesPlaceAction
  | TidesFulfilAction
  | TidesUseAction
  | TidesSetFaceAction
  | TidesNestAction
  | TidesResolveAction
  | TidesEndTurnAction
  | TidesRoundChoicesAction;

/** Motivos con los que el juego precisa un rechazo `INVALID_ACTION` (MA16). */
export type TidesRejectionReason =
  | 'MALFORMED_ACTION'
  | 'DIE_NOT_IN_POOL'
  | 'SPACE_OCCUPIED'
  | 'SPACE_BURNED'
  | 'FACE_MISMATCH'
  | 'CANNOT_FORCE'
  | 'CANNOT_AFFORD'
  | 'ALREADY_PLACED'
  | 'ALREADY_FULFILLED'
  | 'ALREADY_USED'
  | 'MUST_PLACE_FIRST'
  | 'PENDING_DECISION'
  | 'NO_PENDING_DECISION'
  | 'ORDER_NOT_AVAILABLE'
  | 'BAD_TARGET'
  | 'NEST_NOT_ALLOWED'
  | 'PORT_SPACE_USED'
  | 'NOT_YOUR_BIRD'
  | 'BAD_PAYMENT'
  | 'BAD_CHOICE'
  | 'WRONG_PHASE';

/** Una decisión pendiente del asiento que tiene el turno (MA7). */
export type TidesPending =
  | { readonly kind: 'BOARD_BIRD' }
  | { readonly kind: 'RELEASE_BIRD' }
  | { readonly kind: 'CHOOSE_INGREDIENTS'; readonly mode: 'ONE' }
  | { readonly kind: 'TO_PEARLS'; readonly upTo: number }
  | { readonly kind: 'BURN' }
  | { readonly kind: 'BURN_ISLAND' }
  | { readonly kind: 'MOVE_BOAT' }
  | {
      readonly kind: 'PROMISE';
      readonly remaining: number;
      /** La carta revelada del mazo, que puede quedarse. `null` si el mazo está vacío. */
      readonly revealed: string | null;
      readonly optional: boolean;
    };

/** Un dado tal como se ve. */
export interface TidesDieView {
  readonly id: string;
  /** El asiento dueño del dado. Los de elemento no cuentan para nadie una vez colocados. */
  readonly owner: number;
  readonly kind: TidesDieKind;
  readonly face: TidesFace;
}

export interface TidesIslandSpaceView extends TidesIslandSpaceCard {
  /** Los dados de la casilla, de abajo arriba. Solo cuenta el de arriba. */
  readonly stack: readonly TidesDieView[];
  /** Quemada: no admite dados hasta el final de la ronda. */
  readonly burned: boolean;
}

export interface TidesIslandView {
  readonly id: string;
  readonly seasons: readonly TidesSeason[];
  readonly points: number;
  readonly spaces: readonly TidesIslandSpaceView[];
  /** Quién la domina ahora mismo, calculado por el motor. `null`: nadie. */
  readonly leader: number | null;
}

export interface TidesBirdView extends TidesBirdCard {
  /** El dado en su casilla propia, si la tiene y está ocupada. */
  readonly die: TidesDieView | null;
}

export interface TidesNestView {
  readonly bird: string;
  readonly island: string;
}

export interface TidesScoreView {
  readonly islands: number;
  readonly orders: number;
  readonly birds: number;
  readonly tokens: number;
  readonly leftovers: number;
  readonly total: number;
}

export interface TidesSeatView {
  readonly pool: readonly TidesDieView[];
  readonly setAside: readonly TidesDieView[];
  readonly ingredients: TidesIngredients;
  readonly aboard: readonly TidesBirdView[];
  readonly free: readonly TidesBirdView[];
  readonly nests: readonly TidesNestView[];
  /** Encargos cumplidos sin usar. La mano es visible para todos (MA10). */
  readonly hand: readonly TidesOrderCard[];
  readonly used: readonly TidesOrderCard[];
  readonly promised: readonly TidesOrderCard[];
  readonly claimed: readonly TidesIslandCard[];
  /** Puntos de fichas ganados con poderes. */
  readonly tokens: number;
  readonly retired: boolean;
  /** Los puntos a la vista, contando como al final. */
  readonly score: TidesScoreView;
}

export interface TidesPortSpaceView {
  readonly space: TidesPortSpace;
  readonly dice: readonly TidesDieView[];
}

export interface TidesTurnView {
  readonly seat: number;
  readonly placementsLeft: number;
  readonly placed: number;
  readonly fulfilled: boolean;
  readonly used: boolean;
  /** Las aves `SET_ELEMENT` ya usadas este turno. */
  readonly facesSet: readonly string[];
}

/** La fase: turnos de la ronda, elecciones de fin de ronda o partida terminada. */
export type TidesPhase = 'TURNS' | 'ROUND_END' | 'FINISHED';

export interface TidesView {
  readonly playerCount: number;
  readonly round: number;
  readonly phase: TidesPhase;
  readonly firstSeat: number;
  readonly portSide: TidesPortSide;
  readonly port: readonly TidesPortSpaceView[];
  readonly row: readonly TidesIslandView[];
  readonly islandsLeft: number;
  /** Los cuatro huecos del mercado; `null` si está vacío. */
  readonly market: readonly (TidesOrderCard | null)[];
  readonly ordersLeft: number;
  /** La carta de arriba de cada montón de aves y cuántas quedan. */
  readonly birdPiles: readonly {
    readonly season: TidesSeason;
    readonly top: TidesBirdCard | null;
    readonly count: number;
  }[];
  readonly seats: readonly TidesSeatView[];
  readonly turn: TidesTurnView | null;
  /** La decisión pendiente. La carta revelada al apalabrar solo la ve quien decide. */
  readonly pending: TidesPending | null;
  /** La carta revelada al apalabrar, entera, para quien decide; si no, `null`. */
  readonly revealed: TidesOrderCard | null;
  /** En el fin de ronda, los asientos que aún tienen que elegir. */
  readonly roundChoices: readonly number[];
  /** Al terminar, los asientos que ganan. */
  readonly winners: readonly number[];
}

/**
 * Los eventos de juego. Son públicos (contrato del motor, M8).
 */
export type TidesEvent =
  | { readonly type: 'ROUND_STARTED'; readonly round: number; readonly firstSeat: number }
  | { readonly type: 'DICE_ROLLED'; readonly seat: number; readonly dice: readonly TidesDieView[] }
  | {
      readonly type: 'DIE_PLACED';
      readonly seat: number;
      readonly die: TidesDieView;
      readonly target: TidesTarget;
      readonly forced: boolean;
    }
  | {
      readonly type: 'GATHERED';
      readonly seat: number;
      readonly ingredient: TidesIngredient;
      readonly amount: number;
    }
  | { readonly type: 'FACE_SET'; readonly seat: number; readonly die: TidesDieView }
  | { readonly type: 'BIRD_BOARDED'; readonly seat: number; readonly bird: string }
  | { readonly type: 'BIRD_RELEASED'; readonly seat: number; readonly bird: string }
  | {
      readonly type: 'BIRD_NESTED';
      readonly seat: number;
      readonly bird: string;
      readonly island: string;
    }
  | { readonly type: 'ORDER_PROMISED'; readonly seat: number; readonly order: string }
  | { readonly type: 'ORDER_FULFILLED'; readonly seat: number; readonly order: string }
  | { readonly type: 'ORDER_USED'; readonly seat: number; readonly order: string }
  | { readonly type: 'DIE_MOVED'; readonly die: string; readonly to: TidesTarget }
  | { readonly type: 'DIE_SET_ASIDE'; readonly die: string }
  | { readonly type: 'DIE_RETURNED'; readonly die: string }
  | { readonly type: 'SPACE_BURNED'; readonly island: number; readonly space: number }
  | { readonly type: 'POINTS_GAINED'; readonly seat: number; readonly points: number }
  | { readonly type: 'TURN_ENDED'; readonly seat: number }
  | { readonly type: 'ISLAND_CLAIMED'; readonly seat: number; readonly island: string }
  | { readonly type: 'ISLAND_DISCARDED'; readonly island: string }
  | { readonly type: 'ORDERS_RESHUFFLED' }
  | { readonly type: 'SEAT_RETIRED'; readonly seat: number }
  | {
      readonly type: 'GAME_SCORED';
      readonly scores: readonly TidesScoreView[];
      readonly winners: readonly number[];
    };
