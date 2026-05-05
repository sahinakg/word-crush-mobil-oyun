
import kelimeler from '../../kelimeler.json';

let wordSet: Set<string> = new Set();
let loaded = false;

// Türkçe karakterleri büyük harfe çevir 
function normalizeTr(s: string): string {
  return s
    .replace(/i/g, 'İ')
    .replace(/ı/g, 'I')
    .replace(/ş/g, 'Ş')
    .replace(/ğ/g, 'Ğ')
    .replace(/ü/g, 'Ü')
    .replace(/ö/g, 'Ö')
    .replace(/ç/g, 'Ç')
    .toUpperCase();
}

let prefixSet: Set<string> = new Set();

// Oyun başlamadan önce çağrılmalı
export async function loadDictionary(): Promise<void> {
  if (loaded) return;
  const words = (kelimeler as string[]).map(w => normalizeTr(w));
  wordSet = new Set(words);
  for (const word of words) {
    for (let i = 1; i <= word.length; i++) {
      prefixSet.add(word.slice(0, i));
    }
  }
  loaded = true;
}

export function hasPrefix(s: string): boolean {
  return prefixSet.has(s);
}

export function isValidWord(word: string): boolean {
  if (!word || word.length < 3) return false;
  const upper = normalizeTr(word);
  return wordSet.has(upper);
}

export function getAllWords(): Set<string> {
  return wordSet;
}

export function isDictionaryLoaded(): boolean {
  return loaded;
}
