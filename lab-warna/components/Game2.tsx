"use client";

import { useEffect, useRef, useState } from "react";
import { MODES, type Level2 } from "@/lib/levels2";
import { COLORS, TUBES, mix, type Drops, type Tube } from "@/lib/mix";
import { starsFor } from "@/lib/progress";
import { play } from "@/lib/sound";
import Cauldron from "./Cauldron";
import SoundButton from "./SoundButton";

const MAX_DROPS = 4;

interface Props {
  level: Level2;
  number: number;
  hasNext: boolean;
  onDone: (stars: number) => void;
  onNext: () => void;
  onBack: () => void;
}

/** Sebagian tetesan resep yang sudah "dimasukkan naga": campurannya belum jadi. */
function sneak(color: keyof typeof COLORS): Drops {
  const tubes = Object.keys(COLORS[color].drops) as Tube[];
  if (tubes.length < 2) return {};
  const t = tubes[Math.floor(Math.random() * tubes.length)];
  return { [t]: COLORS[color].drops[t] };
}

const INTRO = {
  bunglon: "Ada elang! Warnai bunglon persis seperti tempatnya supaya tidak kelihatan.",
  naga: "Naga jahil sudah memasukkan tetesan. Kuali tidak bisa dibuang, cukup ditambah!",
  kembang: "Ingat urutan warnanya, lalu racik dan tembakkan satu per satu.",
};

export default function Game2({ level, number, hasNext, onDone, onNext, onBack }: Props) {
  const [round, setRound] = useState(0);
  const [step, setStep] = useState(0);
  const [drops, setDrops] = useState<Drops>(() => (level.mode === "naga" ? sneak(level.rounds[0][0]) : {}));
  const start = useRef(drops);
  const [mistakes, setMistakes] = useState(0);
  const [say, setSay] = useState(INTRO[level.mode]);
  const [effect, setEffect] = useState<"sukses" | "gagal" | null>(null);
  const [falling, setFalling] = useState<{ id: number; hex: string } | null>(null);
  const [peek, setPeek] = useState(level.mode === "kembang");
  const [hint, setHint] = useState(false);
  const [bursts, setBursts] = useState<{ id: number; hex: string; x: number; y: number }[]>([]);
  const [done, setDone] = useState(false);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (!peek) return;
    const t = setTimeout(() => setPeek(false), 2000 + level.rounds[round].length * 1200);
    return () => clearTimeout(t);
  }, [peek, round, level]);

  const current = mix(drops);
  const count = Object.values(drops).reduce((a, b) => a + b, 0);
  const sequence = level.rounds[round];
  const target = sequence[step];
  const busy = effect !== null || done || peek;

  function add(tube: Tube) {
    if (count >= MAX_DROPS) {
      setSay("Kualinya penuh!");
      play("salah");
      return;
    }
    const next = { ...drops, [tube]: (drops[tube] ?? 0) + 1 };
    setDrops(next);
    setFalling({ id: (falling?.id ?? 0) + 1, hex: TUBES[tube].hex });
    play("benar");
    setSay(mix(next)!.color ? `Jadi ${mix(next)!.name}.` : "Hmm, warnanya aneh.");
  }

  function empty() {
    setDrops(level.mode === "naga" ? start.current : {});
    setFalling(null);
    play("pilih");
  }

  function nextRound() {
    setEffect(null);
    setBursts([]);
    if (round + 1 >= level.rounds.length) {
      setDone(true);
      setSay("Hebat sekali! Semua babak selesai.");
      play("menang");
      onDone(starsFor(mistakes));
      return;
    }
    const drop = level.mode === "naga" ? sneak(level.rounds[round + 1][0]) : {};
    start.current = drop;
    setDrops(drop);
    setRound(round + 1);
    setStep(0);
    setHint(false);
    setPeek(level.mode === "kembang");
    setSay(level.mode === "kembang" ? "Ingat urutan baru!" : level.mode === "naga" ? "Naga menambah tetesan lagi!" : "Tempat baru, warna baru!");
  }

  function pour() {
    if (current?.color !== target) {
      setMistakes(mistakes + 1);
      play("salah");
      setEffect("gagal");
      setSay(level.mode === "bunglon" ? "Waduh, bunglonnya ketahuan!" : level.mode === "naga" ? "Naga bersin! Itu bukan warnanya." : "Plup... Kembang apinya melempem.");
      later(() => { setEffect(null); setDrops(level.mode === "naga" ? start.current : {}); }, 1300);
      return;
    }
    play("warnaSelesai");
    if (level.mode === "kembang") {
      setBursts((b) => [...b, { id: b.length, hex: COLORS[target].hex, x: 20 + ((b.length * 31) % 65), y: 18 + ((b.length * 23) % 40) }]);
      setDrops({});
      if (step + 1 < sequence.length) {
        setStep(step + 1);
        setSay("Duar! Warna berikutnya?");
        return;
      }
    }
    setEffect("sukses");
    setSay(level.mode === "bunglon" ? "Hore! Elangnya lewat saja." : level.mode === "naga" ? "Naga senang sekali!" : "Indah sekali!");
    later(nextRound, 2400);
  }

  function reset() {
    timers.current.forEach(clearTimeout);
    const drop = level.mode === "naga" ? sneak(level.rounds[0][0]) : {};
    start.current = drop;
    setDrops(drop);
    setRound(0);
    setStep(0);
    setMistakes(0);
    setBursts([]);
    setEffect(null);
    setDone(false);
    setPeek(level.mode === "kembang");
    setSay(INTRO[level.mode]);
  }

  const goal = COLORS[target].hex;

  return (
    <main className="screen">
      <header className="bar">
        <button className="btn" onClick={onBack}>← Level</button>
        <strong>{number}. {level.name}</strong>
        <span><span className="round" data-round={round + 1}>{round + 1}/{level.rounds.length}</span> <SoundButton /></span>
      </header>
      <p className="mode">{MODES[level.mode]}</p>
      <div className="professor">
        <span className="face">🦉</span>
        <p aria-live="polite">{say}</p>
      </div>

      <div className={`scene ${level.mode} ${effect ?? ""}`} data-target={target} style={level.mode === "bunglon" ? { background: goal } : undefined}>
        {level.mode === "bunglon" && (
          <>
            {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="deco" style={{ left: `${6 + i * 17}%`, top: i % 2 ? "66%" : "12%" }}>{level.emoji}</span>)}
            <svg className="chameleon" viewBox="0 0 200 110" aria-label="Bunglon">
              <g fill={effect === "sukses" ? goal : current?.hex ?? "#d1d5db"} stroke="#27304a" strokeWidth={effect === "sukses" ? 0.6 : 3}>
                <path d="M150 62C195 62 196 100 168 98C150 96 156 78 170 84" fill="none" stroke={effect === "sukses" ? goal : current?.hex ?? "#d1d5db"} strokeWidth="11" strokeLinecap="round" />
                <ellipse cx="105" cy="60" rx="55" ry="30" />
                <rect x="72" y="82" width="14" height="20" rx="6" />
                <rect x="122" y="82" width="14" height="20" rx="6" />
                <path d="M62 36C30 20 8 45 14 62C26 76 56 74 66 66Z" />
              </g>
              <circle cx="40" cy="44" r="10" fill="#fff" stroke="#27304a" strokeWidth="2" />
              <circle cx="38" cy="44" r="4" fill="#27304a" />
            </svg>
            <span className="eagle">🦅</span>
          </>
        )}
        {level.mode === "naga" && (
          <>
            <span className="dragon">🐲</span>
            <div className="egg" style={{ background: goal }}>{effect === "sukses" ? "🐣" : "?"}</div>
            <strong className="want">Buatkan {COLORS[target].name}!</strong>
          </>
        )}
        {level.mode === "kembang" && (
          <>
            {bursts.map((b) => (
              <span key={b.id} className="burst" style={{ left: `${b.x}%`, top: `${b.y}%`, color: b.hex }}>
                {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ transform: `rotate(${i * 30}deg)` }} />)}
              </span>
            ))}
            <div className="sequence">
              {sequence.map((c, i) => (
                <span key={i} className={`orb ${i === step && !peek ? "now" : ""}`} data-color={c} style={{ background: peek || i < step ? COLORS[c].hex : "#475569" }}>
                  {peek || i < step ? "" : "?"}
                </span>
              ))}
            </div>
            <strong className="want">{peek ? "Ingat urutannya!" : `Warna ke-${step + 1}`}</strong>
          </>
        )}
      </div>

      {done ? (
        <div className="win">
          <p className="big">{"⭐".repeat(starsFor(mistakes))} Hebat!</p>
          <div className="actions">
            <button className="btn" onClick={reset}>🔁 Ulangi</button>
            <button className="btn primary" onClick={hasNext ? onNext : onBack}>{hasNext ? "Lanjut ➜" : "Selesai 🎉"}</button>
          </div>
        </div>
      ) : (
        <>
          <div className="lab">
            <div className="tubes">
              {level.tubes.map((t) => (
                <button key={t} className="tube" data-tube={t} disabled={busy} onClick={() => add(t)} aria-label={`Tambah ${TUBES[t].name}`}>
                  <span style={{ background: TUBES[t].hex }} />
                  {TUBES[t].name}
                </button>
              ))}
            </div>
            <div className="brew">
              <Cauldron mix={current} drops={count} max={MAX_DROPS} falling={falling} />
              <strong>{current?.name ?? "Kosong"}</strong>
            </div>
          </div>
          <div className="actions">
            <button className="btn primary pour" disabled={busy || !current} onClick={pour}>🪄 Tuang!</button>
            <button className="btn" disabled={busy} onClick={empty}>{level.mode === "naga" ? "↩️ Ulang tetesan" : "🚿 Kosongkan"}</button>
            {level.mode === "kembang" && <button className="btn" disabled={busy} onClick={() => { setMistakes(mistakes + 1); setPeek(true); }}>👀 Lihat lagi</button>}
            <button className="btn" onClick={() => setHint(!hint)} disabled={level.mode === "kembang" && peek}>💡 Resep</button>
          </div>
          {hint && !peek && (
            <div className="book">
              <span className="recipe">
                <i className="dot" style={{ background: goal }} />
                <b>{COLORS[target].name}</b> =
                {(Object.entries(COLORS[target].drops) as [Tube, number][]).flatMap(([t, n]) =>
                  Array.from({ length: n }, (_, i) => <i key={t + i} className="dot small" style={{ background: TUBES[t].hex }} title={TUBES[t].name} />))}
              </span>
            </div>
          )}
        </>
      )}
    </main>
  );
}
