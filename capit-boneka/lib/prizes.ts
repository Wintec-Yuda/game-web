import { randomDoll, type Doll, type Gender } from "./doll";
import type { GoalKind, Level } from "./levels";

export const FLOOR = 336;
export const DOLL_H = 91;
export const CAPSULE_H = 50;

export interface Prize {
  id: number;
  kind: "doll" | "capsule";
  x: number;
  y: number;
  doll: Doll;
  rare: boolean;
  color: string;
}

const CAPSULE_COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#a855f7", "#f97316", "#ec4899"];
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const shuffle = <T,>(list: T[]) => list.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

interface Want {
  gender?: Gender;
  glasses?: boolean;
  hat?: boolean;
  rare?: boolean;
}

/** Boneka hadiah: yang biasa tidak bersayap dan tidak bermahkota, yang langka punya keduanya. */
export function prizeDoll(want: Want = {}): Doll {
  const doll = randomDoll(want.gender);
  if (want.rare) {
    doll.back = "sayap";
    doll.hat = "mahkota";
    return doll;
  }
  if (doll.back === "sayap") doll.back = "none";
  if (doll.hat === "mahkota") doll.hat = "topi";
  if (want.glasses && doll.glasses === "none") doll.glasses = "bulat";
  if (want.hat && doll.hat === "none") doll.hat = doll.gender === "perempuan" ? "pita" : "topi";
  return doll;
}

const wantFor = (kind: GoalKind): Want => {
  switch (kind) {
    case "perempuan":
    case "laki":
      return { gender: kind };
    case "kacamata":
      return { glasses: true };
    case "topi":
      return { hat: true };
    case "sayap":
      return { rare: true };
    default:
      return {};
  }
};

export const isRare = (doll: Doll) => doll.back === "sayap" && doll.hat === "mahkota";

/** Menyusun isi mesin: cukup boneka yang cocok dengan tugas, sisanya acak. */
export function buildPrizes(level: Level): Prize[] {
  const visible: Doll[] = [];
  for (const goal of level.goals) {
    if (goal.kind === "any") continue;
    for (let i = 0; i < goal.n + 1; i++) visible.push(prizeDoll(wantFor(goal.kind)));
  }
  while (visible.length < level.dolls) visible.push(prizeDoll());

  const items: Omit<Prize, "id" | "x" | "y">[] = [
    ...visible.map((doll) => ({ kind: "doll" as const, doll, rare: isRare(doll), color: "" })),
    ...Array.from({ length: level.capsules }, () => {
      const doll = prizeDoll({ rare: Math.random() < 0.12 });
      return { kind: "capsule" as const, doll, rare: isRare(doll), color: pick(CAPSULE_COLORS) };
    }),
  ];

  const total = items.length;
  const rows = total <= 8 ? [Math.ceil(total * 0.6), Math.floor(total * 0.4)] : [Math.ceil(total * 0.45), Math.ceil(total * 0.33), 0];
  rows[rows.length - 1] = total - rows.slice(0, -1).reduce((a, b) => a + b, 0);

  const prizes: Prize[] = [];
  let index = 0;
  const mixed = shuffle(items);
  rows.forEach((count, row) => {
    for (let i = 0; i < count; i++) {
      const base = 138 + ((i + 0.5) * 212) / count;
      prizes.push({
        ...mixed[index],
        id: index + 1,
        x: Math.round(base + (Math.random() - 0.5) * 10 + (row % 2 ? 0 : 0)),
        y: FLOOR - row * 34,
      });
      index++;
    }
  });
  return prizes;
}

export const prizeHeight = (p: Pick<Prize, "kind">) => (p.kind === "doll" ? DOLL_H : CAPSULE_H);
