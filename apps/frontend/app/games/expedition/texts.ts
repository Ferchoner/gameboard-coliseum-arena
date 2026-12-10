import type {
  ExpeditionCardType,
  ExpeditionFind,
  ExpeditionPending,
  ExpeditionRoute,
  ExpeditionSeal,
} from '@gameboard/game-engine/expedition';

/**
 * Los textos de Expedición (ADR-024 y su anexo). Cada juego tiene los suyos
 * en su carpeta (ADR-018, decisión Z7). El nombre del juego en que se
 * inspira no aparece en la aplicación (ADR-024, EX1).
 */
const routes: Readonly<Record<ExpeditionRoute, string>> = {
  COAST: 'Costa',
  JUNGLE: 'Selva',
  VOLCANO: 'Volcán',
  RIVER: 'Río',
  CAVES: 'Cuevas',
};

/** La figura de cada ruta, para no depender solo del color (EX17). */
const routeIcons: Readonly<Record<ExpeditionRoute, string>> = {
  COAST: '🌊',
  JUNGLE: '🍃',
  VOLCANO: '🔥',
  RIVER: '💧',
  CAVES: '🪨',
};

/** «la ruta de la costa», «la ruta del volcán»… */
const routeOf: Readonly<Record<ExpeditionRoute, string>> = {
  COAST: 'de la costa',
  JUNGLE: 'de la selva',
  VOLCANO: 'del volcán',
  RIVER: 'del río',
  CAVES: 'de las cuevas',
};

const finds: Readonly<Record<ExpeditionFind, string>> = {
  BACKPACK: 'Mochila: 1 provisión',
  CARD: 'Carta: roba 1',
  BOOT: 'Bota: avanza 1 un explorador',
};
const findIcons: Readonly<Record<ExpeditionFind, string>> = {
  BACKPACK: '🎒',
  CARD: '🂠',
  BOOT: '🥾',
};

/** Los nombres de las cartas de avanzar de cada ruta (anexo, sección 5.1). */
const advanceNames: Readonly<Record<ExpeditionRoute, readonly [string, string, string]>> = {
  COAST: ['Arena', 'Dunas', 'Acantilado'],
  JUNGLE: ['Hojarasca', 'Trocha', 'Espesura'],
  VOLCANO: ['Grava', 'Ladera', 'Cráter'],
  RIVER: ['Vado', 'Canoa', 'Rápidos'],
  CAVES: ['Grieta', 'Galería', 'Sima'],
};

const names: Partial<Record<ExpeditionCardType, string>> = {
  REST: 'Descanso',
  CANTEEN: 'Cantimplora',
  BINOCULARS: 'Prismáticos',
  SHORTCUT: 'Atajo',
  LOW_TIDE: 'Bajamar',
  BOTTLE: 'Mensaje en una botella',
  SHELLFISH: 'Marisqueo',
  SHARED_OAR: 'Remo compartido',
  VINE: 'Liana',
  MACHETE: 'Machete',
  WILD_FRUIT: 'Fruta silvestre',
  OPEN_TRAIL: 'Senda abierta',
  FORCED_CLIMB: 'Ascenso forzado',
  FUMAROLE: 'Fumarola',
  GEYSER: 'Géiser',
  ASH: 'Ceniza',
  CURRENT: 'Corriente',
  BACKWATER: 'Remanso',
  RIVER_FISHING: 'Pesca de río',
  FLOOD: 'Crecida',
  TUNNEL: 'Túnel',
  TORCH: 'Antorcha',
  CRYSTAL_VEIN: 'Veta de cristal',
  ECHO: 'Eco',
};

const effects: Partial<Record<ExpeditionCardType, string>> = {
  REST: 'Sin efecto: solo se juega por 1 de energía.',
  CANTEEN: 'Gana 1 de energía y 1 provisión.',
  BINOCULARS: 'Roba 2 cartas y después descarta 2 de tu mano.',
  SHORTCUT: 'Avanza 1 en cualquier ruta.',
  LOW_TIDE: 'Avanza 1 en la costa y 1 en otra ruta, la que elijas.',
  BOTTLE: 'Roba 1 carta. Si después tienes otra carta de la costa en la mano, roba 1 más.',
  SHELLFISH: 'Gana 1 de energía por cada explorador tuyo en la casilla 6 o más allá.',
  SHARED_OAR: 'Avanza 2 en la costa. Después, el rival que elijas avanza 1 en la costa.',
  VINE: 'Avanza 1 en cualquier ruta. Si caes en un hallazgo, lo recibes dos veces.',
  MACHETE: 'Roba 2 cartas y después pon 1 de tu mano encima de tu mazo.',
  WILD_FRUIT: 'Gana 1 provisión por cada ruta en la que vas primero o empatado.',
  OPEN_TRAIL: 'Este turno, cada compra cuesta 1 menos (mínimo 1).',
  FORCED_CLIMB:
    'Avanza 2 en el volcán. Si llegas a un refugio o lo pasas, avanza 1 en cualquier ruta.',
  FUMAROLE: 'Roba 2 cartas. Descarta las que quieras: 1 de energía por cada una.',
  GEYSER: 'Gana 1 de energía por cada carta jugada antes este turno (máximo 4).',
  ASH: 'Elimina del juego 1 Descanso de tu mano o tu descarte. Gana 1 de energía.',
  CURRENT: 'Avanza 2 tu explorador más atrasado.',
  BACKWATER: 'Mira 3 cartas de tu mazo: 1 a la mano y las otras encima, en el orden que quieras.',
  RIVER_FISHING: 'Gana 2 de energía. Con 2 provisiones o menos, gana además 1 provisión.',
  FLOOD: 'Avanza 1 en el río. Cada rival con cartas descarta 1, la que elija.',
  TUNNEL: 'Lleva un explorador antes de la casilla 12 al siguiente refugio, sin hallazgos.',
  TORCH: 'Roba 1 carta. Si es un Descanso, descártalo y roba otra.',
  CRYSTAL_VEIN: 'Gana 2 de energía.',
  ECHO: 'Repite el efecto de la última carta jugada por su efecto este turno (no otro Eco).',
};

function advanceParts(type: ExpeditionCardType): { route: ExpeditionRoute; steps: number } | null {
  const match = /^(COAST|JUNGLE|VOLCANO|RIVER|CAVES)_(STEP|2|3)$/u.exec(type);
  if (!match) return null;
  const steps = match[2] === 'STEP' ? 1 : Number(match[2]);
  return { route: match[1] as ExpeditionRoute, steps };
}

function cardName(type: ExpeditionCardType): string {
  const advance = advanceParts(type);
  if (advance) return advanceNames[advance.route][advance.steps - 1] ?? type;
  return names[type] ?? type;
}

function cardEffect(type: ExpeditionCardType): string {
  const advance = advanceParts(type);
  if (advance) return `Avanza ${advance.steps} en la ruta ${routeOf[advance.route]}.`;
  return effects[type] ?? '';
}

function sealText(seal: ExpeditionSeal): string {
  if (seal.kind === 'ROUTE' && seal.route) return `${routes[seal.route]} · ${seal.value}`;
  return `${seal.kind === 'CROSSING' ? 'Travesía' : 'Cumbre'} · ${seal.value}`;
}

function pendingText(pending: ExpeditionPending): string {
  switch (pending.kind) {
    case 'ROUTE':
      return pending.move === 'TUNNEL'
        ? 'Elige qué explorador va al siguiente refugio.'
        : `Elige en qué ruta avanzas ${pending.steps}.`;
    case 'RIVAL':
      return 'Elige qué rival avanza 1 en la costa.';
    case 'DISCARD':
      return pending.count === null
        ? 'Elige las cartas que descartas (1 de energía por cada una) y confirma.'
        : `Elige ${pending.count === 1 ? '1 carta' : `${pending.count} cartas`} para descartar y confirma.`;
    case 'TOP':
      return 'Elige la carta que pones encima de tu mazo.';
    case 'LOOK':
      return 'Elige la carta que te quedas; las demás vuelven encima del mazo en el orden en que las toques.';
    case 'ASH':
      return '¿De dónde eliminas el Descanso?';
    case 'RIVAL_DISCARD':
      return 'Crecida: cada rival descarta 1 carta de su mano.';
  }
}

export const expeditionStrings = {
  seats: ['Asiento 1', 'Asiento 2', 'Asiento 3', 'Asiento 4'],
  you: 'Tú',
  routes,
  routeIcons,
  finds,
  findIcons,
  cardName,
  cardEffect,
  sealText,
  pendingText,
  refuge: 'Refugio',
  finish: 'Llegada',
  market: 'Mercado',
  basics: 'Básicas',
  left: (count: number) => `quedan ${count}`,
  deckLeft: (count: number) => `Mazo: ${count}`,
  cost: (cost: number) => `Coste ${cost}`,
  points: (points: number) => (points === 1 ? '1 punto' : `${points} puntos`),
  hand: 'Tu mano',
  played: 'Jugadas este turno',
  looking: 'Lo que miras',
  emptyHand: 'No te quedan cartas en la mano.',
  energy: 'Energía',
  provisions: 'Provisiones',
  discount: 'Senda abierta: cada compra cuesta 1 menos.',
  seals: 'Sellos',
  crossing: 'Travesía',
  summit: 'Cumbre',
  noSeals: 'Sin sellos',
  score: (total: number) => `${total} puntos`,
  scoreDetail: (seals: number, cards: number, explorers: number) =>
    `Sellos ${seals} · cartas ${cards} · exploradores ${explorers}`,
  handCount: (count: number) => `Mano ${count}`,
  deckCount: (count: number) => `Mazo ${count}`,
  discardCount: (count: number) => `Descarte ${count}`,
  owned: 'Sus cartas',
  retired: 'Se retiró',
  turnOf: (name: string) => `Turno de ${name}.`,
  yourTurn: 'Te toca: juega cartas, compra y termina el turno.',
  lastRound: 'Última ronda: alguien ya llegó al final de las tres rutas.',
  actions: {
    effect: 'Efecto',
    energy: '+1 energía',
    spend: 'Gastar 1 provisión',
    buy: 'Comprar',
    end: 'Terminar el turno',
    confirm: 'Confirmar',
    fromHand: 'De la mano',
    fromDiscard: 'Del descarte',
    discard: 'Descartar',
  },
  waitingDiscard: 'Esperando a que los rivales descarten por la Crecida.',
  chooseDiscard: 'Crecida: elige 1 carta de tu mano para descartar.',
  tabs: { label: 'Partes del tablero', MARKET: 'Mercado', ROUTES: 'Rutas', PLAYERS: 'Jugadores' },

  /** El aviso neutro sobre el origen, sin la marca (ADR-024, EX1). */
  credit:
    'Inspirado en un juego de mesa comercial. Si te gusta, apoya a sus autores comprando el original.',
  end: {
    single: (points: number) => `Ganó con ${points} puntos.`,
    shared: (points: number) => `Victoria compartida, con ${points} puntos.`,
  },
  rejections: {
    MALFORMED_ACTION: 'Esa jugada no es válida.',
    CARD_NOT_IN_HAND: 'Esa carta no está en tu mano.',
    NO_EFFECT: 'Esa carta no tiene efecto: juégala por energía.',
    CANNOT_AFFORD: 'No tienes energía suficiente.',
    MARKET_SLOT_EMPTY: 'Ese hueco del mercado está vacío.',
    NOT_ENOUGH_PROVISIONS: 'No tienes tantas provisiones.',
    PENDING_DECISION: 'Primero resuelve lo que tienes pendiente.',
    NO_PENDING_DECISION: 'No hay nada pendiente que resolver.',
    BAD_CHOICE: 'Esa elección no vale.',
  },
} as const;
