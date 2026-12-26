// Pembuat teka-teki. Semua fungsi murni supaya bisa diuji tanpa browser (lihat puzzle.test.ts).
export interface Op {
  k: "+" | "-" | "x" | "/";
  n: number;
}

export interface Chain {
  kind: "chain";
  /** Angka masuk dan angka yang diinginkan; semuanya melewati mesin yang sama. */
  pairs: { a: number; b: number }[];
  slots: number;
  tray: Op[];
  /** Indeks mesin di `tray` yang menyelesaikan teka-teki. */
  solution: number[];
}
export interface Mystery {
  kind: "mystery";
  rule: Rule;
  feeds: number[];
  tries: number;
  ask: number;
  options: number[];
}
export interface Gate {
  kind: "gate";
  balls: { v: number; gold: boolean }[];
  options: Test[];
  answer: number;
}
export interface Loop {
  kind: "loop";
  start: number;
  target: number;
  machines: Op[][];
  maxLaps: number;
  solution: { machine: number; laps: number };
}
export type Puzzle = Chain | Mystery | Gate | Loop;

export interface Rule {
  text: string;
  f: (x: number) => number;
}
export interface Test {
  text: string;
  f: (x: number) => boolean;
}

const int = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const pick = <T,>(list: T[]) => list[int(0, list.length - 1)];
export const shuffle = <T,>(list: T[]) =>
  list.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

const SIGN = { "+": "+", "-": "−", x: "×", "/": "÷" };
export const label = (op: Op) => `${SIGN[op.k]}${op.n}`;

/** Hasil mesin, atau null bila macet (di bawah nol atau tidak bisa dibagi rata). */
export function apply(op: Op, v: number): number | null {
  if (op.k === "+") return v + op.n;
  if (op.k === "-") return v >= op.n ? v - op.n : null;
  if (op.k === "x") return v * op.n;
  return v % op.n === 0 ? v / op.n : null;
}

export function run(ops: Op[], v: number): number | null {
  let now: number | null = v;
  for (const op of ops) {
    if (now === null) return null;
    now = apply(op, now);
  }
  return now;
}

/** Semua susunan `size` indeks dari `count` mesin. */
export function arrangements(count: number, size: number): number[][] {
  if (size === 0) return [[]];
  return arrangements(count, size - 1).flatMap((head) =>
    Array.from({ length: count }, (_, i) => i).filter((i) => !head.includes(i)).map((i) => [...head, i]));
}

export const solves = (p: Chain, order: number[]) =>
  p.pairs.every(({ a, b }) => run(order.map((i) => p.tray[i]), a) === b);

interface ChainSpec {
  slots: number;
  extra: number;
  add: number;
  max: number;
  start: number;
  times: number[];
  halve?: boolean;
  pairs?: number;
}

function randomOp(s: ChainSpec): Op {
  const kinds: Op["k"][] = ["+", "+", "-", "-"];
  if (s.times.length) kinds.push("x", "x");
  if (s.halve) kinds.push("/");
  const k = pick(kinds);
  return { k, n: k === "x" ? pick(s.times) : k === "/" ? 2 : int(1, s.add) };
}

function makeChain(s: ChainSpec): Chain {
  for (;;) {
    const ops: Op[] = [];
    while (ops.length < s.slots + s.extra) {
      const op = randomOp(s);
      if (!ops.some((o) => label(o) === label(op))) ops.push(op);
    }
    const core = ops.slice(0, s.slots);
    if (s.times.length && !core.some((o) => o.k === "x" || o.k === "/")) continue;
    const starts = shuffle(Array.from({ length: s.start }, (_, i) => i + 1)).slice(0, s.pairs ?? 1);
    const pairs = starts.map((a) => ({ a, b: run(core, a) }));
    if (pairs.some(({ a, b }) => b === null || b === a || b === 0)) continue;
    // Angka di tengah jalan juga tidak boleh terlalu besar.
    if (starts.some((a) => core.some((_, i) => (run(core.slice(0, i + 1), a) ?? Infinity) > s.max))) continue;

    const tray = shuffle(ops);
    const puzzle: Chain = { kind: "chain", pairs: pairs as Chain["pairs"], slots: s.slots, tray, solution: core.map((o) => tray.indexOf(o)) };
    const all = arrangements(tray.length, s.slots);
    const right = all.filter((o) => solves(puzzle, o));
    const sets = new Set(right.map((o) => [...o].sort().join()));
    if (sets.size > 1) continue;
    // Dengan kali atau bagi, urutan mesin harus berpengaruh.
    if (s.slots > 1 && s.times.length && right.length === arrangements(s.slots, s.slots).length) continue;
    // Kembar: harus ada jebakan yang hanya cocok untuk angka pertama.
    if (pairs.length > 1 && !all.some((o) => run(o.map((i) => tray[i]), pairs[0].a) === pairs[0].b && !solves(puzzle, o))) continue;
    return puzzle;
  }
}

const PLUS: ChainSpec[] = [
  { slots: 2, extra: 1, add: 5, max: 20, start: 6, times: [] },
  { slots: 2, extra: 2, add: 9, max: 25, start: 9, times: [] },
  { slots: 3, extra: 1, add: 9, max: 30, start: 10, times: [] },
  { slots: 3, extra: 2, add: 12, max: 50, start: 15, times: [] },
  { slots: 4, extra: 2, add: 15, max: 70, start: 20, times: [] },
];
const TIMES: ChainSpec[] = [
  { slots: 2, extra: 1, add: 4, max: 20, start: 5, times: [2] },
  { slots: 2, extra: 2, add: 6, max: 30, start: 8, times: [2], halve: true },
  { slots: 3, extra: 1, add: 6, max: 40, start: 8, times: [2, 3], halve: true },
  { slots: 3, extra: 2, add: 9, max: 60, start: 10, times: [2, 3], halve: true },
  { slots: 3, extra: 3, add: 10, max: 100, start: 12, times: [2, 3, 5], halve: true },
];
const TWINS: ChainSpec[] = [
  { slots: 1, extra: 3, add: 8, max: 20, start: 6, times: [2, 3], pairs: 2 },
  { slots: 2, extra: 1, add: 5, max: 30, start: 6, times: [2, 3], pairs: 2 },
  { slots: 2, extra: 2, add: 7, max: 40, start: 9, times: [2, 3], pairs: 2 },
  { slots: 2, extra: 3, add: 9, max: 60, start: 10, times: [2, 3, 4], pairs: 3 },
  { slots: 3, extra: 2, add: 9, max: 90, start: 10, times: [2, 3], pairs: 3 },
];

const plus = (n: number): Rule => ({ text: `ditambah ${n}`, f: (x) => x + n });
const times = (n: number): Rule => ({ text: `dikali ${n}`, f: (x) => x * n });
const both = (m: number, n: number): Rule =>
  ({ text: `dikali ${m}, lalu ${n > 0 ? "ditambah" : "dikurangi"} ${Math.abs(n)}`, f: (x) => x * m + n });
const from = (n: number): Rule => ({ text: `${n} dikurangi angkanya`, f: (x) => n - x });

function makeRule(level: number): Rule {
  if (level === 0) return pick([plus(int(2, 6)), times(2)]);
  if (level === 1) return pick([plus(int(5, 9)), times(3), from(10)]);
  if (level === 2) return pick([both(2, 1), both(2, -1), from(int(11, 15))]);
  if (level === 3) return pick([both(2, int(2, 5)), both(3, 1), both(3, -1), from(20)]);
  return pick([both(3, int(2, 5)), both(4, 1), both(5, -int(1, 3)), { text: "dikali dirinya sendiri", f: (x) => x * x }]);
}

function makeMystery(level: number): Mystery {
  const rule = makeRule(level);
  const [ask, ...feeds] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const right = rule.f(ask);
  // Jawaban jebakan: dugaan "selalu ditambah sekian" dari angka lain, dan angka tetangga.
  const traps = [...feeds.map((x) => ask + rule.f(x) - x), right + 1, right - 1, right + 2, right + 10];
  const options = shuffle([right, ...shuffle([...new Set(traps)].filter((t) => t !== right && t >= 0)).slice(0, 3)]);
  return { kind: "mystery", rule, feeds: feeds.slice(0, 6).sort((a, b) => a - b), tries: level < 2 ? 4 : 3, ask, options };
}

const TESTS = {
  even: { text: "Angka genap", f: (x: number) => x % 2 === 0 },
  odd: { text: "Angka ganjil", f: (x: number) => x % 2 === 1 },
  more: (n: number): Test => ({ text: `Lebih dari ${n}`, f: (x) => x > n }),
  less: (n: number): Test => ({ text: `Kurang dari ${n}`, f: (x) => x < n }),
  multiple: (n: number): Test => ({ text: `Kelipatan ${n}`, f: (x) => x % n === 0 }),
  ends: (n: number): Test => ({ text: `Satuannya ${n}`, f: (x) => x % 10 === n }),
  between: (a: number, b: number): Test => ({ text: `Antara ${a} dan ${b}`, f: (x) => x > a && x < b }),
  same: { text: "Angka kembar (11, 22, …)", f: (x: number) => x > 10 && x % 11 === 0 },
};

function makeGate(level: number): Gate {
  const max = [10, 20, 30, 50, 99][level];
  const count = [5, 6, 6, 7, 8][level];
  for (;;) {
    const mid = int(Math.ceil(max * 0.3), Math.floor(max * 0.7));
    const pool: Test[] = [TESTS.even, TESTS.odd, TESTS.more(mid), TESTS.less(mid)];
    if (level >= 1) pool.push(TESTS.multiple(5), TESTS.multiple(3));
    if (level >= 2) pool.push(TESTS.multiple(4), TESTS.between(mid - 5, mid + 6), TESTS.ends(int(1, 9)));
    if (level >= 3) pool.push(TESTS.same, TESTS.multiple(10), TESTS.multiple(6));
    const options = shuffle(pool).slice(0, level === 0 ? 3 : 4);
    const answer = int(0, options.length - 1);
    const numbers = shuffle(Array.from({ length: max }, (_, i) => i + 1));
    const yes = numbers.filter(options[answer].f).slice(0, Math.ceil(count / 2));
    const no = numbers.filter((x) => !options[answer].f(x)).slice(0, count - yes.length);
    if (yes.length < 2 || no.length < 2) continue;
    const balls = shuffle([...yes, ...no]).map((v) => ({ v, gold: options[answer].f(v) }));
    if (options.some((t, i) => i !== answer && balls.every((b) => t.f(b.v) === b.gold))) continue;
    return { kind: "gate", balls, options, answer };
  }
}

export const lap = (machine: Op[], start: number, laps: number) => {
  let v: number | null = start;
  for (let i = 0; i < laps && v !== null; i++) v = run(machine, v);
  return v;
};

function makeLoop(level: number): Loop {
  const maxLaps = [5, 6, 7, 8, 9][level];
  const add = [5, 6, 7, 9, 12][level];
  const max = [20, 35, 60, 80, 130][level];
  const machine = (): Op[] => {
    if (level >= 3 && Math.random() < 0.5) return [{ k: "+", n: int(4, add) }, { k: "-", n: int(1, 3) }];
    if (level >= 2 && Math.random() < 0.3) return [{ k: "x", n: 2 }];
    if (level >= 1 && Math.random() < 0.3) return [{ k: "-", n: int(2, add) }];
    return [{ k: "+", n: int(2, add) }];
  };
  for (;;) {
    const machines: Op[][] = [];
    while (machines.length < 3) {
      const m = machine();
      if (!machines.some((o) => o.map(label).join() === m.map(label).join())) machines.push(m);
    }
    const down = machines[0][0].k === "-";
    const start = down ? int(Math.floor(max / 2), max) : int(1, 5 + level * 2);
    const solution = { machine: 0, laps: int(2, maxLaps) };
    const target = lap(machines[0], start, solution.laps);
    if (target === null || target > max || target === start) continue;
    const order = shuffle([0, 1, 2]);
    const mixed = order.map((i) => machines[i]);
    const ways = mixed.flatMap((m, i) => Array.from({ length: maxLaps }, (_, l) => [i, l + 1])).filter(([i, l]) => lap(mixed[i], start, l) === target);
    if (ways.length !== 1) continue;
    return { kind: "loop", start, target, machines: mixed, maxLaps, solution: { machine: order.indexOf(0), laps: solution.laps } };
  }
}

/** Teka-teki acak untuk satu bagian pabrik (0–5) dan tingkat (0–4). */
export function makePuzzle(zone: number, level: number): Puzzle {
  if (zone === 0) return makeChain(PLUS[level]);
  if (zone === 1) return makeChain(TIMES[level]);
  if (zone === 2) return makeMystery(level);
  if (zone === 3) return makeLoop(level);
  if (zone === 4) return makeGate(level);
  return makeChain(TWINS[level]);
}
