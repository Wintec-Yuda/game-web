"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { makeMaze, type Maze as MazeData } from "@/lib/maze";
import { numberOptions } from "@/lib/puzzle";
import { play, startMusic, stopMusic } from "@/lib/sound";
import { clearMaze, loadMazeSave, saveMaze } from "@/lib/store";
import { MAZES, WORLDS } from "@/lib/worlds";
import Finish from "./Finish";
import SoundButton from "./SoundButton";

interface Props {
  world: number;
  /** Nomor level di dunia ini: 0, 1, atau 2. */
  index: number;
  /** Nomor level secara keseluruhan (untuk menyimpan kemajuan). */
  global: number;
  hasNext: boolean;
  onFinish: (stars: number) => void;
  onNext: () => void;
  onBack: () => void;
}

type Dir = "up" | "down" | "left" | "right" | "special";
interface Move {
  to: number;
  dir: Dir;
  op: number;
  via: "pintu" | "tangga" | "ular";
}

const CELL = 76;
const PAD = 14;
const ARROW: Record<Dir, string> = { up: "⬆️", down: "⬇️", left: "⬅️", right: "➡️", special: "" };
const VIA_TEXT = { pintu: "Pintu", tangga: "Tangga 🪜", ular: "Ular 🐍" } as const;
const opText = (op: number) => `${op > 0 ? "+" : "−"}${Math.abs(op)}`;
const starsFor = (mistakes: number) => (mistakes <= 2 ? 3 : mistakes <= 5 ? 2 : 1);

/** Semua langkah dari satu ruangan: pintu ke tetangga, ditambah tangga atau ular bila ada. */
function candidates(m: MazeData, at: number): Move[] {
  const list: Move[] = m.open[at].map((to) => ({
    to,
    dir: to === at - m.w ? "up" : to === at + m.w ? "down" : to === at - 1 ? "left" : "right",
    op: m.p[to] - m.p[at],
    via: "pintu" as const,
  }));
  for (const s of m.special) if (s.from === at) list.push({ to: s.to, dir: "special", op: m.p[s.to] - m.p[at], via: s.kind });
  return list;
}

interface Trail {
  /** Berapa kali tiap ruangan sudah dikunjungi. */
  counts: Map<number, number>;
  prev: number;
  /** Berapa langkah berturut-turut hanya ke ruangan lama. */
  stale: number;
}

/** Arah dipilih acak oleh game, tetapi lebih sering ke ruangan baru atau yang mendekati FINISH. */
function pickMove(m: MazeData, at: number, trail: Trail): Move | null {
  const dist = new Array<number>(m.w * m.h).fill(-1);
  dist[m.finish] = 0;
  const queue = [m.finish];
  for (let q = 0; q < queue.length; q++)
    for (const b of m.open[queue[q]]) if (dist[b] < 0) {
      dist[b] = dist[queue[q]] + 1;
      queue.push(b);
    }
  const list = candidates(m, at);
  const closer = (c: Move) => c.via === "pintu" && dist[c.to] >= 0 && dist[c.to] < dist[at];
  // Kalau sudah lama berputar di ruangan lama, langsung arahkan mendekati FINISH.
  if (trail.stale >= 4) {
    const toward = list.filter(closer);
    if (toward.length) return toward[Math.floor(Math.random() * toward.length)];
  }
  const weights = list.map((c) => {
    const seenCount = trail.counts.get(c.to) ?? 0;
    let wgt = seenCount === 0 ? 5 : 1 / (1 + seenCount);
    if (closer(c)) wgt += 2;
    if (c.via === "tangga") wgt += 2;
    if (c.to === trail.prev && list.length > 1) wgt *= 0.15;
    return wgt;
  });
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) {
    r -= weights[i];
    if (r <= 0) return list[i];
  }
  return list[list.length - 1] ?? null;
}

export default function MazeGame({ world, index, global, hasNext, onFinish, onNext, onBack }: Props) {
  const theme = WORLDS[world];
  const level = MAZES[world][index];
  const saved = useMemo(() => loadMazeSave(global), [global]);
  const [seed, setSeed] = useState(() => saved?.seed ?? Math.floor(Math.random() * 1e9));
  const maze: MazeData = useMemo(() => makeMaze(level.spec, seed), [level, seed]);
  const resume = saved && saved.seed === seed ? saved : null;

  const [pos, setPos] = useState(resume?.pos ?? maze.start);
  const [visited, setVisited] = useState<number[]>(resume?.visited ?? [maze.start]);
  const [collected, setCollected] = useState<number[]>(resume?.coins ?? []);
  const [, setMistakes] = useState(resume?.mistakes ?? 0);
  const mistakes = useRef(resume?.mistakes ?? 0);
  const addMistake = () => {
    mistakes.current += 1;
    setMistakes(mistakes.current);
  };
  const [steps, setSteps] = useState(resume?.steps ?? 0);
  const trail = useRef<Trail>({ counts: new Map((resume?.visited ?? [maze.start]).map((v) => [v, 1])), prev: -1, stale: 0 });
  const [pending, setPending] = useState<Move | null>(() => pickMove(maze, resume?.pos ?? maze.start, trail.current));
  const [locked, setLocked] = useState(false);
  const [disabled, setDisabled] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(resume ? "Selamat datang kembali! Jawab soalnya untuk lanjut." : "Jawab soalnya untuk melangkah!");
  const [done, setDone] = useState<number | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    startMusic();
    return () => {
      alive.current = false;
      stopMusic();
    };
  }, []);

  const { w, h, p, open } = maze;
  const cur = p[pos];
  const seen = useMemo(() => new Set(visited), [visited]);
  const visible = (i: number) => seen.has(i) || open[i].some((j) => seen.has(j));

  const options = useMemo(() => (pending ? numberOptions(p[pending.to], level.spec.max) : []), [pending, p, level.spec.max]);

  const go = useCallback(
    (move: Move) => {
      const nextVisited = seen.has(move.to) ? visited : [...visited, move.to];
      const coin = maze.coins.includes(move.to) && !collected.includes(move.to);
      const nextCoins = coin ? [...collected, move.to] : collected;
      const nextSteps = steps + 1;
      const nextMistakes = mistakes.current;
      setPos(move.to);
      setVisited(nextVisited);
      setCollected(nextCoins);
      setSteps(nextSteps);
      setDisabled([]);
      setTries(0);
      setLocked(false);
      if (coin) play("langka");
      else play(move.op > 0 ? "tambah" : "kurang");
      if (move.to === maze.finish) {
        const s = starsFor(nextMistakes);
        clearMaze(global);
        onFinish(s);
        play("menang");
        setPending(null);
        setDone(s);
        return;
      }
      setMsg(
        move.via === "tangga" ? "Hore, naik tangga! 🪜" : move.via === "ular" ? "Ssss! Kamu melorot lewat ular 🐍. Hitung lagi dari sini." : coin ? "Dapat koin bintang! ⭐" : "Bagus! Ayo soal berikutnya.",
      );
      saveMaze(global, { seed, pos: move.to, visited: nextVisited, coins: nextCoins, mistakes: nextMistakes, steps: nextSteps });
      const t = trail.current;
      t.stale = t.counts.has(move.to) ? t.stale + 1 : 0;
      t.counts.set(move.to, (t.counts.get(move.to) ?? 0) + 1);
      t.prev = pos;
      setPending(pickMove(maze, move.to, t));
    },
    [collected, global, maze, onFinish, pos, seen, seed, steps, visited],
  );

  async function answer(i: number) {
    if (!pending || locked || disabled.includes(i)) return;
    play("pilih");
    if (options[i].ok) {
      go(pending);
      return;
    }
    if (tries === 0) {
      play("salah");
      addMistake();
      setTries(1);
      setDisabled((d) => [...d, i]);
      setMsg(`Mulai dari ${cur}, ${pending.op > 0 ? "naik" : "turun"} ${Math.abs(pending.op)}. Hitung benda di tas satu-satu!`);
      return;
    }
    play("salah");
    const move = pending;
    addMistake();
    setMsg(`Jawabannya ${p[move.to]}. Kita jalan terus, ya!`);
    setLocked(true);
    setTimeout(() => alive.current && go(move), 1200);
  }

  function restart() {
    clearMaze(global);
    const next = Math.floor(Math.random() * 1e9);
    const fresh = makeMaze(level.spec, next);
    setSeed(next);
    setPos(fresh.start);
    setVisited([fresh.start]);
    setCollected([]);
    mistakes.current = 0;
    setMistakes(0);
    setSteps(0);
    trail.current = { counts: new Map([[fresh.start, 1]]), prev: -1, stale: 0 };
    setPending(pickMove(fresh, fresh.start, trail.current));
    setLocked(false);
    setDisabled([]);
    setTries(0);
    setDone(null);
    setMsg("Labirin baru! Jawab soalnya untuk melangkah.");
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done !== null || !pending) return;
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) answer(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const cx = (i: number) => PAD + (i % w) * CELL + CELL / 2;
  const cy = (i: number) => PAD + Math.floor(i / w) * CELL + CELL / 2;
  const ink = theme.dark ? "#fff" : "#27304a";
  const W = w * CELL + PAD * 2;
  const H = h * CELL + PAD * 2;
  const wallLines: React.ReactNode[] = [];
  for (let i = 0; i < w * h; i++) {
    const x = i % w;
    const y = Math.floor(i / w);
    const right = x < w - 1 ? i + 1 : -1;
    const down = y < h - 1 ? i + w : -1;
    if (right >= 0 && !open[i].includes(right) && (visible(i) || visible(right)))
      wallLines.push(<line key={`r${i}`} x1={PAD + (x + 1) * CELL} y1={PAD + y * CELL} x2={PAD + (x + 1) * CELL} y2={PAD + (y + 1) * CELL} />);
    if (down >= 0 && !open[i].includes(down) && (visible(i) || visible(down)))
      wallLines.push(<line key={`d${i}`} x1={PAD + x * CELL} y1={PAD + (y + 1) * CELL} x2={PAD + (x + 1) * CELL} y2={PAD + (y + 1) * CELL} />);
  }

  return (
    <main className="screen maze-screen">
      <header className="bar">
        <button className="btn" onClick={onBack}>← Peta</button>
        <strong>{theme.emoji} {theme.name} · {level.name} (Labirin)</strong>
        <SoundButton />
      </header>

      <div className="maze-layout">
        <svg viewBox={`0 0 ${W} ${H}`} className="board" style={{ background: theme.bg }} role="img" aria-label="Papan labirin" data-pos={pos} data-finish={maze.finish}>
          {Array.from({ length: w * h }, (_, i) => {
            const isVisited = seen.has(i);
            const isVisible = visible(i);
            const x = PAD + (i % w) * CELL;
            const y = PAD + Math.floor(i / w) * CELL;
            const target = pending?.to === i;
            return (
              <g key={i}>
                <rect x={x + 2} y={y + 2} width={CELL - 4} height={CELL - 4} rx={10} fill={isVisited ? theme.tile : isVisible ? theme.tile : theme.fog} opacity={isVisited ? 1 : isVisible ? 0.7 : 1} stroke={target ? "#facc15" : "none"} strokeWidth={4} />
                {isVisited && <text x={x + CELL / 2} y={i === maze.finish ? y + CELL - 16 : y + CELL / 2 + 12} textAnchor="middle" fontSize={i === maze.finish ? 22 : 32} fontWeight={900} fill={theme.dark ? "#fff" : "#27304a"}>{p[i]}</text>}
                {!isVisited && isVisible && <text x={x + CELL / 2} y={y + CELL / 2 + 12} textAnchor="middle" fontSize={30} fontWeight={900} fill={theme.dark ? "#c7cbff" : "#7b8499"}>?</text>}
                {i === maze.start && <text x={x + 12} y={y + 20} fontSize={11} fontWeight={800} fill={ink}>START</text>}
                {i === maze.finish && <text x={x + CELL / 2} y={y + 36} textAnchor="middle" fontSize={28}>🏁</text>}
                {maze.coins.includes(i) && !collected.includes(i) && isVisible && <text x={x + CELL - 14} y={y + 22} textAnchor="middle" fontSize={16}>⭐</text>}
                {isVisible && maze.special.filter((s) => s.from === i).map((s) => <text key="s" x={x + 14} y={y + 24} textAnchor="middle" fontSize={18}>{s.kind === "tangga" ? "🪜" : "🐍"}</text>)}
              </g>
            );
          })}
          <g stroke={theme.wall} strokeWidth={6} strokeLinecap="round">
            {wallLines}
            <rect x={PAD} y={PAD} width={w * CELL} height={h * CELL} rx={10} fill="none" />
          </g>
          {maze.special.filter((s) => visible(s.from)).map((s) => (
            <line key={`l${s.from}`} x1={cx(s.from)} y1={cy(s.from)} x2={cx(s.to)} y2={cy(s.to)} stroke={s.kind === "tangga" ? "#16a34a" : "#dc2626"} strokeWidth={4} strokeDasharray="2 8" strokeLinecap="round" opacity={0.7} />
          ))}
          {pending && (() => {
            const m = pending;
            const bx = m.dir === "special" ? cx(pos) + 24 : (cx(pos) + cx(m.to)) / 2;
            const by = m.dir === "special" ? cy(pos) - 22 : (cy(pos) + cy(m.to)) / 2;
            return (
              <g className="door" transform={`translate(${bx} ${by})`} data-move={m.to} data-op={m.op} aria-label={`${m.via} ${opText(m.op)}`}>
                <rect x={-22} y={-12} width={44} height={24} rx={12} fill="#fff" stroke="#27304a" strokeWidth={2.5} />
                <text y={6} textAnchor="middle" fontSize={14} fontWeight={900} fill={m.op > 0 ? "#15803d" : "#b91c1c"}>{m.via === "tangga" ? "🪜" : m.via === "ular" ? "🐍" : ""}{opText(m.op)}</text>
              </g>
            );
          })()}
          <g style={{ transform: `translate(${cx(pos)}px, ${cy(pos) - 22}px)`, transition: "transform .5s ease-in-out" }}>
            <text textAnchor="middle" y={8} fontSize={26} className="bob">{theme.hero}</text>
          </g>
        </svg>

        <aside className="panel">
          <div className="stats">
            <span>👣 {steps}</span>
            <span>⭐ {collected.length}/{maze.coins.length}</span>
            <span title="Jalan terpendek">🧭 {maze.shortest}</span>
          </div>
          <p className="now">Angkamu: <strong>{cur}</strong></p>
          <div className="bag" aria-label="Tas">
            <span className="bag-icon">🎒</span>
            <div className="items">
              {Array.from({ length: cur }, (_, i) => (
                <span key={i} className={`item${i % 5 === 4 ? " g5" : ""}`}>{theme.item}</span>
              ))}
            </div>
          </div>

          {pending && (
            <>
              <p className="gate-info">{pending.dir === "special" ? VIA_TEXT[pending.via] : `${ARROW[pending.dir]} ${VIA_TEXT[pending.via]}`}</p>
              <p className="question">{cur} {pending.op > 0 ? "+" : "−"} {Math.abs(pending.op)} = ?</p>
              <div className="opts">
                {options.map((o, i) => (
                  <button key={o.label} className="btn opt" disabled={locked || disabled.includes(i)} onClick={() => answer(i)}>{o.label}</button>
                ))}
              </div>
              <p className="small">Tekan tombol 1, 2, atau 3 di keyboard untuk menjawab.</p>
            </>
          )}

          <div className="friend">
            <span className="friend-icon">{theme.friend}</span>
            <p aria-live="polite">{msg}</p>
          </div>
          <button className="btn small-btn" onClick={restart}>🔄 Labirin baru</button>
        </aside>
      </div>

      {done !== null && (
        <Finish
          stars={done}
          world={world}
          base={9}
          keyBase={20}
          hasNext={hasNext}
          onBack={onBack}
          onNext={onNext}
          extra={<p className="small">Kamu berjalan {steps} langkah (jalan terpendek {maze.shortest}) dan mengumpulkan {collected.length} dari {maze.coins.length} koin.</p>}
        />
      )}
    </main>
  );
}
