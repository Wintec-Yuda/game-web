export interface MazeSpec {
  w: number;
  h: number;
  max: number;
  nmax: number;
  /** Panjang jalan terpendek minimal (jumlah langkah). */
  minLen: number;
  loops: number;
  ladders: number;
  snakes: number;
  coins: number;
}

export interface Special {
  from: number;
  to: number;
  kind: "tangga" | "ular";
}

export interface Maze {
  w: number;
  h: number;
  /** Angka tiap ruangan. Selisih dua ruangan = bilangan di pintunya. */
  p: number[];
  open: number[][];
  special: Special[];
  start: number;
  finish: number;
  coins: number[];
  shortest: number;
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build(spec: MazeSpec, seed: number): Maze | null {
  const { w, h, max, nmax } = spec;
  const N = w * h;
  const rand = rng(seed);
  const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  const shuffle = <T,>(list: T[]) => list.map((v) => [rand(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
  const near = (i: number) => {
    const x = i % w;
    const out: number[] = [];
    if (i >= w) out.push(i - w);
    if (i < N - w) out.push(i + w);
    if (x > 0) out.push(i - 1);
    if (x < w - 1) out.push(i + 1);
    return out;
  };

  // Labirin: pohon rentang acak (DFS), lalu beberapa dinding dibuka agar ada banyak jalan.
  const open: number[][] = Array.from({ length: N }, () => []);
  const link = (a: number, b: number) => {
    open[a].push(b);
    open[b].push(a);
  };
  const seen = new Set([0]);
  const stack = [0];
  const order: [number, number][] = [];
  while (stack.length) {
    const top = stack[stack.length - 1];
    const next = shuffle(near(top).filter((j) => !seen.has(j)))[0];
    if (next === undefined) {
      stack.pop();
      continue;
    }
    seen.add(next);
    link(top, next);
    order.push([top, next]);
    stack.push(next);
  }

  // Angka ruangan: selisih ruangan bertetangga selalu 1..nmax, jadi setiap jalan menuju angka yang sama.
  const p = new Array<number>(N).fill(-1);
  p[0] = Math.floor(max / 2) + int(-2, 2);
  for (const [a, b] of order) {
    const options: number[] = [];
    for (let d = -nmax; d <= nmax; d++) if (d !== 0 && p[a] + d >= 0 && p[a] + d <= max) options.push(p[a] + d);
    p[b] = options[int(0, options.length - 1)];
  }

  const extra = shuffle(
    Array.from({ length: N }, (_, a) => near(a).filter((b) => b > a && !open[a].includes(b) && Math.abs(p[a] - p[b]) >= 1 && Math.abs(p[a] - p[b]) <= nmax).map((b) => [a, b] as const)).flat(),
  );
  for (const [a, b] of extra.slice(0, spec.loops)) link(a, b);

  const bfs = (specials: Special[] = []) => {
    const dist = new Array<number>(N).fill(-1);
    dist[0] = 0;
    const queue = [0];
    for (let q = 0; q < queue.length; q++) {
      const a = queue[q];
      const next = [...open[a], ...specials.filter((s) => s.from === a).map((s) => s.to)];
      for (const b of next) if (dist[b] < 0) {
        dist[b] = dist[a] + 1;
        queue.push(b);
      }
    }
    return dist;
  };
  const dist = bfs();
  const far = Math.max(...dist);
  if (far < spec.minLen) return null;
  const finish = shuffle(dist.map((d, i) => [d, i]).filter(([d]) => d === far).map(([, i]) => i))[0];

  const special: Special[] = [];
  const used = new Set<number>([0, finish]);
  const wanted = [...Array(spec.ladders).fill("tangga"), ...Array(spec.snakes).fill("ular")] as Special["kind"][];
  for (const kind of wanted) {
    for (let t = 0; t < 80; t++) {
      const from = int(0, N - 1);
      const to = int(0, N - 1);
      if (used.has(from) || to === from || to === finish || open[from].includes(to) || p[from] === p[to]) continue;
      if (kind === "tangga" ? dist[to] < dist[from] + 4 : dist[to] > dist[from] - 4) continue;
      const trial = [...special, { from, to, kind }];
      if (Math.max(...bfs(trial).slice(finish, finish + 1)) < Math.max(5, Math.ceil(spec.minLen * 0.65))) continue;
      special.push({ from, to, kind });
      used.add(from);
      break;
    }
  }

  const coins = shuffle(Array.from({ length: N }, (_, i) => i).filter((i) => i !== 0 && i !== finish)).slice(0, spec.coins);
  return { w, h, p, open, special, start: 0, finish, coins, shortest: bfs(special)[finish] };
}

export function makeMaze(spec: MazeSpec, seed: number): Maze {
  for (let t = 0; t < 300; t++) {
    const maze = build(spec, seed + t * 7919);
    if (maze) return maze;
  }
  // Cadangan: labirin lebih pendek daripada permintaan, tetapi tetap bisa dimainkan.
  return build({ ...spec, minLen: 3 }, seed)!;
}
