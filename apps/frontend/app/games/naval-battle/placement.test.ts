import type { NavalBattlePlacement, NavalBattleShipId } from '@gameboard/game-engine/naval-battle';
import { describe, expect, it } from 'vitest';
import { clashesOf, clashOf, forbiddenCells, placementCells } from './placement';

const SIZES: Record<NavalBattleShipId, number> = { S5: 5, S4: 4, S3A: 3, S3B: 3, S2: 2 };
const sizeOf = (ship: NavalBattleShipId) => SIZES[ship];

const at = (
  ship: NavalBattleShipId,
  row: number,
  col: number,
  orientation: 'H' | 'V' = 'H',
): NavalBattlePlacement => ({ ship, row, col, orientation });

describe('avisos al colocar la flota de Batalla naval (ADR-025, BN1)', () => {
  it('sabe qué casillas ocupa un barco en horizontal y en vertical', () => {
    expect(placementCells(at('S3A', 2, 4), sizeOf)).toEqual([
      { row: 2, col: 4 },
      { row: 2, col: 5 },
      { row: 2, col: 6 },
    ]);
    expect(placementCells(at('S2', 0, 0, 'V'), sizeOf)).toEqual([
      { row: 0, col: 0 },
      { row: 1, col: 0 },
    ]);
  });

  it('distingue dos barcos superpuestos, que se tocan de lado o en diagonal, o separados', () => {
    expect(clashOf(at('S4', 0, 0), at('S2', 0, 3, 'V'), sizeOf)).toBe('OVERLAP');
    expect(clashOf(at('S4', 0, 0), at('S2', 1, 0), sizeOf)).toBe('TOUCH');
    expect(clashOf(at('S4', 0, 0), at('S2', 1, 4), sizeOf)).toBe('TOUCH');
    expect(clashOf(at('S4', 0, 0), at('S2', 0, 4), sizeOf)).toBe('TOUCH');
    expect(clashOf(at('S4', 0, 0), at('S2', 0, 5), sizeOf)).toBeNull();
    expect(clashOf(at('S4', 0, 0), at('S2', 2, 0), sizeOf)).toBeNull();
    expect(clashOf(at('S4', 0, 0), at('S2', 0, 6), sizeOf)).toBeNull();
  });

  it('lista cada par de barcos que choca, una vez', () => {
    const draft = [at('S5', 0, 0), at('S4', 1, 2), at('S2', 9, 8), at('S3A', 0, 2, 'V')];
    expect(clashesOf(draft, sizeOf)).toEqual([
      { first: 'S5', second: 'S4', kind: 'TOUCH' },
      { first: 'S5', second: 'S3A', kind: 'OVERLAP' },
      { first: 'S4', second: 'S3A', kind: 'OVERLAP' },
    ]);
    expect(clashesOf([at('S5', 0, 0), at('S2', 9, 8)], sizeOf)).toEqual([]);
  });

  it('marca como prohibidas las casillas libres alrededor de cada barco, sin salir de la cuadrícula', () => {
    const forbidden = forbiddenCells([at('S2', 0, 0)], sizeOf, 10);
    expect([...forbidden].sort()).toEqual(['0,2', '1,0', '1,1', '1,2']);
    expect(forbiddenCells([], sizeOf, 10).size).toBe(0);
  });
});
