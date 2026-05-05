export type GridLevel = 'easy' | 'medium' | 'hard';

export const GRID_SIZE: Record<GridLevel, number> = {
  easy: 10,
  medium: 8,
  hard: 6,
};

export const MOVE_COUNT: Record<GridLevel, number> = {
  easy: 25,
  medium: 20,
  hard: 15,
};

export type SpecialPowerType = 'row' | 'bomb' | 'col' | 'mega' | null;

export interface Cell {
  letter: string;
  row: number;
  col: number;
  specialPower: SpecialPowerType;
  fallId?: number;
}

export type Grid = Cell[][];

export interface Position {
  row: number;
  col: number;
}

export interface WordResult {
  word: string;
  path: Position[];
  score: number;
  comboCount: number;
  comboBonus: number;
  specialPowerCreated: SpecialPowerType;
  specialPowerPosition: Position | null;
}
