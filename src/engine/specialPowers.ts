import { SpecialPowerType, Grid, Position, Cell } from './types';
import { getRandomLetter } from '../data/letterFrequency';

export function getSpecialPowerForLength(len: number): SpecialPowerType {
  if (len >= 7) return 'mega';
  if (len === 6) return 'col';
  if (len === 5) return 'bomb';
  if (len === 4) return 'row';
  return null;
}

export const SPECIAL_POWER_ICONS: Record<NonNullable<SpecialPowerType>, string> = {
  row:  '⇆',
  bomb: '✹',
  col:  '⇅',
  mega: '✪',
};

let _fallCounter = 0;

function emptyCell(row: number, col: number): Cell {
  _fallCounter++;
  return { letter: getRandomLetter(), row, col, specialPower: null, fallId: _fallCounter };
}

// Özel güç tetiklendi — etkilenen hücrelerin listesini döndür
export function triggerSpecialPower(
  grid: Grid,
  pos: Position,
  power: NonNullable<SpecialPowerType>,
): Position[] {
  const size = grid.length;
  const affected: Position[] = [];

  if (power === 'row') {
    for (let c = 0; c < size; c++) affected.push({ row: pos.row, col: c });
  } else if (power === 'col') {
    for (let r = 0; r < size; r++) affected.push({ row: r, col: pos.col });
  } else if (power === 'bomb') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = pos.row + dr;
        const nc = pos.col + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          affected.push({ row: nr, col: nc });
        }
      }
    }
  } else if (power === 'mega') {
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const nr = pos.row + dr;
        const nc = pos.col + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          affected.push({ row: nr, col: nc });
        }
      }
    }
  }
  return affected;
}

// Hücreleri gridden sil ve yerçekimi uygula 
export function applyGravityAndRefill(grid: Grid, removed: Position[]): Grid {
  const size = grid.length;
  const newGrid: Grid = grid.map(row => row.map(cell => ({ ...cell })));

  const removedSet = new Set(removed.map(p => `${p.row},${p.col}`));

  for (let c = 0; c < size; c++) {
    // Sütunu aşağıdan yukarıya tara, silinen hücreleri kaldır
    const column: Cell[] = [];
    for (let r = size - 1; r >= 0; r--) {
      if (!removedSet.has(`${r},${c}`)) {
        column.push({ ...newGrid[r][c], row: r, col: c });
      }
    }
    // Eksik hücreler için yeni harfler üret
    while (column.length < size) {
      column.push(emptyCell(0, c));
    }
    // Geri doldur (en alt = index 0 olan)
    for (let r = size - 1; r >= 0; r--) {
      const cell = column[size - 1 - r];
      newGrid[r][c] = { ...cell, row: r, col: c };
    }
  }

  return newGrid;
}
