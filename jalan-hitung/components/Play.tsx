"use client";

import { useEffect, useRef, useState } from "react";
import { delta, gateText, makePuzzle, type Puzzle } from "@/lib/puzzle";
import { play, startMusic, stopMusic } from "@/lib/sound";
import { claimRoyal, loadRewards, loadStars, markReward, offerRoyals } from "@/lib/store";
import { royalDoll, royalOf } from "@/lib/royal";
import { ROUNDS, starsFor, WORLDS, type Level } from "@/lib/worlds";
import { DollSvg } from "./DollArt";
import SoundButton from "./SoundButton";

interface Props {
  world: number;
  level: Level;
  number: number;
  hasNext: boolean;
  onFinish: (stars: number) => void;
  onNext: () => void;
  onBack: () => void;
}

type Phase = "ask" | "walk" | "after" | "end";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const CONFETTI = ["#ef4444", "#facc15", "#22c55e", "#3b82f6", "#ec4899", "#fb923c"];
const W = 400;
const H = 270;
const BASE_Y = 160;

export default function Play({ world, level, number, hasNext, onFinish, onNext, onBack }: Props) {
  const theme = WORLDS[world];
  const kindAt = (r: number) => level.spec.kinds[r];
  const alive = useRef(true);
  const mistakes = useRef(0);

  const [round, setRound] = useState(0);
  const [puz, setPuz] = useState<Puzzle>(() => makePuzzle(level.spec, kindAt(0)));
  const [phase, setPhase] = useState<Phase>("ask");
  const [tries, setTries] = useState(0);
  const [disabled, setDisabled] = useState<number[]>([]);
  const [reveal, setReveal] = useState(false);
  const [col, setCol] = useState(0);
  const [row, setRow] = useState(0);
  const [val, setVal] = useState<number | string>(puz.kind === "awal" ? "?" : puz.start);
  const [bag, setBag] = useState<number | null>(puz.kind === "awal" ? null : puz.start);
  const [walked, setWalked] = useState<number[]>([]);
  const [buntu, setBuntu] = useState(false);
  const [msg, setMsg] = useState("");
  const [stars, setStars] = useState(0);
  const [queue, setQueue] = useState<number[]>([]);
  const [choices, setChoices] = useState<string[]>([]);
  const [got, setGot] = useState<{ id: string; fits: boolean } | null>(null);

  useEffect(() => {
    alive.current = true;
    startMusic();
    return () => {
      alive.current = false;
      stopMusic();
    };
  }, []);

  const C = puz.steps.length + 2;
  const X = (i: number) => 48 + (i * 304) / (C - 1);
  const Y = (r: number) => BASE_Y + r * 54;
  const rowOf = (step: number, route: number) => (puz.steps[step].length === 1 ? 0 : route === 0 ? -1 : 1);

  const question = {
    hasil: `Mulai dari ${puz.start}. Berapa angka di FINISH?`,
    proses: `Mulai dari ${puz.start}, sampai di ${puz.end}. Gerbang apa yang hilang?`,
    awal: `Sampai di FINISH dengan angka ${puz.end}. Angka awalnya berapa?`,
    jalur: `Mulai dari ${puz.start}. Pilih jalur supaya sampai di ${puz.end}!`,
  }[puz.kind];

  const hint = {
    hasil: `Hitung benda di tas satu-satu, ya! Kita mulai dari ${puz.start}.`,
    proses: `Dari ${puz.start} jadi ${puz.end}. Naik atau turun? Berapa banyak?`,
    awal: "Jalan mundur dari FINISH! Kalau gerbangnya +3, berarti sebelumnya dikurangi 3.",
    jalur: "Coba hitung dulu tiap jalur.",
  }[puz.kind];

  function resetScene(p: Puzzle) {
    setCol(0);
    setRow(0);
    setBuntu(false);
    setWalked([]);
    setVal(p.kind === "awal" ? "?" : p.start);
    setBag(p.kind === "awal" ? null : p.start);
  }

  async function run(p: Puzzle, picks: number[]) {
    setReveal(true);
    setWalked(picks);
    setCol(0);
    setRow(0);
    setBuntu(false);
    setVal(p.start);
    setBag(p.start);
    await sleep(550);
    let v = p.start;
    for (let i = 0; i < p.steps.length; i++) {
      if (!alive.current) return { end: v, trap: false };
      const route = picks[i] ?? 0;
      const g = p.steps[i][route];
      setCol(i + 1);
      setRow(p.steps[i].length === 1 ? 0 : route === 0 ? -1 : 1);
      await sleep(850);
      v += delta(g);
      if (v < 0) {
        setVal("😵");
        setBag(0);
        setBuntu(true);
        play("salah");
        await sleep(1000);
        return { end: v, trap: true };
      }
      setVal(v);
      setBag(v);
      play(g.op === "+" ? "tambah" : "kurang");
      await sleep(800);
    }
    setCol(p.steps.length + 1);
    setRow(0);
    await sleep(850);
    return { end: v, trap: false };
  }

  async function answer(i: number) {
    if (phase !== "ask" || disabled.includes(i)) return;
    play("pilih");
    const option = puz.options[i];
    if (option.ok) {
      setPhase("walk");
      setMsg("Ayo kita buktikan!");
      await run(puz, puz.pick);
      if (!alive.current) return;
      play("benar");
      setMsg("Hore, benar! 🎉");
      setPhase("after");
      return;
    }
    mistakes.current += 1;
    if (puz.kind === "jalur") {
      const picks = puz.steps.map((s, k) => (s.length > 1 ? option.route ?? 0 : 0));
      setPhase("walk");
      setMsg("Kita coba jalur itu dulu…");
      const r = await run(puz, picks);
      if (!alive.current) return;
      setMsg(r.trap ? "Jalan buntu! Tasnya jadi kosong. Coba jalur yang lain." : `Jalur itu sampai di ${r.end}, bukan ${puz.end}. Coba jalur yang lain!`);
      await sleep(2200);
      if (!alive.current) return;
      resetScene(puz);
      setDisabled((d) => [...d, i]);
      setPhase("ask");
      return;
    }
    if (tries === 0) {
      play("salah");
      setTries(1);
      setDisabled((d) => [...d, i]);
      setMsg(hint);
      return;
    }
    setPhase("walk");
    setMsg("Ayo kita lihat sama-sama…");
    await run(puz, puz.pick);
    if (!alive.current) return;
    setMsg("Begitu jawabannya. Kita coba soal berikutnya!");
    setPhase("after");
  }

  function next() {
    if (round + 1 < ROUNDS) {
      const p = makePuzzle(level.spec, kindAt(round + 1));
      setRound(round + 1);
      setPuz(p);
      setPhase("ask");
      setTries(0);
      setDisabled([]);
      setReveal(false);
      setMsg("");
      resetScene(p);
      return;
    }
    const s = starsFor(mistakes.current);
    setStars(s);
    onFinish(s);
    const index = number - 1;
    const all = loadStars();
    const done = [0, 1, 2].every((k) => k === index || (all[world * 3 + k] ?? 0) > 0);
    const full = [0, 1, 2].every((k) => (loadStars()[world * 3 + k] ?? 0) === 3);
    const owned = loadRewards();
    const keys: number[] = [];
    if (done && !owned.includes(world)) keys.push(world);
    if (full && !owned.includes(world + 10)) keys.push(world + 10);
    openQueue(keys);
    play("menang");
    setPhase("end");
  }

  /** Siapkan pilihan hadiah berikutnya; lewati bila koleksi sudah lengkap. */
  function openQueue(keys: number[]) {
    let rest = keys;
    while (rest.length) {
      const offer = offerRoyals();
      if (offer.length) {
        setQueue(rest);
        setChoices(offer);
        return;
      }
      markReward(rest[0]);
      rest = rest.slice(1);
    }
    setQueue([]);
    setChoices([]);
  }

  function choose(id: string) {
    const fits = claimRoyal(queue[0], id);
    play("langka");
    setGot({ id, fits });
  }

  function afterGot() {
    setGot(null);
    openQueue(queue.slice(1));
  }

  const gateEmoji = (g: { op: "+" | "-" }) => (g.op === "+" ? theme.plus : theme.minus);
  const ink = theme.dark ? "#fff" : "#27304a";
  const charY = Y(row) - 40;

  return (
    <main className="screen play-screen">
      <header className="bar">
        <button className="btn" onClick={onBack}>← Peta</button>
        <strong>{theme.emoji} {theme.name} · {level.name}</strong>
        <SoundButton />
      </header>

      <div className="dots" aria-label={`Soal ${round + 1} dari ${ROUNDS}`}>
        {Array.from({ length: ROUNDS }, (_, i) => (
          <span key={i} className={i < round || (i === round && phase === "after") ? "on" : i === round ? "now" : undefined} />
        ))}
      </div>
      <p className="question">{question}</p>

      <svg viewBox={`0 0 ${W} ${H}`} className="stage" style={{ background: theme.bg }} role="img" aria-label="Jalur hitung">
        {Array.from({ length: C - 1 }, (_, c) => {
          const from = c === 0 || c === C - 1 ? [0] : puz.steps[c - 1].map((_, j) => rowOf(c - 1, j));
          const to = c + 1 === C - 1 ? [0] : puz.steps[c].map((_, j) => rowOf(c, j));
          return from.flatMap((a) =>
            to.map((b) => <line key={`${c}-${a}-${b}`} x1={X(c)} y1={Y(a)} x2={X(c + 1)} y2={Y(b)} stroke={theme.path} strokeWidth={16} strokeLinecap="round" />),
          );
        })}
        <ellipse cx={X(0)} cy={Y(0) + 4} rx={26} ry={12} fill={theme.path} stroke={ink} strokeWidth={2} />
        <text x={X(0)} y={Y(0) + 8} textAnchor="middle" fontSize={10} fontWeight={800} fill="#27304a">START</text>
        <text x={X(C - 1)} y={Y(0) + 8} textAnchor="middle" fontSize={32}>🏁</text>
        <text x={X(C - 1)} y={Y(0) + 28} textAnchor="middle" fontSize={10} fontWeight={800} fill={ink}>FINISH</text>

        {puz.steps.map((options, i) =>
          options.map((g, j) => {
            const hidden = puz.kind === "proses" && puz.hide === i && !reveal;
            const passed = col > i;
            const dim = passed && walked[i] !== undefined && walked[i] !== j && options.length > 1;
            return (
              <g key={`${i}-${j}`} transform={`translate(${X(i + 1)} ${Y(rowOf(i, j))})`} opacity={dim ? 0.35 : 1} data-gate={gateText(g)}>
                <circle r={27} fill="#fff" stroke="#27304a" strokeWidth={3} strokeDasharray={hidden ? "5 4" : undefined} />
                {hidden ? (
                  <text y={9} textAnchor="middle" fontSize={26} fontWeight={900} fill="#27304a">?</text>
                ) : (
                  <>
                    <text y={-3} textAnchor="middle" fontSize={20}>{gateEmoji(g)}</text>
                    <text y={17} textAnchor="middle" fontSize={14} fontWeight={900} fill={g.op === "+" ? "#15803d" : "#b91c1c"}>{gateText(g)}</text>
                  </>
                )}
              </g>
            );
          }),
        )}

        <g style={{ transform: `translate(${X(col)}px, ${charY}px)`, transition: "transform .8s ease-in-out" }} data-col={col}>
          <rect x={-24} y={-62} width={48} height={26} rx={13} fill="#fff" stroke="#27304a" strokeWidth={2.5} />
          <text x={0} y={-43} textAnchor="middle" fontSize={16} fontWeight={900} fill={buntu ? "#b91c1c" : "#27304a"} data-value>{val}</text>
          <text x={0} y={0} textAnchor="middle" fontSize={32} className={phase === "walk" ? "hop" : "bob"}>{theme.hero}</text>
        </g>
      </svg>

      <div className="bag" aria-label="Tas">
        <span className="bag-icon">🎒</span>
        <div className="items">
          {bag === null ? (
            <span className="unknown">?</span>
          ) : bag === 0 ? (
            <span className="unknown">kosong</span>
          ) : (
            Array.from({ length: bag }, (_, i) => (
              <span key={i} className={`item${i % 5 === 4 ? " g5" : ""}`}>{theme.item}</span>
            ))
          )}
        </div>
      </div>

      <div className="friend">
        <span className="friend-icon">{theme.friend}</span>
        <p aria-live="polite">{msg || "Pilih jawabanmu!"}</p>
      </div>

      {phase === "after" ? (
        <button className="btn primary next" onClick={next}>{round + 1 < ROUNDS ? "Lanjut ➜" : "Selesai ➜"}</button>
      ) : (
        <div className="opts">
          {puz.options.map((o, i) => (
            <button key={i} className="btn opt" disabled={phase !== "ask" || disabled.includes(i)} onClick={() => answer(i)}>
              {puz.kind === "proses" || puz.kind === "jalur" ? (
                <>
                  <span>{gateEmoji({ op: o.label.startsWith("+") ? "+" : "-" })}</span> {o.label}
                </>
              ) : (
                o.label
              )}
            </button>
          ))}
        </div>
      )}

      {phase === "end" && (
        <div className="overlay" role="dialog">
          {CONFETTI.concat(CONFETTI).map((color, i) => (
            <span key={i} className="confetti" style={{ background: color, left: `${(i * 41) % 100}%`, animationDelay: `${(i % 6) * 0.12}s` }} />
          ))}
          <div className="card">
            {!(queue.length > 0 && choices.length > 0) && !got && (
              <>
                <p className="big">{"⭐".repeat(stars)}</p>
                <p className="big">Level selesai!</p>
              </>
            )}
            {queue.length > 0 && choices.length > 0 && !got && (
              <>
                <p className="big">🎁 Hadiah {queue[0] >= 10 ? "tambahan" : theme.name}!</p>
                <p className="small">{queue[0] >= 10 ? "3 bintang di semua level!" : "Tiga level selesai!"} Pilih satu boneka kerajaan:</p>
                <div className="choices">
                  {choices.map((id) => (
                    <button key={id} className="choice" onClick={() => choose(id)} aria-label={royalOf(id)?.title}>
                      <div className="doll-mid"><DollSvg doll={royalDoll(id)} /></div>
                      <span>{royalOf(id)?.title}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {got && (
              <>
                <p className="big">✨ {royalOf(got.id)?.title} ✨</p>
                <div className="doll-big"><DollSvg doll={royalDoll(got.id)} /></div>
                <p className="small">{got.fits ? "Masuk ke Kotak Boneka 🧸 dan Koleksi Kerajaan 👑" : "Masuk ke Koleksi Kerajaan 👑. Kotak Boneka sudah penuh."}</p>
                <button className="btn primary" onClick={afterGot}>Lanjut ➜</button>
              </>
            )}
            {!(queue.length > 0 && choices.length > 0) && !got && (
            <div className="actions">
              <button className="btn" onClick={onBack}>Peta</button>
              <button className="btn primary" onClick={hasNext ? onNext : onBack}>{hasNext ? "Lanjut ➜" : "Selesai 🎉"}</button>
            </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
