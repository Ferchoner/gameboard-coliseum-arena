import type {
  NavalBattleCell,
  NavalBattlePlacement,
  NavalBattleShipId,
} from '@gameboard/game-engine/naval-battle';

/**
 * Los avisos al colocar la flota (ADR-025, BN1). Repiten en el navegador la
 * regla de que los barcos no se superponen ni se tocan, también en
 * diagonal, solo para avisar en el momento: quien decide si la flota vale
 * sigue siendo el servidor. Es la única excepción a K7 (ADR-014).
 */

/** Cómo chocan dos barcos del borrador. */
export type NavalBattleClashKind = 'OVERLAP' | 'TOUCH';

export interface NavalBattleClash {
  readonly first: NavalBattleShipId;
  readonly second: NavalBattleShipId;
  readonly kind: NavalBattleClashKind;
}

type SizeOf = (ship: NavalBattleShipId) => number;

/** Las casillas que ocupa un barco colocado. */
export function placementCells(placement: NavalBattlePlacement, sizeOf: SizeOf): NavalBattleCell[] {
  return Array.from({ length: sizeOf(placement.ship) }, (_, step) =>
    placement.orientation === 'H'
      ? { row: placement.row, col: placement.col + step }
      : { row: placement.row + step, col: placement.col },
  );
}

const sameCell = (a: NavalBattleCell, b: NavalBattleCell) => a.row === b.row && a.col === b.col;
const nextTo = (a: NavalBattleCell, b: NavalBattleCell) =>
  Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1;

/** Cómo chocan dos barcos, o `null` si están separados. */
export function clashOf(
  a: NavalBattlePlacement,
  b: NavalBattlePlacement,
  sizeOf: SizeOf,
): NavalBattleClashKind | null {
  const cellsA = placementCells(a, sizeOf);
  const cellsB = placementCells(b, sizeOf);
  if (cellsA.some((one) => cellsB.some((other) => sameCell(one, other)))) return 'OVERLAP';
  if (cellsA.some((one) => cellsB.some((other) => nextTo(one, other)))) return 'TOUCH';
  return null;
}

/** Los pares de barcos del borrador que chocan, en el orden en que se colocaron. */
export function clashesOf(
  draft: readonly NavalBattlePlacement[],
  sizeOf: SizeOf,
): NavalBattleClash[] {
  const clashes: NavalBattleClash[] = [];
  draft.forEach((first, index) => {
    for (const second of draft.slice(index + 1)) {
      const kind = clashOf(first, second, sizeOf);
      if (kind) clashes.push({ first: first.ship, second: second.ship, kind });
    }
  });
  return clashes;
}

/**
 * Las casillas libres donde ningún barco puede empezar a ocupar sitio: las
 * que rodean a los barcos colocados, también en diagonal. Como `fila,columna`.
 */
export function forbiddenCells(
  draft: readonly NavalBattlePlacement[],
  sizeOf: SizeOf,
  size: number,
): Set<string> {
  const taken = draft.flatMap((placement) => placementCells(placement, sizeOf));
  const forbidden = new Set<string>();
  for (const cell of taken) {
    for (let row = cell.row - 1; row <= cell.row + 1; row += 1) {
      for (let col = cell.col - 1; col <= cell.col + 1; col += 1) {
        if (row < 0 || col < 0 || row >= size || col >= size) continue;
        if (taken.some((one) => one.row === row && one.col === col)) continue;
        forbidden.add(`${row},${col}`);
      }
    }
  }
  return forbidden;
}
