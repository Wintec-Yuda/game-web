export type GoalKind = "any" | "perempuan" | "laki" | "kacamata" | "topi" | "sayap";

export interface Goal {
  kind: GoalKind;
  n: number;
}

export interface Level {
  name: string;
  emoji: string;
  difficulty: "Mudah" | "Sedang" | "Sulit";
  goals: Goal[];
  /** 0 = tanpa batas kesempatan. */
  attempts: number;
  /** Jumlah boneka dan kapsul kejutan di dalam mesin. */
  dolls: number;
  capsules: number;
  /** Seberapa dekat capit harus ke hadiah agar bisa menjepit (piksel). */
  grip: number;
  /** Peluang hadiah terlepas saat dibawa. */
  slip: number;
  /** Capit bergoyang ke kiri-kanan. */
  sway: boolean;
  /** Kecepatan geser capit (piksel per detik). */
  speed: number;
  color: string;
}

const EASY = { difficulty: "Mudah", attempts: 0, grip: 40, slip: 0.05, sway: false, speed: 125, color: "#ff8fb8" } as const;
const MEDIUM = { difficulty: "Sedang", grip: 28, slip: 0.25, sway: false, speed: 110, color: "#5aa9ff" } as const;
const HARD = { difficulty: "Sulit", grip: 22, slip: 0.4, sway: true, speed: 100, color: "#a97dff" } as const;

export const LEVELS: Level[] = [
  { ...EASY, name: "Capit Pertama", emoji: "🎈", goals: [{ kind: "any", n: 2 }], dolls: 7, capsules: 0 },
  { ...EASY, name: "Para Putri", emoji: "👧", goals: [{ kind: "perempuan", n: 2 }], dolls: 7, capsules: 0 },
  { ...EASY, name: "Para Pangeran", emoji: "👦", goals: [{ kind: "laki", n: 2 }], dolls: 7, capsules: 0 },
  { ...MEDIUM, name: "Kapsul Kejutan", emoji: "🎁", goals: [{ kind: "any", n: 3 }], attempts: 9, dolls: 8, capsules: 3 },
  { ...MEDIUM, name: "Dua Pasang", emoji: "👫", goals: [{ kind: "perempuan", n: 2 }, { kind: "laki", n: 2 }], attempts: 10, dolls: 8, capsules: 3 },
  { ...MEDIUM, name: "Gaya Keren", emoji: "😎", goals: [{ kind: "topi", n: 2 }, { kind: "kacamata", n: 2 }], attempts: 10, dolls: 8, capsules: 3 },
  { ...HARD, name: "Capit Goyang", emoji: "🎢", goals: [{ kind: "any", n: 4 }], attempts: 10, dolls: 9, capsules: 4 },
  { ...HARD, name: "Boneka Bersayap", emoji: "🧚", goals: [{ kind: "sayap", n: 1 }, { kind: "any", n: 2 }], attempts: 10, dolls: 9, capsules: 4 },
  { ...HARD, name: "Raja Capit", emoji: "👑", goals: [{ kind: "perempuan", n: 2 }, { kind: "laki", n: 2 }, { kind: "sayap", n: 1 }], attempts: 12, dolls: 9, capsules: 4 },
];

export const GOAL_LABEL: Record<GoalKind, string> = {
  any: "Boneka",
  perempuan: "Boneka perempuan",
  laki: "Boneka laki-laki",
  kacamata: "Boneka berkacamata",
  topi: "Boneka bertopi",
  sayap: "Boneka bersayap ✨",
};

import type { Doll } from "./doll";

export function matches(doll: Doll, kind: GoalKind) {
  switch (kind) {
    case "perempuan":
      return doll.gender === "perempuan";
    case "laki":
      return doll.gender === "laki";
    case "kacamata":
      return doll.glasses !== "none";
    case "topi":
      return doll.hat !== "none";
    case "sayap":
      return doll.back === "sayap";
    default:
      return true;
  }
}

export const goalsMet = (level: Level, won: Doll[]) =>
  level.goals.every((goal) => won.filter((d) => matches(d, goal.kind)).length >= goal.n);

/** Bintang dari banyaknya percobaan yang tidak membawa hasil. */
export const starsFor = (used: number, won: number) => {
  const wasted = used - won;
  return wasted <= 2 ? 3 : wasted <= 5 ? 2 : 1;
};
