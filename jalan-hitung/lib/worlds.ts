import type { Kind, Ops, Spec } from "./puzzle";

export interface World {
  name: string;
  emoji: string;
  item: string;
  hero: string;
  friend: string;
  plus: string;
  minus: string;
  bg: string;
  dark: boolean;
  path: string;
  reward: string;
}

export const WORLDS: World[] = [
  {
    name: "Kebun Apel", emoji: "🍎", item: "🍎", hero: "🐿️", friend: "🐝", plus: "🌳", minus: "🐇",
    bg: "#d9f5c5", dark: false, path: "#f3dfa2", reward: "pilih boneka kerajaan",
  },
  {
    name: "Laut Mutiara", emoji: "🐚", item: "🐚", hero: "🐢", friend: "🐬", plus: "🐠", minus: "🐙",
    bg: "#c8ecff", dark: false, path: "#f6e7b4", reward: "pilih boneka kerajaan",
  },
  {
    name: "Angkasa Bintang", emoji: "⭐", item: "⭐", hero: "🧑‍🚀", friend: "👽", plus: "🌟", minus: "🕳️",
    bg: "#252b5c", dark: true, path: "#7c83c9", reward: "pilih boneka kerajaan",
  },
];

export interface Level {
  name: "Mudah" | "Sedang" | "Sulit";
  spec: Spec;
}

const level = (name: Level["name"], max: number, gates: number, nmax: number, ops: Ops, kinds: Kind[], traps = false): Level => ({
  name,
  spec: { max, gates, nmax, ops, kinds, traps },
});

/** Tiap dunia punya tiga level: Mudah, Sedang, Sulit. */
export const LEVELS: Level[][] = [
  [
    level("Mudah", 10, 1, 4, "plus", ["hasil", "hasil", "hasil", "hasil", "proses"]),
    level("Sedang", 15, 2, 5, "mix", ["hasil", "proses", "jalur", "hasil", "jalur"]),
    level("Sulit", 20, 3, 7, "mix", ["jalur", "awal", "proses", "jalur", "hasil"], true),
  ],
  [
    level("Mudah", 12, 1, 4, "minus", ["hasil", "hasil", "hasil", "proses", "hasil"]),
    level("Sedang", 20, 2, 6, "mix", ["hasil", "jalur", "proses", "awal", "jalur"]),
    level("Sulit", 25, 3, 8, "mix", ["jalur", "awal", "proses", "jalur", "hasil"], true),
  ],
  [
    level("Mudah", 15, 1, 5, "mix", ["hasil", "hasil", "proses", "hasil", "proses"]),
    level("Sedang", 20, 2, 7, "mix", ["jalur", "awal", "proses", "jalur", "hasil"]),
    level("Sulit", 30, 3, 9, "mix", ["jalur", "awal", "jalur", "proses", "awal"], true),
  ],
];

export const ALL = LEVELS.flatMap((levels, world) => levels.map((l, i) => ({ world, index: i, level: l })));
export const ROUNDS = 5;
export const starsFor = (mistakes: number) => (mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1);
