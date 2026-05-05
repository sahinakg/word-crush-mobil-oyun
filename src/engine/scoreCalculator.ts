import { getLetterPoint } from '../constants/letterPoints';
import { isValidWord } from '../data/dictionary';

export function calcWordScore(word: string): number {
  return [...word].reduce((sum, ch) => sum + getLetterPoint(ch), 0);
}

// Ana kelimedeki sıralı alt kelimeler (ardışık değil, sıralı)
function getSubsequences(word: string): string[] {
  const result: string[] = [];
  const len = word.length;
  
  for (let start = 0; start < len; start++) {
    for (let end = start + 3; end <= len; end++) {
      const sub = word.slice(start, end);
      if (sub !== word) result.push(sub);
    }
  }
  return result;
}

export interface ScoreBreakdown {
  base: number;
  comboWords: string[];
  comboBonus: number;
  total: number;
  comboCount: number;
}

export function calcTotalScore(word: string): ScoreBreakdown {
  const base = calcWordScore(word);
  const subs = getSubsequences(word).filter(s => isValidWord(s));
  const unique = [...new Set(subs)];
  const comboBonus = unique.reduce((s, w) => s + calcWordScore(w), 0);
  return {
    base,
    comboWords: unique,
    comboBonus,
    total: base + comboBonus,
    comboCount: unique.length + 1, // ana kelime de sayılır
  };
}
