import type {
  TidesBirdCard,
  TidesBirdPower,
  TidesBirdSpaceEffect,
  TidesIngredient,
  TidesSeason,
} from '@gameboard/game-engine/tides-v2';

/**
 * Los textos de Mareas 2.0.0 (anexo 0.4 del ADR-023). Cada juego tiene los
 * suyos en su carpeta (ADR-018, decisión Z7). El nombre del juego en que se
 * inspira no aparece en la aplicación (ADR-023, MA1).
 */
const seasons = {
  SPRING: 'Primavera',
  SUMMER: 'Verano',
  AUTUMN: 'Otoño',
  WINTER: 'Invierno',
} as const;
const seasonOf = (season: TidesSeason) => seasons[season].toLowerCase();

const ingredients = {
  FISH: 'Pescado',
  SALT: 'Sal',
  ALGAE: 'Algas',
  PEARL: 'Perla',
} as const;
const plural = { FISH: 'pescados', SALT: 'sales', ALGAE: 'algas', PEARL: 'perlas' } as const;
const singular = { FISH: 'pescado', SALT: 'sal', ALGAE: 'alga', PEARL: 'perla' } as const;

const faces = {
  NET: 'Red',
  ANCHOR: 'Ancla',
  SAIL: 'Vela',
  WATER: 'Agua',
  FIRE: 'Fuego',
  AIR: 'Aire',
} as const;

function gainText(gain: Readonly<Partial<Record<TidesIngredient, number>>>): string {
  const parts = (Object.entries(gain) as [TidesIngredient, number][])
    .filter(([, count]) => count > 0)
    .map(([one, count]) => `${count} ${count === 1 ? singular[one] : plural[one]}`);
  if (parts.length <= 1) return `Recoge ${parts[0] ?? ''}`;
  return `Recoge ${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}`;
}

function spaceEffectText(effect: TidesBirdSpaceEffect): string {
  if (effect.type === 'GAIN') return gainText(effect.gain);
  if (effect.type === 'POINTS') return `Ganas ${effect.points} puntos`;
  return 'Mueve una barca colocada a una casilla vacía de cualquier isla y figura, sin recoger';
}

/** El texto del poder de un ave, sacado de su dato (anexo 0.4, sección 5). */
function powerText(power: TidesBirdPower): string {
  switch (power.kind) {
    case 'SWAP_TO_PEARL':
      return `Cuando obtienes ${plural[power.ingredient]}, cambia 1 por 1 perla.`;
    case 'PEARL_PER_ACTIVE':
      return `Obtienes 1 perla por cada ave de ${seasonOf(power.season)} a bordo.`;
    case 'PEARL_ON_BURN':
      return 'Cada vez que quemas, obtienes 1 perla.';
    case 'PEARL_FOR_BIRD':
      return 'Cuando subirías un ave a bordo, puedes obtener 1 perla en su lugar.';
    case 'BURN_ON_PLACE':
      return power.season === 'PORT'
        ? 'Cuando colocas un dado en el puerto, puedes quemar una casilla vacía de cualquier isla.'
        : `Cuando colocas un dado en una casilla de ${seasonOf(power.season)}, puedes quemar una casilla vacía de cualquier isla.`;
    case 'SET_ELEMENT':
      return `Una vez por turno, puedes poner uno de tus dados de elemento sin colocar en ${faces[power.face].toLowerCase()}.`;
    case 'EXTRA_ON_PLACE':
      return `Cuando colocas una barca en una casilla de ${seasonOf(power.season)} y recoges, obtienes 1 más.`;
    case 'EXTRA_IN_PORT':
      return 'Cuando colocas un dado en el puerto, recoges 1 ingrediente más a elegir.';
    case 'SPACE':
      return `${spaceEffectText(power.effect)}.`;
    case 'POINTS_ON_CLAIM':
      return `Por cada isla de ${seasonOf(power.season)} que reclamas, 2 puntos.`;
    case 'PEARLS_FOR_POINTS':
      return 'Puedes cambiar 1 perla por 2 puntos, o 2 perlas por 4 puntos.';
    case 'SETS_FOR_POINTS':
      return 'Puedes cambiar 2 ingredientes iguales por 2 puntos, o 3 iguales por 4 puntos.';
    case 'POINT_ON_USE':
      return 'Cuando usas un encargo, ganas 1 punto.';
    case 'POINT_ON_BOARD':
      return 'Cuando subes otra ave a bordo, ganas 1 punto.';
  }
}

const birds = {
  TERN: 'Charrán',
  GULL: 'Gaviota',
  PELICAN: 'Pelícano',
  PUFFIN: 'Frailecillo',
  CORMORANT: 'Cormorán',
  ALBATROSS: 'Albatros',
} as const;

/** El nombre de un ave: su especie y, si hay dos de su estación, su número. */
const birdName = (card: Pick<TidesBirdCard, 'species' | 'number'>) =>
  card.number === null ? birds[card.species] : `${birds[card.species]} ${card.number}`;

export const tidesStrings = {
  seats: ['Asiento 1', 'Asiento 2', 'Asiento 3', 'Asiento 4'],
  you: 'Tú',

  seasons,
  seasonShort: { SPRING: 'pri', SUMMER: 'ver', AUTUMN: 'oto', WINTER: 'inv' },
  /** Cada cara, con su figura: la figura es lo que distingue sin color. */
  faces,
  symbols: {
    NET: '#',
    ANCHOR: '⚓',
    SAIL: '⛵',
    WATER: '≈',
    FIRE: '✹',
    AIR: '☁',
  },
  kinds: { BOAT: 'barca', ELEMENT: 'elemento' },
  ingredients,
  ingredientSymbols: { FISH: 'P', SALT: 'S', ALGAE: 'A', PEARL: '◆' },
  rewards: { FISH: 'pescado', SALT: 'sal', ALGAE: 'algas', BIRD: 'ave' },

  islands: {
    I01: 'Roca Gris',
    I02: 'Cala Honda',
    I03: 'Isla del Faro',
    I04: 'El Arenal',
    I05: 'Los Cangrejos',
    I06: 'Punta Brava',
    I07: 'Bajo de los Peces',
    I08: 'Isla Verde',
    I09: 'Bahía Quieta',
    I10: 'Peñón Alto',
    I11: 'Dos Vientos',
    I12: 'Isla del Sol',
    I13: 'El Islote',
    I14: 'Morro Negro',
    I15: 'Playa Blanca',
    I16: 'Arrecife Rojo',
    I17: 'Peñasco del Alba',
    I18: 'Cayo del Sur',
    I19: 'La Encrucijada',
    I20: 'Cabo Mayor',
  } as Readonly<Record<string, string>>,

  birds,
  birdName,
  powerText,
  timings: {
    ON_PLAY: 'Al jugar',
    ROUND_END: 'Fin de ronda',
    SPACE: 'Casilla propia',
  },

  /** El nombre de cada encargo va por su uso (anexo 0.4, sección 6). */
  orderNames: {
    TURN_DIE: 'Brújula',
    REROLL: 'Canción de faena',
    DOUBLE_SHIFT: 'Turno de guardia',
    TOW: 'Cabo de remolque',
    CROSS: 'Trueque de barcas',
    MOOR: 'Amarre firme',
    MOOR_ELEMENT: 'Calma chicha',
    RETURN_BOAT: 'Rumbo a casa',
    BURN: 'Fogata de playa',
  },
  uses: {
    TURN_DIE: 'Pon un dado de tu reserva en la cara que quieras.',
    REROLL: 'Vuelve a tirar los dados que quieras de tu reserva.',
    DOUBLE_SHIFT: 'Coloca otro dado de tu reserva este turno.',
    TOW: 'Mueve una barca colocada, de cualquiera, a otra casilla vacía de isla. No recoge.',
    CROSS: 'Intercambia dos barcas colocadas con la misma cara. No recogen.',
    MOOR: 'Aparta un dado colocado cualquiera hasta la ronda siguiente.',
    MOOR_ELEMENT: 'Aparta un dado de elemento colocado hasta la ronda siguiente.',
    RETURN_BOAT: 'Devuelve a tu reserva una barca tuya colocada.',
    BURN: 'Quema 1 casilla vacía de una isla.',
  },

  port: {
    title: 'Puerto',
    HIGH: 'Pleamar',
    LOW: 'Bajamar',
    spaces: {
      ANY_1: 'Cualquier dado',
      ANY_2: 'Cualquier dado',
      WATER: 'Agua',
      FIRE: 'Fuego',
      AIR: 'Aire',
    },
    effects: {
      HIGH: {
        ANY_1: '1 ingrediente a elegir',
        ANY_2: 'Sube un ave a bordo',
        WATER: '1 pescado, 1 sal y 1 algas',
        FIRE: 'Aparta todos los elementos de las islas',
        AIR: '1 perla y apalabra 1 encargo',
      },
      LOW: {
        ANY_1: '1 ingrediente a elegir',
        ANY_2: 'Apalabra la carta de arriba del mazo',
        WATER: 'Cambia hasta 3 ingredientes por perlas',
        FIRE: 'Quema las casillas vacías de una isla',
        AIR: '1 perla y sube un ave a bordo',
      },
    },
    used: 'usada esta ronda',
  },

  round: (round: number, side: string) => `Ronda ${round} · ${side}`,
  islandsLeft: (count: number) =>
    count === 1 ? 'Queda 1 isla en el mazo' : `Quedan ${count} islas en el mazo`,
  ordersLeft: (count: number) =>
    count === 1 ? 'Queda 1 encargo en el mazo' : `Quedan ${count} encargos en el mazo`,
  rowTitle: 'El archipiélago: islas de esta ronda',
  steps: {
    label: 'Tu turno',
    place: 'Coloca un dado',
    orders: 'Si quieres, cumple o usa un encargo',
    end: 'Termina el turno',
  },
  guide: {
    title: 'Cómo se juega',
    lines: [
      'En tu turno, toca uno de tus dados y después una casilla resaltada: una isla, el puerto o un ave tuya con casilla.',
      'Una barca recoge lo que da la casilla de su misma figura (red, ancla o vela). En otra figura se puede forzar pagando, sin recoger.',
      'Los elementos van en una casilla vacía. El agua recoge dos más, el fuego puede ir encima de cualquier dado y el aire, encima de una barca tuya, que vuelve a tu mano.',
      'Cada casilla tiene su estación, marcada con su color: algunas aves actúan al colocar en una estación. Una casilla quemada no admite dados hasta la ronda siguiente.',
      'Con lo recogido, cumple encargos del mercado: dan puntos y se usan una vez. Después, termina el turno.',
      'Al acabar la ronda, cada isla es de quien tiene más barcas arriba de sus pilas. Tras cuatro rondas gana quien tenga más puntos.',
    ],
  },
  tabs: {
    label: 'Zonas del tablero',
    ORDERS: 'Encargos y aves',
    RIVALS: 'Jugadores',
  },
  islandPoints: (points: number) => `${points} puntos`,
  leader: (name: string) => `Domina: ${name}`,
  noLeader: 'Nadie la domina',
  burned: 'Quemada',
  space: (
    island: string,
    index: number,
    figure: string,
    reward: string,
    season: string,
    top: string | null,
  ) =>
    `${island}, casilla ${index} (${season}): ${figure}, da ${reward}${top ? `; arriba, ${top}` : '; vacía'}`,
  die: (face: string, kind: string, owner: string) => `${face} (${kind} de ${owner})`,
  market: 'Mercado de encargos',
  emptySlot: 'Hueco vacío',
  cost: 'Coste',
  points: (points: number) => (points === 1 ? '1 punto' : `${points} puntos`),
  marketHelp:
    'En tu turno, cumple un encargo pagando sus ingredientes: ganas sus puntos y te quedas la carta para usar su efecto una vez.',
  birdPiles: 'Aves de paso',
  birdsHelp:
    'Un ave sube a bordo cuando colocas un dado en una casilla que da «ave» o en el puerto que lo dice. Mientras la llevas, te da su poder.',
  cards: {
    order: 'Encargo',
    bird: 'Ave',
    effect: 'Al usarlo:',
    canPay: 'Te alcanza para cumplirlo.',
    missing: (list: string, pearls: boolean) =>
      `Te falta: ${list}${pearls ? ' (cada perla cubre uno)' : ''}.`,
    emptyPile: 'Montón vacío.',
    pile: (count: number) =>
      count === 1 ? 'Es la última del montón' : `Quedan ${count} en el montón`,
    space: { BOAT: 'Cualquier barca', ELEMENT: 'Cualquier elemento' },
    spaceSymbols: { BOAT: '# ⚓ ⛵', ELEMENT: '≈ ✹ ☁' },
    yours: 'Tus cartas',
    yoursHelp:
      'Tus aves a bordo, los encargos que apalabraste y los cumplidos que aún puedes usar.',
    promised: 'Apalabrado',
    inHand: 'Cumplido, sin usar',
  },

  yourPool: 'Tus dados',
  pool: 'Reserva',
  aside: 'Apartados',
  ingredientsTitle: 'Ingredientes',
  aboard: 'A bordo',
  free: 'Sueltas',
  nests: 'Anidadas',
  hand: 'Encargos cumplidos',
  used: 'Ya usados',
  promised: 'Apalabrados',
  claimed: 'Islas reclamadas',
  score: (total: number) => `${total} puntos`,
  scoreDetail: (score: {
    islands: number;
    orders: number;
    birds: number;
    tokens: number;
    leftovers: number;
  }) =>
    `Islas ${score.islands} · encargos ${score.orders} · aves ${score.birds} · fichas ${score.tokens} · sobrantes ${score.leftovers}`,
  retired: 'se retiró',
  turn: 'juega',
  none: 'Nada',

  status: {
    yourTurn: 'Te toca: elige uno de tus dados y dónde ponerlo.',
    afterPlace: 'Ya colocaste. Puedes cumplir o usar un encargo, o terminar el turno.',
    placeMore: (count: number) =>
      count === 1 ? 'Te queda 1 dado por colocar.' : `Te quedan ${count} dados por colocar.`,
    finished: 'La partida terminó.',
    pickTarget: (die: string) => `Elige dónde poner ${die}.`,
    setFace: (bird: string) => `Elige el dado de elemento de tu reserva que ${bird} cambia.`,
  },
  actions: {
    endTurn: 'Terminar turno',
    cancel: 'Cancelar',
    fulfil: 'Cumplir',
    use: 'Usar',
    promise: 'Apalabrar',
    release: 'Soltar',
    board: 'Subir a bordo',
    nest: 'Anidar en',
    force: (what: string) => `Forzar pagando ${what}`,
    forceTitle: 'Esa casilla pide otra figura. Puedes forzar pagando:',
    confirm: 'Confirmar',
    skip: 'No, gracias',
    rollAll: 'Todos',
    setFace: (face: string) => `Poner un elemento en ${face.toLowerCase()}`,
    pearl: 'Tomar 1 perla en su lugar',
  },
  pending: {
    BOARD_BIRD: 'Elige qué ave sube a bordo: toca uno de los montones de aves de paso.',
    RELEASE_BIRD: 'Llevas cuatro aves: toca la que sueltas.',
    CHOOSE_INGREDIENTS: { ONE: 'Elige un ingrediente.' },
    TO_PEARLS: (upTo: number) =>
      `Puedes cambiar hasta ${upTo} ingredientes por perlas, uno por uno. Elige cuántos de cada uno.`,
    BURN: 'Puedes quemar una casilla: toca una casilla vacía de cualquier isla.',
    BURN_ISLAND: 'Toca una isla: se queman todas sus casillas vacías.',
    MOVE_BOAT:
      'Toca una barca de las islas y después la casilla vacía a la que va, de cualquier figura.',
    PROMISE: 'Apalabra un encargo: la carta revelada o una del mercado. Solo tú podrás cumplirlo.',
    revealed: 'Carta revelada',
    waiting: (name: string) => `${name} está decidiendo.`,
  },
  use: {
    TURN_DIE: 'Elige un dado de tu reserva y su nueva cara.',
    REROLL: 'Elige los dados que vuelves a tirar.',
    TOW: 'Toca la barca que remolcas y después una casilla vacía.',
    CROSS: 'Toca dos barcas con la misma cara.',
    MOOR: 'Toca el dado que apartas.',
    MOOR_ELEMENT: 'Toca el dado de elemento que apartas.',
    RETURN_BOAT: 'Toca una barca tuya colocada.',
    BURN: 'Toca la casilla vacía que quemas.',
  },
  roundEnd: {
    title: 'Fin de ronda',
    pearls: (most: number) =>
      most === 1
        ? '¿Cambias 1 perla por 2 puntos?'
        : '¿Cuántas perlas cambias por puntos? Cada una vale 2.',
    pearlTimes: (count: number) =>
      count === 0 ? 'Ninguna' : count === 1 ? '1 perla' : `${count} perlas`,
    sets: '¿Cambias un grupo de ingredientes iguales por puntos? 2 iguales dan 2 puntos y 3, 4.',
    set: (count: number, ingredient: string, points: number) =>
      `${count} de ${ingredient.toLowerCase()} por ${points} puntos`,
    noSet: 'Ninguno',
    waiting: 'Esperando a quien tiene que decidir al final de la ronda.',
  },

  /** El aviso neutro sobre el origen, sin la marca (ADR-023, MA1). */
  credit:
    'Inspirado en un juego de mesa comercial. Si te gusta, apoya a sus autores comprando el original.',
  end: {
    single: (points: number) => `Ganó con ${points} puntos.`,
    shared: (points: number) => `Victoria compartida, con ${points} puntos.`,
  },
  rejections: {
    MALFORMED_ACTION: 'Esa jugada no es válida.',
    DIE_NOT_IN_POOL: 'Ese dado no está en tu reserva.',
    SPACE_OCCUPIED: 'Esa casilla ya está ocupada.',
    SPACE_BURNED: 'Esa casilla está quemada esta ronda.',
    FACE_MISMATCH: 'La cara del dado no corresponde a esa casilla.',
    CANNOT_FORCE: 'Ahí no se puede forzar con eso.',
    CANNOT_AFFORD: 'No te alcanza para pagarlo.',
    ALREADY_PLACED: 'Ya colocaste un dado en este turno.',
    ALREADY_FULFILLED: 'Ya cumpliste un encargo en este turno.',
    ALREADY_USED: 'Ya usaste eso en este turno.',
    MUST_PLACE_FIRST: 'Primero coloca un dado.',
    PENDING_DECISION: 'Primero resuelve lo que tienes pendiente.',
    NO_PENDING_DECISION: 'No hay nada pendiente que resolver.',
    ORDER_NOT_AVAILABLE: 'Ese encargo no está disponible.',
    BAD_TARGET: 'Eso no vale ahí.',
    NEST_NOT_ALLOWED: 'Esa ave no puede anidar en esa isla.',
    PORT_SPACE_USED: 'Esa casilla del puerto ya se usó esta ronda.',
    NOT_YOUR_BIRD: 'Esa ave no va a bordo contigo.',
    BAD_PAYMENT: 'El pago no cubre el coste justo.',
    BAD_CHOICE: 'Esa elección no vale.',
    WRONG_PHASE: 'Ahora no toca eso.',
  },
} as const;
