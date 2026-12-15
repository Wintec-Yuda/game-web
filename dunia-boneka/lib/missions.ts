import type { Item, Kind, RoomId } from "./items";

export interface Stats {
  blown: number;
  music: number;
  eaten: number;
  /** Nama hidangan yang pernah dimasak (tanpa kembar). */
  cooked: string[];
  /** Sayur terbanyak dalam satu hidangan. */
  dishVeg: number;
}

export const emptyStats = (): Stats => ({ blown: 0, music: 0, eaten: 0, cooked: [], dishVeg: 0 });

export type GoalKey = Kind | "blown" | "music" | "eaten" | "cooked" | "dishVeg";

export interface Goal {
  key: GoalKey;
  n: number;
  label: string;
}

export interface Mission {
  name: string;
  room: RoomId;
  level: "Mudah" | "Sedang" | "Sulit";
  story: string;
  goals: Goal[];
}

const g = (key: GoalKey, n: number, label: string): Goal => ({ key, n, label });

export const MISSIONS: Mission[] = [
  { name: "Pesta Balon", room: "pesta", level: "Mudah", story: "Mimi mau pesta! Hiasi ruangan dengan balon.",
    goals: [g("doll", 1, "Boneka"), g("balon", 3, "Balon")] },
  { name: "Kue dan Lilin", room: "pesta", level: "Mudah", story: "Taruh kue, nyalakan lilinnya, lalu tiup!",
    goals: [g("doll", 1, "Boneka"), g("kue", 1, "Kue"), g("blown", 1, "Lilin ditiup")] },
  { name: "Masak Pertama", room: "dapur", level: "Mudah", story: "Dodo lapar. Masukkan bahan ke panci, lalu ketuk kompor!",
    goals: [g("doll", 1, "Boneka"), g("kompor", 1, "Kompor"), g("cooked", 1, "Hidangan matang")] },
  { name: "Pesta Dua Sahabat", room: "pesta", level: "Sedang", story: "Dua boneka berpesta bersama. Siapkan balon dan kado!",
    goals: [g("doll", 2, "Boneka"), g("balon", 5, "Balon"), g("kue", 1, "Kue"), g("kado", 2, "Kado")] },
  { name: "Sup Sayur", room: "dapur", level: "Sedang", story: "Masak sup dari dua sayur berbeda, lalu ajak boneka makan.",
    goals: [g("doll", 1, "Boneka"), g("dishVeg", 2, "Sayur dalam satu sup"), g("eaten", 1, "Hidangan dimakan")] },
  { name: "Pesta Musik", room: "pesta", level: "Sedang", story: "Nyalakan musik, tiup lilin, dan pasang bendera!",
    goals: [g("doll", 2, "Boneka"), g("speaker", 1, "Speaker"), g("music", 1, "Musik menyala"), g("blown", 1, "Lilin ditiup"), g("bendera", 1, "Bendera"), g("kado", 3, "Kado")] },
  { name: "Ulang Tahun Besar", room: "pesta", level: "Sulit", story: "Pesta ulang tahun tiga sahabat. Semuanya harus lengkap!",
    goals: [g("doll", 3, "Boneka"), g("kue", 1, "Kue"), g("blown", 1, "Lilin ditiup"), g("balon", 6, "Balon"), g("kado", 2, "Kado"), g("music", 1, "Musik menyala"), g("bendera", 1, "Bendera"), g("meja", 1, "Meja")] },
  { name: "Restoran Boneka", room: "dapur", level: "Sulit", story: "Buka restoran! Masak dua hidangan berbeda untuk tamu.",
    goals: [g("doll", 2, "Boneka"), g("meja", 1, "Meja"), g("cooked", 2, "Hidangan berbeda"), g("eaten", 2, "Hidangan dimakan")] },
  { name: "Pesta Makan", room: "dapur", level: "Sulit", story: "Tiga tamu datang. Masak tiga hidangan berbeda dan habiskan!",
    goals: [g("doll", 3, "Boneka"), g("kulkas", 1, "Kulkas"), g("meja", 1, "Meja"), g("cooked", 3, "Hidangan berbeda"), g("eaten", 3, "Hidangan dimakan")] },
];

export interface GoalResult extends Goal {
  have: number;
  ok: boolean;
}

export function check(mission: Mission, items: Item[], stats: Stats): GoalResult[] {
  return mission.goals.map((goal) => {
    const have =
      goal.key === "blown" ? stats.blown
      : goal.key === "music" ? stats.music
      : goal.key === "eaten" ? stats.eaten
      : goal.key === "cooked" ? stats.cooked.length
      : goal.key === "dishVeg" ? stats.dishVeg
      : items.filter((item) => item.kind === goal.key).length;
    return { ...goal, have, ok: have >= goal.n };
  });
}

/** Jumlah barang yang diwajibkan; sisanya dihitung sebagai hiasan tambahan. */
export const required = (mission: Mission) =>
  mission.goals.filter((goal) => goal.key in { doll: 1, balon: 1, kue: 1, kado: 1, bendera: 1, meja: 1, speaker: 1, kompor: 1, kulkas: 1 }).reduce((sum, goal) => sum + goal.n, 0);

export const starsFor = (mission: Mission, count: number) => {
  const extra = count - required(mission);
  return extra >= 6 ? 3 : extra >= 3 ? 2 : 1;
};
