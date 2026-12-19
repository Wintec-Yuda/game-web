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
  tile: string;
  wall: string;
  fog: string;
}

export const WORLDS: World[] = [
  {
    name: "Kebun Apel", emoji: "🍎", item: "🍎", hero: "🐿️", friend: "🐝", plus: "🌳", minus: "🐇",
    bg: "#d9f5c5", dark: false, tile: "#fff7d6", wall: "#2f7d32", fog: "#a9d3a6", path: "#f3dfa2", reward: "pilih boneka kerajaan",
  },
  {
    name: "Laut Mutiara", emoji: "🐚", item: "🐚", hero: "🐢", friend: "🐬", plus: "🐠", minus: "🐙",
    bg: "#c8ecff", dark: false, tile: "#f1fbff", wall: "#2a6f97", fog: "#9cc3da", path: "#f6e7b4", reward: "pilih boneka kerajaan",
  },
  {
    name: "Angkasa Bintang", emoji: "⭐", item: "⭐", hero: "🧑‍🚀", friend: "👽", plus: "🌟", minus: "🕳️",
    bg: "#252b5c", dark: true, tile: "#4a529a", wall: "#aab2ff", fog: "#141735", path: "#7c83c9", reward: "pilih boneka kerajaan",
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

import type { MazeSpec } from "./maze";

export interface MazeLevel {
  name: Level["name"];
  spec: MazeSpec;
}

const TIERS: Record<Level["name"], Omit<MazeSpec, "max">> = {
  Mudah: { w: 5, h: 5, nmax: 3, minLen: 7, loops: 3, ladders: 1, snakes: 0, coins: 4 },
  Sedang: { w: 6, h: 6, nmax: 5, minLen: 10, loops: 4, ladders: 2, snakes: 1, coins: 6 },
  Sulit: { w: 7, h: 7, nmax: 8, minLen: 13, loops: 5, ladders: 2, snakes: 2, coins: 8 },
};
const MAX_BY_TIER = { Mudah: 12, Sedang: 20, Sulit: 30 } as const;

/** Level 2: papan labirin. Tiap dunia punya tiga papan dengan angka sedikit lebih besar. */
export const MAZES: MazeLevel[][] = [0, 1, 2].map((world) =>
  (["Mudah", "Sedang", "Sulit"] as const).map((name) => ({ name, spec: { ...TIERS[name], max: MAX_BY_TIER[name] + world * 3 } })),
);
