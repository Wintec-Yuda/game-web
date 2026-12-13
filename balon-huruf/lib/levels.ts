export type Difficulty = "Mudah" | "Sedang" | "Sulit";

export interface Word {
  text: string;
  emoji: string;
}

export interface Level {
  name: string;
  emoji: string;
  difficulty: Difficulty;
  words: Word[];
}

const level = (difficulty: Difficulty, name: string, emoji: string, words: string): Level => ({
  difficulty,
  name,
  emoji,
  words: words.split(" ").map((pair) => {
    const [text, icon] = pair.split(":");
    return { text, emoji: icon };
  }),
});

export const LEVELS: Level[] = [
  level("Mudah", "Di Rumah", "🏡", "IBU:👩 API:🔥 TAS:🎒"),
  level("Mudah", "Jajan", "🧃", "KUE:🍰 TEH:🍵 UBI:🍠"),
  level("Mudah", "Sekitar Kita", "🚌", "BUS:🚌 JAM:⏰ ROK:👗"),
  level("Sedang", "Hewan", "🐮", "SAPI:🐄 IKAN:🐟 AYAM:🐔"),
  level("Sedang", "Mainan", "⚽", "BOLA:⚽ TOPI:🧢 KUDA:🐴"),
  level("Sedang", "Jalan-Jalan", "🏠", "RUMAH:🏠 BUNGA:🌸 KAPAL:🚢"),
  level("Sulit", "Kesukaanku", "🍌", "PISANG:🍌 KUCING:🐱 PAYUNG:☂️"),
  level("Sulit", "Petualang", "🚲", "SEPEDA:🚲 WORTEL:🥕 BINTANG:⭐"),
  level("Sulit", "Juara", "🏆", "PESAWAT:✈️ KELINCI:🐰 SEMANGKA:🍉"),
];
