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
const KEY_DIR: Record<string, Dir> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
const opText = (op: number) => `${op > 0 ? "+" : "−"}${Math.abs(op)}`;
const starsFor = (mistakes: number) => (mistakes <= 2 ? 3 : mistakes <= 5 ? 2 : 1);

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
  const [pending, setPending] = useState<Move | null>(null);
  const [disabled, setDisabled] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(resume ? "Selamat datang kembali! Lanjutkan petualanganmu." : "Pilih pintu untuk mulai berjalan!");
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

  const moves: Move[] = useMemo(() => {
    const list: Move[] = open[pos].map((to) => ({
      to,
      dir: to === pos - w ? "up" : to === pos + w ? "down" : to === pos - 1 ? "left" : "right",
      op: p[to] - p[pos],
      via: "pintu" as const,
    }));
    for (const s of maze.special) if (s.from === pos) list.push({ to: s.to, dir: "special", op: p[s.to] - p[pos], via: s.kind });
    return list;
  }, [maze, open, p, pos, w]);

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
      setPending(null);
      setDisabled([]);
      setTries(0);
      if (coin) play("langka");
      else play(move.op > 0 ? "tambah" : "kurang");
      if (move.to === maze.finish) {
        const s = starsFor(nextMistakes);
        clearMaze(global);
        onFinish(s);
        play("menang");
        setDone(s);
        return;
      }
      setMsg(
        move.via === "tangga" ? "Hore, naik tangga! 🪜" : move.via === "ular" ? "Ssss! Kamu melorot lewat ular 🐍. Hitung lagi dari sini." : coin ? "Dapat koin bintang! ⭐" : "Bagus! Pilih pintu berikutnya.",
      );
      saveMaze(global, { seed, pos: move.to, visited: nextVisited, coins: nextCoins, mistakes: nextMistakes, steps: nextSteps });
    },
    [collected, global, maze, onFinish, seen, seed, steps, visited],
  );

  function choose(move: Move) {
    if (pending || done !== null) return;
    play("pilih");
    setPending(move);
    setDisabled([]);
    setTries(0);
    setMsg(`Dari ${cur} ${opText(move.op)}. Berapa hasilnya?`);
  }

  async function answer(i: number) {
    if (!pending || disabled.includes(i)) return;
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
    setPending(null);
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
    setPending(null);
    setDisabled([]);
    setTries(0);
    setDone(null);
    setMsg("Labirin baru! Pilih pintu untuk mulai berjalan.");
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done !== null) return;
      if (pending) {
        if (e.key === "Escape") setPending(null);
        const n = Number(e.key);
        if (n >= 1 && n <= options.length) answer(n - 1);
        return;
      }
      const dir = KEY_DIR[e.key];
      const move = dir && moves.find((m) => m.dir === dir);
      if (move) {
        e.preventDefault();
        choose(move);
      }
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
            const target = pending?.to === i || (!pending && moves.some((m) => m.to === i && m.dir !== "special"));
            return (
              <g key={i}>
                <rect x={x + 2} y={y + 2} width={CELL - 4} height={CELL - 4} rx={10} fill={isVisited ? theme.tile : isVisible ? theme.tile : theme.fog} opacity={isVisited ? 1 : isVisible ? 0.7 : 1} stroke={target ? "#facc15" : "none"} strokeWidth={4} />
                {isVisited && <text x={x + CELL / 2} y={y + CELL - 12} textAnchor="middle" fontSize={20} fontWeight={900} fill={theme.dark ? "#fff" : "#27304a"}>{p[i]}</text>}
                {!isVisited && isVisible && <text x={x + CELL / 2} y={y + CELL - 12} textAnchor="middle" fontSize={20} fontWeight={900} fill={theme.dark ? "#c7cbff" : "#7b8499"}>?</text>}
                {i === maze.start && <text x={x + 12} y={y + 20} fontSize={11} fontWeight={800} fill={ink}>START</text>}
                {i === maze.finish && <text x={x + CELL / 2} y={y + 42} textAnchor="middle" fontSize={34}>🏁</text>}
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
          {!pending &&
            moves.map((m) => {
              const bx = m.dir === "special" ? cx(pos) + 24 : (cx(pos) + cx(m.to)) / 2;
              const by = m.dir === "special" ? cy(pos) - 22 : (cy(pos) + cy(m.to)) / 2;
              return (
                <g key={`${m.to}-${m.dir}`} className="door" transform={`translate(${bx} ${by})`} onClick={() => choose(m)} role="button" aria-label={`${m.via} ${opText(m.op)}`} data-move={m.to} data-op={m.op}>
                  <rect x={-22} y={-12} width={44} height={24} rx={12} fill="#fff" stroke="#27304a" strokeWidth={2.5} />
                  <text y={6} textAnchor="middle" fontSize={14} fontWeight={900} fill={m.op > 0 ? "#15803d" : "#b91c1c"}>{m.via === "tangga" ? "🪜" : m.via === "ular" ? "🐍" : ""}{opText(m.op)}</text>
                </g>
              );
            })}
          <g style={{ transform: `translate(${cx(pos)}px, ${cy(pos) - 6}px)`, transition: "transform .5s ease-in-out" }}>
            <text textAnchor="middle" y={10} fontSize={34} className="bob">{theme.hero}</text>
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

          {pending ? (
            <>
              <p className="question">{cur} {pending.op > 0 ? "+" : "−"} {Math.abs(pending.op)} = ?</p>
              <div className="opts">
                {options.map((o, i) => (
                  <button key={o.label} className="btn opt" disabled={disabled.includes(i)} onClick={() => answer(i)}>{o.label}</button>
                ))}
              </div>
              <button className="btn" onClick={() => setPending(null)}>← Pilih pintu lain</button>
            </>
          ) : (
            <>
              <p className="question">Pilih pintu:</p>
              <div className="moves">
                {moves.map((m) => (
                  <button key={`${m.to}-${m.dir}`} className="btn move" onClick={() => choose(m)}>
                    {m.via === "pintu" ? ARROW[m.dir] : m.via === "tangga" ? "🪜" : "🐍"} {opText(m.op)}
                  </button>
                ))}
              </div>
              <p className="small">Klik pintu di papan atau tekan tombol panah di keyboard.</p>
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
