/**
 * Mareas 2.0.0: el catálogo (anexo del ADR-023, versión 0.4, aceptada el
 * 2026-12-07).
 *
 * Los valores son los del anexo. Cambiar un número, un coste o un nombre es
 * un cambio de datos; el comportamiento de cada poder está en `rules.ts` y
 * `actions.ts`.
 */
import type {
  TidesBirdCard,
  TidesBirdPower,
  TidesBirdSpecies,
  TidesBirdTiming,
  TidesIslandCard,
  TidesOrderCard,
  TidesOrderUse,
  TidesSeason,
} from './types.js';

export const SEASONS: readonly TidesSeason[] = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];

/**
 * Las 20 islas. `minPlayers` es la marca: 12 entran con 2, 16 con 3 y las 20
 * con 4. En las islas de dos estaciones, cada casilla lleva la suya.
 */
export const ISLANDS: readonly TidesIslandCard[] = [
  // Roca Gris
  {
    id: 'I01',
    seasons: ['AUTUMN', 'SPRING'],
    minPlayers: 2,
    points: 3,
    spaces: [
      { figure: 'SAIL', reward: 'FISH', season: 'AUTUMN' },
      { figure: 'SAIL', reward: 'BIRD', season: 'SPRING' },
      { figure: 'NET', reward: 'SALT', season: 'AUTUMN' },
    ],
  },
  // Cala Honda
  {
    id: 'I02',
    seasons: ['WINTER', 'SUMMER'],
    minPlayers: 2,
    points: 3,
    spaces: [
      { figure: 'ANCHOR', reward: 'SALT', season: 'WINTER' },
      { figure: 'NET', reward: 'FISH', season: 'SUMMER' },
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'WINTER' },
    ],
  },
  // Isla del Faro
  {
    id: 'I03',
    seasons: ['WINTER'],
    minPlayers: 2,
    points: 4,
    spaces: [
      { figure: 'SAIL', reward: 'BIRD', season: 'WINTER' },
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'WINTER' },
      { figure: 'NET', reward: 'SALT', season: 'WINTER' },
    ],
  },
  // El Arenal
  {
    id: 'I04',
    seasons: ['SUMMER', 'SPRING'],
    minPlayers: 2,
    points: 5,
    spaces: [
      { figure: 'NET', reward: 'BIRD', season: 'SUMMER' },
      { figure: 'SAIL', reward: 'SALT', season: 'SPRING' },
      { figure: 'NET', reward: 'ALGAE', season: 'SPRING' },
      { figure: 'SAIL', reward: 'SALT', season: 'SUMMER' },
    ],
  },
  // Los Cangrejos
  {
    id: 'I05',
    seasons: ['AUTUMN', 'SUMMER'],
    minPlayers: 2,
    points: 5,
    spaces: [
      { figure: 'ANCHOR', reward: 'SALT', season: 'AUTUMN' },
      { figure: 'SAIL', reward: 'SALT', season: 'AUTUMN' },
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'SUMMER' },
      { figure: 'SAIL', reward: 'FISH', season: 'AUTUMN' },
    ],
  },
  // Punta Brava
  {
    id: 'I06',
    seasons: ['AUTUMN'],
    minPlayers: 2,
    points: 6,
    spaces: [
      { figure: 'SAIL', reward: 'BIRD', season: 'AUTUMN' },
      { figure: 'ANCHOR', reward: 'FISH', season: 'AUTUMN' },
      { figure: 'NET', reward: 'SALT', season: 'AUTUMN' },
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'AUTUMN' },
    ],
  },
  // Bajo de los Peces
  {
    id: 'I07',
    seasons: ['SPRING'],
    minPlayers: 2,
    points: 6,
    spaces: [
      { figure: 'NET', reward: 'FISH', season: 'SPRING' },
      { figure: 'SAIL', reward: 'BIRD', season: 'SPRING' },
      { figure: 'NET', reward: 'FISH', season: 'SPRING' },
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'SPRING' },
    ],
  },
  // Isla Verde
  {
    id: 'I08',
    seasons: ['SPRING', 'WINTER'],
    minPlayers: 2,
    points: 7,
    spaces: [
      { figure: 'SAIL', reward: 'ALGAE', season: 'SPRING' },
      { figure: 'NET', reward: 'ALGAE', season: 'WINTER' },
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'SPRING' },
      { figure: 'ANCHOR', reward: 'SALT', season: 'WINTER' },
      { figure: 'ANCHOR', reward: 'FISH', season: 'SPRING' },
    ],
  },
  // Bahía Quieta
  {
    id: 'I09',
    seasons: ['AUTUMN', 'WINTER'],
    minPlayers: 2,
    points: 7,
    spaces: [
      { figure: 'NET', reward: 'FISH', season: 'WINTER' },
      { figure: 'SAIL', reward: 'FISH', season: 'AUTUMN' },
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'AUTUMN' },
      { figure: 'NET', reward: 'BIRD', season: 'WINTER' },
      { figure: 'NET', reward: 'SALT', season: 'AUTUMN' },
    ],
  },
  // Peñón Alto
  {
    id: 'I10',
    seasons: ['WINTER', 'SUMMER'],
    minPlayers: 2,
    points: 7,
    spaces: [
      { figure: 'SAIL', reward: 'FISH', season: 'SUMMER' },
      { figure: 'SAIL', reward: 'FISH', season: 'WINTER' },
      { figure: 'NET', reward: 'ALGAE', season: 'WINTER' },
      { figure: 'ANCHOR', reward: 'BIRD', season: 'SUMMER' },
      { figure: 'ANCHOR', reward: 'SALT', season: 'WINTER' },
    ],
  },
  // Dos Vientos
  {
    id: 'I11',
    seasons: ['AUTUMN', 'SPRING'],
    minPlayers: 2,
    points: 7,
    spaces: [
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'SPRING' },
      { figure: 'NET', reward: 'FISH', season: 'AUTUMN' },
      { figure: 'NET', reward: 'FISH', season: 'SPRING' },
      { figure: 'SAIL', reward: 'SALT', season: 'AUTUMN' },
      { figure: 'ANCHOR', reward: 'SALT', season: 'SPRING' },
    ],
  },
  // Isla del Sol
  {
    id: 'I12',
    seasons: ['SUMMER'],
    minPlayers: 2,
    points: 8,
    spaces: [
      { figure: 'ANCHOR', reward: 'BIRD', season: 'SUMMER' },
      { figure: 'SAIL', reward: 'SALT', season: 'SUMMER' },
      { figure: 'NET', reward: 'ALGAE', season: 'SUMMER' },
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'SUMMER' },
      { figure: 'SAIL', reward: 'FISH', season: 'SUMMER' },
    ],
  },
  // El Islote
  {
    id: 'I13',
    seasons: ['AUTUMN', 'SUMMER'],
    minPlayers: 3,
    points: 3,
    spaces: [
      { figure: 'NET', reward: 'BIRD', season: 'AUTUMN' },
      { figure: 'SAIL', reward: 'ALGAE', season: 'SUMMER' },
      { figure: 'ANCHOR', reward: 'FISH', season: 'AUTUMN' },
    ],
  },
  // Morro Negro
  {
    id: 'I14',
    seasons: ['SPRING', 'WINTER'],
    minPlayers: 3,
    points: 5,
    spaces: [
      { figure: 'ANCHOR', reward: 'FISH', season: 'WINTER' },
      { figure: 'NET', reward: 'BIRD', season: 'SPRING' },
      { figure: 'SAIL', reward: 'ALGAE', season: 'WINTER' },
      { figure: 'SAIL', reward: 'SALT', season: 'SPRING' },
    ],
  },
  // Playa Blanca
  {
    id: 'I15',
    seasons: ['AUTUMN', 'WINTER'],
    minPlayers: 3,
    points: 5,
    spaces: [
      { figure: 'NET', reward: 'FISH', season: 'AUTUMN' },
      { figure: 'NET', reward: 'SALT', season: 'WINTER' },
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'AUTUMN' },
      { figure: 'ANCHOR', reward: 'BIRD', season: 'WINTER' },
    ],
  },
  // Arrecife Rojo
  {
    id: 'I16',
    seasons: ['SUMMER', 'SPRING'],
    minPlayers: 3,
    points: 7,
    spaces: [
      { figure: 'SAIL', reward: 'ALGAE', season: 'SUMMER' },
      { figure: 'NET', reward: 'BIRD', season: 'SUMMER' },
      { figure: 'ANCHOR', reward: 'SALT', season: 'SPRING' },
      { figure: 'NET', reward: 'SALT', season: 'SPRING' },
      { figure: 'SAIL', reward: 'FISH', season: 'SUMMER' },
    ],
  },
  // Peñasco del Alba
  {
    id: 'I17',
    seasons: ['SPRING'],
    minPlayers: 4,
    points: 4,
    spaces: [
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'SPRING' },
      { figure: 'NET', reward: 'FISH', season: 'SPRING' },
      { figure: 'SAIL', reward: 'BIRD', season: 'SPRING' },
    ],
  },
  // Cayo del Sur
  {
    id: 'I18',
    seasons: ['SUMMER'],
    minPlayers: 4,
    points: 6,
    spaces: [
      { figure: 'SAIL', reward: 'FISH', season: 'SUMMER' },
      { figure: 'NET', reward: 'FISH', season: 'SUMMER' },
      { figure: 'ANCHOR', reward: 'BIRD', season: 'SUMMER' },
      { figure: 'ANCHOR', reward: 'ALGAE', season: 'SUMMER' },
    ],
  },
  // La Encrucijada
  {
    id: 'I19',
    seasons: ['WINTER'],
    minPlayers: 4,
    points: 6,
    spaces: [
      { figure: 'ANCHOR', reward: 'BIRD', season: 'WINTER' },
      { figure: 'NET', reward: 'SALT', season: 'WINTER' },
      { figure: 'SAIL', reward: 'SALT', season: 'WINTER' },
      { figure: 'NET', reward: 'ALGAE', season: 'WINTER' },
    ],
  },
  // Cabo Mayor
  {
    id: 'I20',
    seasons: ['AUTUMN'],
    minPlayers: 4,
    points: 8,
    spaces: [
      { figure: 'NET', reward: 'ALGAE', season: 'AUTUMN' },
      { figure: 'SAIL', reward: 'BIRD', season: 'AUTUMN' },
      { figure: 'SAIL', reward: 'SALT', season: 'AUTUMN' },
      { figure: 'ANCHOR', reward: 'FISH', season: 'AUTUMN' },
      { figure: 'ANCHOR', reward: 'SALT', season: 'AUTUMN' },
    ],
  },
];

function bird(
  id: string,
  species: TidesBirdSpecies,
  number: number | null,
  season: TidesSeason,
  timing: TidesBirdTiming,
  power: TidesBirdPower,
): TidesBirdCard {
  return { id, species, number, season, timing, power };
}

/** Las 36 aves, nueve por estación, todas distintas (anexo, sección 5). */
export const BIRDS: readonly TidesBirdCard[] = [
  bird('B01', 'TERN', 1, 'SPRING', 'ON_PLAY', { kind: 'SWAP_TO_PEARL', ingredient: 'FISH' }),
  bird('B02', 'TERN', 2, 'SPRING', 'ROUND_END', { kind: 'PEARL_PER_ACTIVE', season: 'AUTUMN' }),
  bird('B03', 'GULL', 1, 'SPRING', 'ON_PLAY', { kind: 'PEARL_ON_BURN' }),
  bird('B04', 'GULL', 2, 'SPRING', 'ON_PLAY', { kind: 'PEARL_FOR_BIRD' }),
  bird('B05', 'PELICAN', 1, 'SPRING', 'ON_PLAY', { kind: 'SWAP_TO_PEARL', ingredient: 'SALT' }),
  bird('B06', 'PELICAN', 2, 'SPRING', 'ROUND_END', { kind: 'PEARL_PER_ACTIVE', season: 'WINTER' }),
  bird('B07', 'PUFFIN', null, 'SPRING', 'SPACE', {
    kind: 'SPACE',
    die: 'ELEMENT',
    effect: { type: 'GAIN', gain: { PEARL: 2 } },
  }),
  bird('B08', 'CORMORANT', 1, 'SPRING', 'ROUND_END', {
    kind: 'PEARL_PER_ACTIVE',
    season: 'SUMMER',
  }),
  bird('B09', 'CORMORANT', 2, 'SPRING', 'ON_PLAY', { kind: 'SWAP_TO_PEARL', ingredient: 'ALGAE' }),
  bird('B10', 'CORMORANT', null, 'SUMMER', 'ON_PLAY', { kind: 'BURN_ON_PLACE', season: 'AUTUMN' }),
  bird('B11', 'PELICAN', null, 'SUMMER', 'ON_PLAY', { kind: 'BURN_ON_PLACE', season: 'WINTER' }),
  bird('B12', 'PUFFIN', 1, 'SUMMER', 'ON_PLAY', { kind: 'BURN_ON_PLACE', season: 'SPRING' }),
  bird('B13', 'PUFFIN', 2, 'SUMMER', 'ON_PLAY', { kind: 'SET_ELEMENT', face: 'AIR' }),
  bird('B14', 'GULL', 1, 'SUMMER', 'ON_PLAY', { kind: 'BURN_ON_PLACE', season: 'PORT' }),
  bird('B15', 'GULL', 2, 'SUMMER', 'ON_PLAY', { kind: 'SET_ELEMENT', face: 'WATER' }),
  bird('B16', 'TERN', null, 'SUMMER', 'ON_PLAY', { kind: 'SET_ELEMENT', face: 'FIRE' }),
  bird('B17', 'ALBATROSS', 1, 'SUMMER', 'SPACE', {
    kind: 'SPACE',
    die: 'ELEMENT',
    effect: { type: 'MOVE_BOAT' },
  }),
  bird('B18', 'ALBATROSS', 2, 'SUMMER', 'ON_PLAY', { kind: 'BURN_ON_PLACE', season: 'SUMMER' }),
  bird('B19', 'CORMORANT', 1, 'AUTUMN', 'ON_PLAY', { kind: 'EXTRA_ON_PLACE', season: 'AUTUMN' }),
  bird('B20', 'CORMORANT', 2, 'AUTUMN', 'SPACE', {
    kind: 'SPACE',
    die: 'BOAT',
    effect: { type: 'GAIN', gain: { FISH: 3 } },
  }),
  bird('B21', 'PUFFIN', null, 'AUTUMN', 'SPACE', {
    kind: 'SPACE',
    die: 'BOAT',
    effect: { type: 'GAIN', gain: { ALGAE: 3 } },
  }),
  bird('B22', 'PELICAN', null, 'AUTUMN', 'ON_PLAY', { kind: 'EXTRA_ON_PLACE', season: 'SUMMER' }),
  bird('B23', 'GULL', null, 'AUTUMN', 'ON_PLAY', { kind: 'EXTRA_ON_PLACE', season: 'WINTER' }),
  bird('B24', 'ALBATROSS', 1, 'AUTUMN', 'SPACE', {
    kind: 'SPACE',
    die: 'BOAT',
    effect: { type: 'GAIN', gain: { SALT: 3 } },
  }),
  bird('B25', 'ALBATROSS', 2, 'AUTUMN', 'ON_PLAY', { kind: 'EXTRA_ON_PLACE', season: 'SPRING' }),
  bird('B26', 'TERN', 1, 'AUTUMN', 'SPACE', {
    kind: 'SPACE',
    die: 'ELEMENT',
    effect: { type: 'GAIN', gain: { FISH: 1, SALT: 1, ALGAE: 1 } },
  }),
  bird('B27', 'TERN', 2, 'AUTUMN', 'ON_PLAY', { kind: 'EXTRA_IN_PORT' }),
  bird('B28', 'TERN', null, 'WINTER', 'ROUND_END', { kind: 'POINTS_ON_CLAIM', season: 'WINTER' }),
  bird('B29', 'ALBATROSS', 1, 'WINTER', 'ROUND_END', { kind: 'POINTS_ON_CLAIM', season: 'SPRING' }),
  bird('B30', 'ALBATROSS', 2, 'WINTER', 'ROUND_END', { kind: 'PEARLS_FOR_POINTS' }),
  bird('B31', 'GULL', 1, 'WINTER', 'SPACE', {
    kind: 'SPACE',
    die: 'ELEMENT',
    effect: { type: 'POINTS', points: 2 },
  }),
  bird('B32', 'GULL', 2, 'WINTER', 'ON_PLAY', { kind: 'POINT_ON_USE' }),
  bird('B33', 'PELICAN', null, 'WINTER', 'ON_PLAY', { kind: 'POINT_ON_BOARD' }),
  bird('B34', 'PUFFIN', null, 'WINTER', 'ROUND_END', { kind: 'POINTS_ON_CLAIM', season: 'SUMMER' }),
  bird('B35', 'CORMORANT', 1, 'WINTER', 'ROUND_END', { kind: 'POINTS_ON_CLAIM', season: 'AUTUMN' }),
  bird('B36', 'CORMORANT', 2, 'WINTER', 'ROUND_END', { kind: 'SETS_FOR_POINTS' }),
];

function order(id: string, cost: string, points: number, use: TidesOrderUse): TidesOrderCard {
  const count = (letter: string) => [...cost].filter((one) => one === letter).length;
  return { id, cost: { FISH: count('P'), SALT: count('S'), ALGAE: count('G') }, points, use };
}

/** Los 32 encargos (anexo, sección 6). En el coste, P es pescado, S sal y G algas. */
export const ORDERS: readonly TidesOrderCard[] = [
  order('E01', 'PPG', 3, 'TURN_DIE'), // Brújula
  order('E02', 'GGG', 3, 'TURN_DIE'), // Brújula
  order('E03', 'SSG', 3, 'TURN_DIE'), // Brújula
  order('E04', 'SSS', 3, 'TURN_DIE'), // Brújula
  order('E05', 'SSSSSSS', 5, 'MOOR'), // Amarre firme
  order('E06', 'PPPPSSS', 5, 'MOOR'), // Amarre firme
  order('E07', 'GGGGGGG', 5, 'RETURN_BOAT'), // Rumbo a casa
  order('E08', 'PPPGGGG', 5, 'RETURN_BOAT'), // Rumbo a casa
  order('E09', 'PPPPP', 4, 'CROSS'), // Trueque de barcas
  order('E10', 'SSSSS', 4, 'CROSS'), // Trueque de barcas
  order('E11', 'PPGGG', 4, 'CROSS'), // Trueque de barcas
  order('E12', 'PPP', 3, 'BURN'), // Fogata de playa
  order('E13', 'PGG', 3, 'BURN'), // Fogata de playa
  order('E14', 'PSS', 3, 'BURN'), // Fogata de playa
  order('E15', 'GGG', 3, 'BURN'), // Fogata de playa
  order('E16', 'SG', 2, 'REROLL'), // Canción de faena
  order('E17', 'PG', 2, 'REROLL'), // Canción de faena
  order('E18', 'PG', 2, 'REROLL'), // Canción de faena
  order('E19', 'SG', 2, 'REROLL'), // Canción de faena
  order('E20', 'PS', 2, 'REROLL'), // Canción de faena
  order('E21', 'GGGGG', 4, 'TOW'), // Cabo de remolque
  order('E22', 'PPPPP', 4, 'TOW'), // Cabo de remolque
  order('E23', 'PPSSS', 4, 'TOW'), // Cabo de remolque
  order('E24', 'SSSGG', 4, 'TOW'), // Cabo de remolque
  order('E25', 'PPS', 3, 'MOOR_ELEMENT'), // Calma chicha
  order('E26', 'SSS', 3, 'MOOR_ELEMENT'), // Calma chicha
  order('E27', 'SGG', 3, 'MOOR_ELEMENT'), // Calma chicha
  order('E28', 'PPP', 3, 'MOOR_ELEMENT'), // Calma chicha
  order('E29', 'SG', 2, 'DOUBLE_SHIFT'), // Turno de guardia
  order('E30', 'PS', 2, 'DOUBLE_SHIFT'), // Turno de guardia
  order('E31', 'PG', 2, 'DOUBLE_SHIFT'), // Turno de guardia
  order('E32', 'PS', 2, 'DOUBLE_SHIFT'), // Turno de guardia
];
