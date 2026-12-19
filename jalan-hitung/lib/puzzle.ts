export type Kind = "hasil" | "proses" | "awal" | "jalur";
export type Ops = "plus" | "minus" | "mix";

export interface Gate {
  op: "+" | "-";
  n: number;
}

export interface Option {
  label: string;
  ok: boolean;
  /** Untuk soal jalur: nomor jalur di percabangan. */
  route?: number;
}

export interface Puzzle {
  kind: Kind;
  start: number;
  /** Tiap langkah punya 1 gerbang, atau 2 gerbang bila ada percabangan. */
  steps: Gate[][];
  /** Jalur yang benar di tiap langkah. */
  pick: number[];
  end: number;
  /** Langkah yang disembunyikan (soal proses), atau -1. */
  hide: number;
  options: Option[];
}

export interface Spec {
  max: number;
  gates: number;
  nmax: number;
  ops: Ops;
  kinds: Kind[];
  traps?: boolean;
}

export const delta = (g: Gate) => (g.op === "+" ? g.n : -g.n);
export const gateText = (g: Gate) => `${g.op === "+" ? "+" : "−"}${g.n}`;

const rand = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const shuffle = <T,>(list: T[]) => list.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

function makeGate(v: number, max: number, ops: Ops, nmax: number): Gate {
  let op: "+" | "-" = ops === "plus" ? "+" : ops === "minus" ? "-" : Math.random() < 0.5 ? "+" : "-";
  if (op === "+" && v >= max) op = "-";
  if (op === "-" && v <= 0) op = "+";
  const room = op === "+" ? max - v : v;
  return { op, n: rand(1, Math.max(1, Math.min(nmax, room))) };
}

export function numberOptions(correct: number, max: number) {
  const near = shuffle([correct + 1, correct - 1, correct + 2, correct - 2, correct + 3].filter((n) => n >= 0 && n <= max + 3 && n !== correct));
  return shuffle([correct, near[0], near[1]]).map((n) => ({ label: String(n), ok: n === correct }));
}

export function makePuzzle(spec: Spec, kind: Kind): Puzzle {
  const { max, gates, nmax, ops } = spec;
  const room = nmax * gates;
  const start = ops === "plus" ? rand(1, Math.max(1, max - room)) : ops === "minus" ? rand(Math.min(room, max), max) : rand(2, max - 2);

  const steps: Gate[][] = [];
  let v = start;
  for (let i = 0; i < gates; i++) {
    const g = makeGate(v, max, ops, nmax);
    steps.push([g]);
    v += delta(g);
  }
  const end = v;
  const pickList = steps.map(() => 0);
  let hide = -1;
  let options: Option[] = [];

  if (kind === "hasil") options = numberOptions(end, max);
  else if (kind === "awal") options = numberOptions(start, max);
  else if (kind === "proses") {
    hide = rand(0, gates - 1);
    const g = steps[hide][0];
    const others = [{ op: g.op === "+" ? "-" : "+", n: g.n } as Gate, { op: g.op, n: g.n + (g.n > 2 ? -1 : 2) } as Gate, { op: g.op, n: g.n + 2 } as Gate];
    const seen = new Set([gateText(g)]);
    const wrong: Gate[] = [];
    for (const o of others) if (!seen.has(gateText(o)) && wrong.length < 2) { seen.add(gateText(o)); wrong.push(o); }
    options = shuffle([{ label: gateText(g), ok: true }, ...wrong.map((o) => ({ label: gateText(o), ok: false }))]);
  } else {
    // jalur: satu percabangan, hanya satu jalur yang sampai di tujuan.
    const f = rand(0, gates - 1);
    const before = steps.slice(0, f).reduce((a, s) => a + delta(s[0]), start);
    const right = steps[f][0];
    let wrong: Gate | null = null;
    if (spec.traps && before <= 6 && Math.random() < 0.6) wrong = { op: "-", n: before + rand(1, 3) };
    for (let t = 0; !wrong && t < 30; t++) {
      const c = makeGate(before, max, "mix", nmax);
      if (delta(c) !== delta(right)) wrong = c;
    }
    wrong = wrong ?? { op: right.op === "+" ? "-" : "+", n: right.n };
    const rightFirst = Math.random() < 0.5;
    steps[f] = rightFirst ? [right, wrong] : [wrong, right];
    pickList[f] = rightFirst ? 0 : 1;
    options = steps[f].map((g, route) => ({ label: gateText(g), ok: route === pickList[f], route }));
  }
  return { kind, start, steps, pick: pickList, end, hide, options };
}

export function walkValues(p: Puzzle, picks: number[]) {
  const values = [p.start];
  for (let i = 0; i < p.steps.length; i++) values.push(values[i] + delta(p.steps[i][picks[i] ?? 0]));
  return values;
}
