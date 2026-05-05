import AsyncStorage from '@react-native-async-storage/async-storage';
import { GridLevel } from '../engine/types';

const KEY_HISTORY = '@game_history';

export interface GameRecord {
  id: number;
  date: string;
  level: GridLevel;
  score: number;
  wordCount: number;
  longestWord: string;
  durationSeconds: number;
}

export interface GlobalStats {
  totalGames: number;
  highScore: number;
  avgScore: number;
  totalWords: number;
  longestWord: string;
  totalSeconds: number;
}

export async function getHistory(): Promise<GameRecord[]> {
  const val = await AsyncStorage.getItem(KEY_HISTORY);
  if (!val) return [];
  try { return JSON.parse(val) as GameRecord[]; } catch { return []; }
}

export async function saveGame(record: Omit<GameRecord, 'id' | 'date'>): Promise<void> {
  const history = await getHistory();
  const newRecord: GameRecord = {
    ...record,
    id: history.length + 1,
    date: new Date().toLocaleDateString('tr-TR'),
  };
  history.unshift(newRecord); // en yeni başa
  await AsyncStorage.setItem(KEY_HISTORY, JSON.stringify(history));
}

export async function getGlobalStats(): Promise<GlobalStats> {
  const history = await getHistory();
  if (history.length === 0) {
    return { totalGames: 0, highScore: 0, avgScore: 0, totalWords: 0, longestWord: '', totalSeconds: 0 };
  }
  const scores = history.map(g => g.score);
  const allWords = history.flatMap(g => [g.longestWord]);
  const longest = allWords.reduce((a, b) => (b.length > a.length ? b : a), '');
  return {
    totalGames: history.length,
    highScore: Math.max(...scores),
    avgScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    totalWords: history.reduce((s, g) => s + g.wordCount, 0),
    longestWord: longest,
    totalSeconds: history.reduce((s, g) => s + g.durationSeconds, 0),
  };
}
