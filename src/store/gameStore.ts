import { Grid, GridLevel, MOVE_COUNT } from '../engine/types';
import { JokerKey } from '../constants/jokers';
import { JokerInventory } from './userStore';

export interface GameState {
  grid: Grid;
  level: GridLevel;
  movesLeft: number;
  score: number;
  wordCount: number;
  longestWord: string;
  startTime: number;
  availableWordCount: number;
  jokers: JokerInventory;
  activeJoker: JokerKey | null;
}

let _state: GameState | null = null;

export function initGame(grid: Grid, level: GridLevel, jokers: JokerInventory): GameState {
  _state = {
    grid,
    level,
    movesLeft: MOVE_COUNT[level],
    score: 0,
    wordCount: 0,
    longestWord: '',
    startTime: Date.now(),
    availableWordCount: 0,
    jokers,
    activeJoker: null,
  };
  return _state;
}

export function getGameState(): GameState | null {
  return _state;
}

export function updateGrid(grid: Grid): void {
  if (_state) _state.grid = grid;
}

export function applyWordResult(word: string, points: number): void {
  if (!_state) return;
  _state.score += points;
  _state.wordCount += 1;
  _state.movesLeft -= 1;
  if (word.length > _state.longestWord.length) _state.longestWord = word;
}

export function applyFailedAttempt(): void {
  if (_state) _state.movesLeft -= 1;
}

export function setAvailableWordCount(count: number): void {
  if (_state) _state.availableWordCount = count;
}

export function setActiveJoker(key: JokerKey | null): void {
  if (_state) _state.activeJoker = key;
}

export function isGameOver(): boolean {
  return _state !== null && _state.movesLeft <= 0;
}

export function getElapsedSeconds(): number {
  if (!_state) return 0;
  return Math.floor((Date.now() - _state.startTime) / 1000);
}

export function clearGame(): void {
  _state = null;
}
