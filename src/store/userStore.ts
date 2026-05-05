import AsyncStorage from '@react-native-async-storage/async-storage';
import { STARTING_GOLD, JokerKey } from '../constants/jokers';

const KEY_USERNAME = '@username';
const KEY_GOLD = '@gold';
const KEY_JOKERS = '@jokers';

export type JokerInventory = Record<JokerKey, number>;

const DEFAULT_JOKERS: JokerInventory = {
  balik: 0, tekerlek: 0, lolipop: 0,
  degistirme: 0, karistirma: 0, parti: 0,
};

export async function getUsername(): Promise<string | null> {
  return AsyncStorage.getItem(KEY_USERNAME);
}

export async function setUsername(name: string): Promise<void> {
  await AsyncStorage.setItem(KEY_USERNAME, name);
}

export async function getGold(): Promise<number> {
  const val = await AsyncStorage.getItem(KEY_GOLD);
  return val !== null ? parseInt(val, 10) : STARTING_GOLD;
}

export async function setGold(amount: number): Promise<void> {
  await AsyncStorage.setItem(KEY_GOLD, String(amount));
}

export async function spendGold(amount: number): Promise<boolean> {
  const current = await getGold();
  if (current < amount) return false;
  await setGold(current - amount);
  return true;
}

export async function getJokers(): Promise<JokerInventory> {
  const val = await AsyncStorage.getItem(KEY_JOKERS);
  if (!val) return { ...DEFAULT_JOKERS };
  try {
    return { ...DEFAULT_JOKERS, ...JSON.parse(val) };
  } catch {
    return { ...DEFAULT_JOKERS };
  }
}

export async function addJoker(key: JokerKey, qty = 1): Promise<void> {
  const inv = await getJokers();
  inv[key] = (inv[key] ?? 0) + qty;
  await AsyncStorage.setItem(KEY_JOKERS, JSON.stringify(inv));
}

export async function useJoker(key: JokerKey): Promise<boolean> {
  const inv = await getJokers();
  if ((inv[key] ?? 0) <= 0) return false;
  inv[key] -= 1;
  await AsyncStorage.setItem(KEY_JOKERS, JSON.stringify(inv));
  return true;
}
