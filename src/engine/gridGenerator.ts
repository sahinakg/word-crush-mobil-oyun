import { Grid, Cell, GridLevel, GRID_SIZE } from './types';
import { getContextualLetter } from '../data/letterFrequency';
import { hasAnyWord } from './wordScanner';
import { isDictionaryLoaded } from '../data/dictionary';

const GUARANTEED_WORDS = [
  'ARI', 'ANA', 'BAL', 'KAR', 'SAL', 'DAL', 'KAL', 'NAR', 'YAR', 'MAL',
  'ADA', 'ASA', 'KAN', 'TAR', 'KARA', 'MASA', 'SARI', 'DANA', 'ALAN',
  'KALAN', 'YALAN', 'TALAN', 'BAKAN', 'BALON', 'KALEM', 'KALE', 'ARABA',
  'ARMA', 'ARPA', 'BABA', 'BAKLA', 'CAM', 'CAN', 'DEM', 'DERE', 'DEDE',
  'EL', 'ELA', 'ELMA', 'EV', 'GÜL', 'GÜN', 'KAPI', 'KEDİ', 'KIR',
  'KIRA', 'LİMON', 'MASAL', 'NANE', 'OKUL', 'ORAN', 'PARA', 'SARAY',
  'TAVA', 'YOL', 'YEL', 'ZAMAN',
];

function makeEmptyGrid(size: number): Grid {
  const grid: Grid = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => ({
      letter: '',
      row: r,
      col: c,
      specialPower: null,
    } as Cell))
  );

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const neighbors: string[] = [];
      // Zaten doldurulmuş komşular: sol, sol-üst, üst, sağ-üst
      if (r > 0) neighbors.push(grid[r - 1][c].letter);
      if (c > 0) neighbors.push(grid[r][c - 1].letter);
      if (r > 0 && c > 0) neighbors.push(grid[r - 1][c - 1].letter);
      if (r > 0 && c < size - 1) neighbors.push(grid[r - 1][c + 1].letter);
      grid[r][c].letter = getContextualLetter(
        neighbors.filter(l => l !== '')
      );
    }
  }
  return grid;
}

const DIRS: [number, number][] = [
  [-1, -1], [-1, 0], [-1, 1],
  [ 0, -1],          [ 0, 1],
  [ 1, -1], [ 1, 0], [ 1, 1],
];

// Verilen grid'e bir kelimeyi yerleştirmeye çalışır.
// usedCells: önceden yerleştirilmiş kelimelerin işgal ettiği hücreler — örtüşme yasak.
// Başarılıysa yeni grid + bu kelimenin yolunu döner; başarısızsa null.
function injectWordSafe(
  grid: Grid,
  word: string,
  usedCells: Set<string>,
): { grid: Grid; path: [number, number][] } | null {
  const size = grid.length;
  const newGrid: Grid = grid.map(row => row.map(c => ({ ...c })));
  const letters = [...word];

  for (let attempt = 0; attempt < 120; attempt++) {
    const startR = Math.floor(Math.random() * size);
    const startC = Math.floor(Math.random() * size);
    const startKey = `${startR},${startC}`;
    if (usedCells.has(startKey)) continue;

    const path: [number, number][] = [[startR, startC]];
    const localUsed = new Set<string>([startKey]);
    let r = startR;
    let c = startC;
    let ok = true;

    for (let i = 1; i < letters.length; i++) {
      const shuffled = [...DIRS].sort(() => Math.random() - 0.5);
      let moved = false;
      for (const [dr, dc] of shuffled) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        const k = `${nr},${nc}`;
        if (localUsed.has(k)) continue;
        if (usedCells.has(k)) continue;
        r = nr; c = nc;
        path.push([r, c]);
        localUsed.add(k);
        moved = true;
        break;
      }
      if (!moved) { ok = false; break; }
    }

    if (ok && path.length === letters.length) {
      path.forEach(([pr, pc], i) => {
        newGrid[pr][pc] = { letter: letters[i], row: pr, col: pc, specialPower: null };
      });
      return { grid: newGrid, path };
    }
  }
  return null;
}

function pickRandomWords(count: number): string[] {
  const pool = [...GUARANTEED_WORDS];
  const chosen: string[] = [];
  while (chosen.length < count && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    chosen.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return chosen;
}

// Grid'e 3-4 farklı kelimeyi örtüşmeyecek şekilde enjekte et.
function injectMultipleWords(grid: Grid, count: number): Grid {
  const used = new Set<string>();
  let working = grid;
  const candidates = pickRandomWords(Math.max(count + 4, 8));
  let placed = 0;

  for (const word of candidates) {
    if (placed >= count) break;
    const result = injectWordSafe(working, word, used);
    if (result) {
      working = result.grid;
      for (const [pr, pc] of result.path) used.add(`${pr},${pc}`);
      placed++;
    }
  }
  return working;
}

export async function generateGrid(level: GridLevel): Promise<Grid> {
  const size = GRID_SIZE[level];
  const target = size >= 8 ? 4 : 3;

  for (let attempt = 0; attempt < 5; attempt++) {
    let grid = makeEmptyGrid(size);
    grid = injectMultipleWords(grid, target);
    // Sözlük yüklüyse gerçek DFS ile doğrula; yüklü değilse enjeksiyon yeterli.
    if (!isDictionaryLoaded() || hasAnyWord(grid)) return grid;
  }

  // Fallback: son denemeyi döndür
  let grid = makeEmptyGrid(size);
  return injectMultipleWords(grid, target);
}

export function reshuffleIfNeeded(grid: Grid): Grid {
  // Sözlük yüklüyse gerçek kelime kontrolü yap; kelime varsa dokunma.
  if (!isDictionaryLoaded() || hasAnyWord(grid)) return grid;
  const size = grid.length;
  const target = size >= 8 ? 2 : 1;
  return injectMultipleWords(grid, target);
}
