import { isValidWord } from '../data/dictionary';
import { Position } from './types';

export function isAdjacent(a: Position, b: Position): boolean {
  return Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1 && !(a.row === b.row && a.col === b.col);
}

export function isPathValid(path: Position[]): boolean {
  if (path.length < 3) return false;
  for (let i = 1; i < path.length; i++) {
    if (!isAdjacent(path[i - 1], path[i])) return false;
    // Aynı hücre tekrar seçilemez
    for (let j = 0; j < i; j++) {
      if (path[j].row === path[i].row && path[j].col === path[i].col) return false;
    }
  }
  return true;
}

export function validateWord(word: string, path: Position[]): boolean {
  if (!isPathValid(path)) return false;
  return isValidWord(word);
}
