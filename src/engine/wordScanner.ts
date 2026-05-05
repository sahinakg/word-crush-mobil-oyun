import { Grid } from './types';
import { isValidWord, hasPrefix } from '../data/dictionary';

const DIRS: [number, number][] = [
  [-1, -1], [-1, 0], [-1, 1],
  [ 0, -1],          [ 0, 1],
  [ 1, -1], [ 1, 0], [ 1, 1],
];

const MAX_WORD_LENGTH = 10;
const MAX_SCAN_WORDS = 150;

interface WordResult {
  word: string;
  path: [number, number][];
}


function dfs(
  grid: Grid,
  row: number,
  col: number,
  visited: boolean[][],
  prefix: string,
  path: [number, number][],
  results: WordResult[],
  maxResults: number,
): boolean {
  const letter = grid[row][col].letter;
  const word = prefix + letter;

  if (!hasPrefix(word)) return false;

  path.push([row, col]);

  if (word.length >= 3 && isValidWord(word)) {
    results.push({ word, path: [...path] });
    if (results.length >= maxResults) {
      path.pop();
      return true;
    }
  }

  if (word.length < MAX_WORD_LENGTH) {
    const size = grid.length;
    visited[row][col] = true;

    for (const [dr, dc] of DIRS) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      if (visited[nr][nc]) continue;
      if (dfs(grid, nr, nc, visited, word, path, results, maxResults)) {
        visited[row][col] = false;
        path.pop();
        return true;
      }
    }

    visited[row][col] = false;
  }

  path.pop();
  return false;
}

function findWords(grid: Grid, maxResults: number): WordResult[] {
  const size = grid.length;
  const results: WordResult[] = [];
  const visited: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  for (let r = 0; r < size && results.length < maxResults; r++) {
    for (let c = 0; c < size && results.length < maxResults; c++) {
      dfs(grid, r, c, visited, '', [], results, maxResults);
    }
  }

  return results;
}

// Kelimeler ortak harf kullanamayacak şekilde max kaç kelime seçilebilir (greedy, uzundan kısa).
function countNonOverlapping(words: WordResult[]): number {
  const sorted = [...words].sort((a, b) => b.word.length - a.word.length);
  const usedCells = new Set<string>();
  let count = 0;

  for (const { path } of sorted) {
    const keys = path.map(([r, c]) => `${r},${c}`);
    if (keys.every(k => !usedCells.has(k))) {
      for (const k of keys) usedCells.add(k);
      count++;
    }
  }

  return count;
}

export function scanGrid(grid: Grid): string[] {
  return findWords(grid, MAX_SCAN_WORDS).map(r => r.word);
}

// Tek kelime bulunca durur — hızlı "oynanabilir mi?" kontrolü.
export function hasAnyWord(grid: Grid): boolean {
  const size = grid.length;
  const results: WordResult[] = [];
  const visited: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      dfs(grid, r, c, visited, '', [], results, 1);
      if (results.length > 0) return true;
    }
  }

  return false;
}

// Ortak harf kullanamayacak şekilde oluşturulabilecek kelime sayısı.
export function countAvailableWords(grid: Grid): number {
  const words = findWords(grid, MAX_SCAN_WORDS);
  return countNonOverlapping(words);
}
