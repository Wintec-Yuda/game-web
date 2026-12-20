import type { ColorName, Tube } from "./mix";

export interface Level2 {
  name: string;
  emoji: string;
  difficulty: "Mudah" | "Sedang" | "Sulit";
  mode: "bunglon" | "naga" | "kembang";
  tubes: Tube[];
  /** Tiap babak: urutan warna yang harus dituang (biasanya satu warna). */
  rounds: ColorName[][];
}

const one = (...colors: ColorName[]) => colors.map((c) => [c]);
const EASY: Tube[] = ["m", "k", "b"];
const MEDIUM: Tube[] = ["m", "k", "b", "p"];
const HARD: Tube[] = ["m", "k", "b", "p", "h"];

export const MODES = {
  bunglon: "🦎 Bunglon Sembunyi",
  naga: "🐲 Kuali Naga Jahil",
  kembang: "🎆 Kembang Api Ingatan",
};

export const LEVELS_2: Level2[] = [
  { name: "Di Kebun", emoji: "🌿", difficulty: "Mudah", mode: "bunglon", tubes: EASY, rounds: one("hijau", "merah", "kuning", "oranye") },
  { name: "Di Taman Bunga", emoji: "🌷", difficulty: "Mudah", mode: "bunglon", tubes: EASY, rounds: one("ungu", "oranye", "biru", "hijau") },
  { name: "Di Terumbu", emoji: "🪸", difficulty: "Mudah", mode: "bunglon", tubes: MEDIUM, rounds: one("pink", "birumuda", "ungu", "krem") },
  { name: "Telur Naga", emoji: "🥚", difficulty: "Sedang", mode: "naga", tubes: EASY, rounds: one("oranye", "hijau", "ungu", "coklat") },
  { name: "Gua Kristal", emoji: "💎", difficulty: "Sedang", mode: "naga", tubes: MEDIUM, rounds: one("lavender", "tosca", "hijaumuda", "emas") },
  { name: "Gunung Api", emoji: "🌋", difficulty: "Sedang", mode: "naga", tubes: HARD, rounds: one("jingga", "anggur", "marun", "nila") },
  { name: "Malam Pertama", emoji: "🎇", difficulty: "Sulit", mode: "kembang", tubes: EASY, rounds: [["merah", "biru"], ["hijau", "oranye"], ["ungu", "kuning", "hijau"]] },
  { name: "Pesta Kota", emoji: "🎆", difficulty: "Sulit", mode: "kembang", tubes: MEDIUM, rounds: [["pink", "tosca"], ["emas", "birumuda", "ungu"], ["lavender", "oranye", "hijaumuda"]] },
  { name: "Tahun Baru", emoji: "🎉", difficulty: "Sulit", mode: "kembang", tubes: HARD, rounds: [["marun", "abu"], ["nila", "jingga", "hijautua"], ["anggur", "coklat", "krem"]] },
];
