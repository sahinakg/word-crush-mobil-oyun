export type JokerKey = 'balik' | 'tekerlek' | 'lolipop' | 'degistirme' | 'karistirma' | 'parti';

export interface JokerDef {
  key: JokerKey;
  name: string;
  emoji: string;
  price: number;
  description: string;
  usage: string;
  howTo: string;
}

export const JOKERS: JokerDef[] = [
  {
    key: 'balik',
    name: 'Balık',
    emoji: '🐟',
    price: 100,
    description: 'Gridde rastgele harfleri yok eder',
    usage: 'Gridde rastgele seçilen harfleri yok ederek yeni harf düşmesini sağlar',
    howTo: 'Joker çubuğundan seçince otomatik uygulanır',
  },
  {
    key: 'tekerlek',
    name: 'Tekerlek',
    emoji: '⭕',
    price: 200,
    description: 'Seçili harfin satır ve sütununu temizler',
    usage: 'Seçtiğin harfin bulunduğu satır ve sütundaki tüm harfleri temizler',
    howTo: 'Jokeri seç, ardından hedef hücreye dokun',
  },
  {
    key: 'lolipop',
    name: 'Lolipop Kırıcı',
    emoji: '🍭',
    price: 75,
    description: 'Seçilen tek bir harfi yok eder',
    usage: 'İstediğin tek bir harfi gridden kaldırır',
    howTo: 'Jokeri seç, ardından kaldırmak istediğin hücreye dokun',
  },
  {
    key: 'degistirme',
    name: 'Serbest Değiştirme',
    emoji: '🤝',
    price: 125,
    description: 'Komşu iki harfin yerini değiştirir',
    usage: 'Komşu iki harfin yerini birbiriyle değiştirir',
    howTo: 'Jokeri seç, önce birinci sonra ikinci hücreye dokun',
  },
  {
    key: 'karistirma',
    name: 'Harf Karıştırma',
    emoji: '🌈',
    price: 300,
    description: 'Tüm grid harflerini karıştırır',
    usage: 'Gripteki tüm harflerin yerini rastgele karıştırır, kelime bulmayı kolaylaştırabilir',
    howTo: 'Joker çubuğundan seçince otomatik uygulanır',
  },
  {
    key: 'parti',
    name: 'Parti Güçlendiricisi',
    emoji: '🎉',
    price: 400,
    description: 'Tüm grid temizlenir, yeni harfler düşer',
    usage: 'Tüm grid temizlenerek yerlerine yeni harfler düşer',
    howTo: 'Joker çubuğundan seçince otomatik uygulanır',
  },
];

export const JOKER_MAP: Record<JokerKey, JokerDef> = Object.fromEntries(
  JOKERS.map(j => [j.key, j])
) as Record<JokerKey, JokerDef>;

export const STARTING_GOLD = 9999;
