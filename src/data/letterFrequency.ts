const FREQUENCY_TABLE: Array<[string, number]> = [
  ['A', 12], ['E', 9], ['İ', 8], ['L', 7], ['R', 7], ['N', 7],
  ['K', 5],  ['M', 5], ['T', 5], ['S', 5], ['Y', 4], ['D', 5],
  ['I', 3],  ['O', 3], ['U', 3], ['B', 3], ['H', 2], ['Ü', 2],
  ['C', 1],  ['Ç', 2], ['Ş', 2], ['Z', 2], ['G', 2], ['P', 1],
  ['Ö', 1],  ['V', 1], ['F', 1], ['Ğ', 1], ['J', 1],
];

export const LETTER_POOL: string[] = FREQUENCY_TABLE.flatMap(([l, w]) =>
  Array(w).fill(l)
);

export const getRandomLetter = (): string =>
  LETTER_POOL[Math.floor(Math.random() * LETTER_POOL.length)];

// Türkçe sesli/sessiz sınıflandırması
const VOWELS = new Set(['A', 'E', 'İ', 'I', 'O', 'U', 'Ö', 'Ü']);
const CONSONANTS = new Set([
  'B', 'C', 'Ç', 'D', 'F', 'G', 'Ğ', 'H', 'J', 'K', 'L', 'M',
  'N', 'P', 'R', 'S', 'Ş', 'T', 'V', 'Y', 'Z',
]);

const isVowel = (l: string): boolean => VOWELS.has(l);
const isConsonant = (l: string): boolean => CONSONANTS.has(l);

// Sesli ve sessiz harflerin frekansa göre ayrı havuzları (O(1) lookup için önceden hesaplanır)
const VOWEL_POOL: string[] = LETTER_POOL.filter(isVowel);
const CONSONANT_POOL: string[] = LETTER_POOL.filter(isConsonant);

// Türkçe bigram bonus tablosu — bir komşunun yanında daha olası harfler
const BIGRAM_BONUS: Record<string, string[]> = {
  'A': ['R', 'N', 'L', 'K', 'T', 'S', 'M', 'Y', 'D'],
  'E': ['R', 'N', 'L', 'K', 'T', 'S', 'M'],
  'İ': ['N', 'L', 'K', 'T', 'S', 'R'],
  'I': ['N', 'L', 'K', 'R', 'Ş'],
  'K': ['A', 'E', 'İ', 'I'],
  'R': ['A', 'E', 'İ', 'I'],
  'N': ['A', 'E', 'İ', 'I'],
  'L': ['A', 'E', 'İ', 'I'],
};

export function getContextualLetter(neighborLetters: string[]): string {
  if (!neighborLetters || neighborLetters.length === 0) {
    return getRandomLetter();
  }

  let vowelCount = 0;
  let consonantCount = 0;
  for (const l of neighborLetters) {
    if (isVowel(l)) vowelCount++;
    else if (isConsonant(l)) consonantCount++;
  }

  let pool: string[];
  if (consonantCount > vowelCount) {
    // Sessiz çoğunlukta: sesli 3x ağırlıklı, sessiz 1x
    pool = [...VOWEL_POOL, ...VOWEL_POOL, ...VOWEL_POOL, ...CONSONANT_POOL];
  } else if (vowelCount > consonantCount) {
    // Sesli çoğunlukta: sessiz 3x ağırlıklı, sesli 1x
    pool = [...CONSONANT_POOL, ...CONSONANT_POOL, ...CONSONANT_POOL, ...VOWEL_POOL];
  } else {
    pool = [...LETTER_POOL];
  }

  // Bigram bonusu: en fazla 2 komşuyu kullan
  const considered = neighborLetters.slice(0, 2);
  for (const n of considered) {
    const bonusList = BIGRAM_BONUS[n];
    if (bonusList) {
      for (const b of bonusList) {
        // Tek karakterli, geçerli harfleri 2 kez ekle
        if (b.length === 1) {
          pool.push(b);
          pool.push(b);
        }
      }
    }
  }

  return pool[Math.floor(Math.random() * pool.length)];
}
