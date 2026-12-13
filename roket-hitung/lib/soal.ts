export type Difficulty = "Mudah" | "Sedang" | "Sulit";

export interface Question {
  a: number;
  op: "+" | "−";
  b: number;
}

/** Rentang jawaban tiap tingkat. Mudah hanya tambah. */
const RANGE = {
  Mudah: { min: 2, max: 6, limit: 6, minus: false },
  Sedang: { min: 1, max: 10, limit: 10, minus: true },
  Sulit: { min: 5, max: 20, limit: 20, minus: true },
};

const between = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

/** `count` angka jawaban yang berbeda, urut dari kecil. Satu untuk tiap warna. */
export function pickAnswers(difficulty: Difficulty, count: number): number[] {
  const { min, max } = RANGE[difficulty];
  const pool = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = between(0, i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count).sort((a, b) => a - b);
}

/** Soal yang hasilnya `answer`. */
export function makeQuestion(difficulty: Difficulty, answer: number): Question {
  const { limit, minus } = RANGE[difficulty];
  const canAdd = answer >= 2;
  const canSubtract = minus && answer < limit;
  if (canSubtract && (!canAdd || Math.random() < 0.5)) {
    const b = between(1, limit - answer);
    return { a: answer + b, op: "−", b };
  }
  const a = between(1, answer - 1);
  return { a, op: "+", b: answer - a };
}

export const text = (q: Question) => `${q.a}${q.op}${q.b}`;
