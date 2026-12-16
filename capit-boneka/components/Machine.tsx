"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Doll } from "@/lib/doll";
import { GOAL_LABEL, goalsMet, matches, starsFor, type Level } from "@/lib/levels";
import { buildPrizes, CAPSULE_H, FLOOR, prizeHeight, type Prize } from "@/lib/prizes";
import { play, startMusic, stopMusic } from "@/lib/sound";
import { collect } from "@/lib/store";
import { DollArt, DollSvg } from "./DollArt";
import SoundButton from "./SoundButton";

const W = 400;
const H = 372;
const RAIL_Y = 90;
const REST_Y = 114;
const XMIN = 46;
const XMAX = 354;
const CHUTE_X = 72;
const DROP_SPEED = 190;
const CARRY_SPEED = 140;
const SCALE = 0.54;

type Phase = "idle" | "down" | "close" | "up" | "carry" | "drop" | "wait";
type Mood = "normal" | "happy" | "sad" | "effort";

interface P extends Prize {
  vy: number;
  fall: boolean;
  held: boolean;
  bounced: boolean;
  toChute: boolean;
}

interface Claw {
  x: number;
  y: number;
  open: number;
  phase: Phase;
  t: number;
  mood: Mood;
  sway: number;
  time: number;
  targetY: number;
  heldId: number | null;
  slip: "up" | "carry" | null;
  slipY: number;
  slipX: number;
}

interface Reveal {
  doll: Doll;
  rare: boolean;
  capsule: boolean;
  color: string;
  kotak: boolean;
}

interface Props {
  level: Level;
  number: number;
  hasNext: boolean;
  onFinish: (stars: number) => void;
  onNext: () => void;
  onBack: () => void;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const CONFETTI = ["#ef4444", "#facc15", "#22c55e", "#3b82f6", "#ec4899", "#fb923c"];

function ClawArt({ x, y, open, mood }: { x: number; y: number; open: number; mood: Mood }) {
  const spread = 14 + open * 30;
  const arm = (side: 1 | -1) => (
    <g key={side} transform={`translate(${x + side * 9} ${y + 12}) rotate(${-side * spread})`}>
      <path d="M0 0L0 24L-5 36" transform={side === -1 ? "scale(-1 1)" : undefined} fill="none" stroke="#27304a" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M0 0L0 24L-5 36" transform={side === -1 ? "scale(-1 1)" : undefined} fill="none" stroke="#e5e7eb" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  return (
    <g data-claw>
      <path d={`M${x} ${RAIL_Y}V${y - 15}`} stroke="#27304a" strokeWidth={4} />
      {arm(-1)}
      {arm(1)}
      <circle cx={x} cy={y} r={16} fill="#fde047" stroke="#27304a" strokeWidth={3} />
      {mood === "happy" ? (
        <path d={`M${x - 8} ${y - 2}q3-5 6 0M${x + 2} ${y - 2}q3-5 6 0`} fill="none" stroke="#27304a" strokeWidth={2} strokeLinecap="round" />
      ) : (
        <>
          <circle cx={x - 5} cy={y - 3} r={mood === "effort" ? 3 : 2.4} fill="#27304a" />
          <circle cx={x + 5} cy={y - 3} r={mood === "effort" ? 3 : 2.4} fill="#27304a" />
        </>
      )}
      {mood === "sad" ? (
        <>
          <path d={`M${x - 5} ${y + 8}q5-5 10 0`} fill="none" stroke="#27304a" strokeWidth={2} strokeLinecap="round" />
          <path d={`M${x + 8} ${y}q2 4 0 6q-2-2 0-6Z`} fill="#38bdf8" />
        </>
      ) : mood === "effort" ? (
        <ellipse cx={x} cy={y + 7} rx={3} ry={2.4} fill="#27304a" />
      ) : (
        <path d={`M${x - 6} ${y + 5}q6 6 12 0`} fill="none" stroke="#27304a" strokeWidth={2} strokeLinecap="round" />
      )}
    </g>
  );
}

function PrizeArt({ p, near }: { p: P; near: boolean }) {
  if (p.kind === "capsule") {
    return (
      <g transform={`translate(${p.x} ${p.y - CAPSULE_H / 2}) scale(1.14)`} className={near ? "a-bounce" : undefined}>
        <circle r={22} fill={p.color} stroke="#27304a" strokeWidth={2.5} />
        <path d="M-22 0A22 22 0 0 0 22 0Z" fill="#f8fafc" stroke="#27304a" strokeWidth={2.5} strokeLinejoin="round" />
        <ellipse cx={-8} cy={-10} rx={6} ry={3.5} fill="#fff" opacity={0.6} />
        <text y={6} textAnchor="middle" fontSize={15} fontWeight={800} fill="#27304a">?</text>
      </g>
    );
  }
  return (
    <g>
      {p.rare && <circle cx={p.x} cy={p.y - 46} r={34} fill="#fde047" opacity={0.45} className="pulse" />}
      <g transform={`translate(${p.x - 50 * SCALE} ${p.y - 168 * SCALE}) scale(${SCALE})`}>
        <DollArt doll={p.doll} anim={near ? "wave" : "idle"} />
      </g>
    </g>
  );
}

export default function Machine({ level, number, hasNext, onFinish, onNext, onBack }: Props) {
  const initial = useMemo(() => buildPrizes(level), [level]);
  const prizes = useRef<P[]>(initial.map((p) => ({ ...p, vy: 0, fall: false, held: false, bounced: false, toChute: false })));
  const claw = useRef<Claw>({ x: 200, y: REST_Y, open: 1, phase: "idle", t: 0, mood: "normal", sway: 0, time: 0, targetY: 0, heldId: null, slip: null, slipY: 0, slipX: 0 });
  const dir = useRef(0);
  const usedRef = useRef(0);
  const wonRef = useRef<Doll[]>([]);
  const [, frame] = useState(0);
  const [used, setUsed] = useState(0);
  const [won, setWon] = useState<Doll[]>([]);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [opened, setOpened] = useState(true);
  const [stage, setStage] = useState<"play" | "done" | "fail">("play");
  const [stars, setStars] = useState(0);
  const [msg, setMsg] = useState("Tahan ◀ ▶ untuk menggeser capit, lalu tekan CAPIT!");

  const limit = level.attempts;
  const left = limit ? Math.max(limit - used, 0) : null;

  const settle = useCallback(() => {
    const done = goalsMet(level, wonRef.current);
    if (done) {
      const s = starsFor(usedRef.current, wonRef.current.length);
      setStars(s);
      setStage("done");
      onFinish(s);
      play("menang");
    } else if (limit && usedRef.current >= limit) {
      setStage("fail");
      play("salah");
    }
  }, [level, limit, onFinish]);

  const toIdle = useCallback(() => {
    const c = claw.current;
    c.phase = "idle";
    c.mood = "normal";
    c.heldId = null;
    c.open = 1;
    settle();
  }, [settle]);

  const win = useCallback((p: P) => {
    prizes.current = prizes.current.filter((q) => q.id !== p.id);
    const kotak = collect(p.doll, p.rare);
    wonRef.current = [...wonRef.current, p.doll];
    setWon(wonRef.current);
    claw.current.mood = "happy";
    claw.current.phase = "wait";
    setOpened(p.kind !== "capsule");
    setReveal({ doll: p.doll, rare: p.rare, capsule: p.kind === "capsule", color: p.color, kotak });
    play(p.kind === "capsule" ? "buka" : "benar");
    if (p.kind === "capsule") setTimeout(() => { setOpened(true); play(p.rare ? "langka" : "buka"); }, 900);
    else if (p.rare) play("langka");
  }, []);

  const startDrop = useCallback(() => {
    const c = claw.current;
    if (c.phase !== "idle" || stage !== "play" || (limit && usedRef.current >= limit)) return;
    usedRef.current += 1;
    setUsed(usedRef.current);
    const ex = c.x + c.sway;
    const candidates = prizes.current.filter((p) => !p.fall && Math.abs(p.x - ex) <= level.grip);
    const top = (p: P) => p.y - prizeHeight(p);
    const target = candidates.sort((a, b) => top(a) - top(b) || Math.abs(a.x - ex) - Math.abs(b.x - ex))[0];
    c.heldId = target ? target.id : null;
    c.targetY = target ? top(target) - 24 : FLOOR - 44;
    c.phase = "down";
    c.mood = "normal";
    setMsg("Capit turun…");
    play("turun");
  }, [level.grip, limit, stage]);

  const grab = useCallback(() => {
    const c = claw.current;
    const target = prizes.current.find((p) => p.id === c.heldId);
    play("tutup");
    c.phase = "up";
    if (!target) {
      c.mood = "sad";
      c.heldId = null;
      setMsg("Yah, capitnya kosong. Coba geser sedikit!");
      return;
    }
    target.held = true;
    const ok = Math.random() >= level.slip;
    c.mood = "effort";
    c.slip = ok ? null : Math.random() < 0.5 ? "up" : "carry";
    c.slipY = REST_Y + (c.y - REST_Y) * (0.3 + 0.4 * Math.random());
    c.slipX = CHUTE_X + (c.x - CHUTE_X) * (0.35 + 0.4 * Math.random());
    setMsg("Dapat! Ayo, naik pelan-pelan…");
  }, [level.slip]);

  const slip = useCallback(() => {
    const c = claw.current;
    const p = prizes.current.find((q) => q.id === c.heldId);
    if (p) {
      p.held = false;
      p.fall = true;
      p.vy = 0;
    }
    c.heldId = null;
    c.slip = null;
    c.mood = "sad";
    c.open = 1;
    setMsg("Oops, hadiahnya terlepas! Coba lagi, ya.");
    play("jatuh");
  }, []);

  const step = useCallback(
    (dt: number) => {
      const c = claw.current;
      c.time += dt;
      c.sway = level.sway ? Math.sin(c.time * 2.6) * (c.phase === "idle" ? 6 : 9) : 0;
      const held = prizes.current.find((p) => p.id === c.heldId && p.held);

      switch (c.phase) {
        case "idle":
          c.x = clamp(c.x + dir.current * level.speed * dt, XMIN, XMAX);
          break;
        case "down":
          c.y += DROP_SPEED * dt;
          if (c.y >= c.targetY) {
            c.y = c.targetY;
            c.phase = "close";
            c.t = 0;
          }
          break;
        case "close":
          c.t += dt;
          c.open = Math.max(0, 1 - c.t / 0.35);
          if (c.t >= 0.35) grab();
          break;
        case "up":
          c.y -= DROP_SPEED * dt;
          if (c.slip === "up" && c.y <= c.slipY) slip();
          if (c.y <= REST_Y) {
            c.y = REST_Y;
            if (c.heldId !== null) c.phase = "carry";
            else toIdle();
          }
          break;
        case "carry":
          c.x = Math.max(CHUTE_X, c.x - CARRY_SPEED * dt);
          if (c.slip === "carry" && c.x <= c.slipX) slip();
          if (c.x <= CHUTE_X) {
            if (c.heldId === null) toIdle();
            else {
              c.phase = "drop";
              c.t = 0;
            }
          }
          break;
        case "drop":
          c.t += dt;
          c.open = Math.min(1, c.t / 0.3);
          if (c.t >= 0.3 && held) {
            held.held = false;
            held.fall = true;
            held.toChute = true;
            held.vy = 0;
          }
          break;
      }

      if (held && held.held) {
        held.x = c.x + c.sway;
        held.y = c.y + 24 + prizeHeight(held);
      }

      for (const p of [...prizes.current]) {
        if (!p.fall) continue;
        p.vy += 900 * dt;
        p.y += p.vy * dt;
        if (p.y < FLOOR) continue;
        if (p.toChute || p.x < 118) {
          win(p);
          continue;
        }
        if (p.vy > 180 && !p.bounced) {
          p.y = FLOOR;
          p.vy = -p.vy * 0.32;
          p.bounced = true;
        } else {
          p.y = FLOOR;
          p.fall = false;
          p.bounced = false;
          p.vy = 0;
          p.x = clamp(p.x + (Math.random() - 0.5) * 14, 130, 352);
        }
      }
    },
    [grab, level.speed, level.sway, slip, toIdle, win],
  );

  useEffect(() => {
    let id = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (stage === "play") step(dt);
      frame((n) => (n + 1) % 1_000_000);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [step, stage]);

  useEffect(() => {
    startMusic();
    return () => stopMusic();
  }, []);

  useEffect(() => {
    const key = (down: boolean) => (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") dir.current = down ? -1 : dir.current === -1 ? 0 : dir.current;
      else if (e.key === "ArrowRight") dir.current = down ? 1 : dir.current === 1 ? 0 : dir.current;
      else if (down && (e.key === " " || e.key === "Enter") && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        if (!reveal) startDrop();
      }
    };
    const kd = key(true);
    const ku = key(false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, [reveal, startDrop]);

  function closeReveal() {
    setReveal(null);
    toIdle();
    setMsg("Pilih boneka berikutnya!");
  }

  const c = claw.current;
  const ex = c.x + c.sway;
  const sorted = [...prizes.current].sort((a, b) => a.y - b.y);
  const nearId = c.phase === "idle" && stage === "play"
    ? sorted.filter((p) => !p.fall && Math.abs(p.x - ex) < 26).sort((a, b) => Math.abs(a.x - ex) - Math.abs(b.x - ex))[0]?.id
    : undefined;
  const near = sorted.find((p) => p.id === nearId);

  const hold = (d: -1 | 1) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      dir.current = d;
    },
    onPointerUp: () => (dir.current = 0),
    onPointerLeave: () => (dir.current = 0),
    onPointerCancel: () => (dir.current = 0),
  });

  return (
    <main className="screen machine-screen">
      <header className="bar">
        <button className="btn" onClick={onBack}>← Level</button>
        <strong>{number}. {level.name}</strong>
        <SoundButton />
      </header>

      <ul className="goals" aria-label="Tugas">
        {level.goals.map((goal) => {
          const have = won.filter((d) => matches(d, goal.kind)).length;
          return (
            <li key={goal.kind} className={have >= goal.n ? "ok" : undefined}>
              {have >= goal.n ? "✅" : "⬜"} {GOAL_LABEL[goal.kind]} {Math.min(have, goal.n)}/{goal.n}
            </li>
          );
        })}
        <li className="tries">{left === null ? "🎯 Coba sepuasnya" : `🎯 Sisa kesempatan: ${left}`}</li>
      </ul>
      <p className="msg" aria-live="polite">{msg}</p>

      <div className="machine-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} className="machine" role="img" aria-label="Mesin capit">
          <rect x={4} y={4} width={392} height={364} rx={22} fill={level.color} stroke="#27304a" strokeWidth={4} />
          <rect x={20} y={8} width={360} height={52} rx={14} fill="#27304a" />
          <text x={200} y={43} textAnchor="middle" fontSize={30} fontWeight={900} fill="#fde047" letterSpacing={3}>CAPIT AJAIB</text>
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={i} className="bulb" style={{ animationDelay: `${(i % 4) * 0.2}s` }} cx={34 + i * 22.5} cy={14} r={3.5} fill={CONFETTI[i % CONFETTI.length]} />
          ))}
          <rect x={22} y={70} width={356} height={272} rx={8} fill="#e0f2fe" stroke="#27304a" strokeWidth={3} />
          <rect x={22} y={RAIL_Y - 6} width={356} height={8} fill="#94a3b8" stroke="#27304a" strokeWidth={2} />
          <rect x={23} y={FLOOR + 2} width={354} height={5} fill="#c7d2fe" />
          <rect x={26} y={FLOOR - 56} width={92} height={60} rx={6} fill="#27304a" opacity={0.85} />
          <text x={72} y={FLOOR - 26} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fde047">LUBANG</text>
          <text x={72} y={FLOOR - 12} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fde047">HADIAH</text>
          {stage === "play" && c.phase === "idle" && <ellipse cx={ex} cy={FLOOR + 3} rx={16} ry={3.5} fill="#27304a" opacity={0.3} />}

          <g data-phase={c.phase} data-claw-x={Math.round(ex)}>
            {sorted.map((p) => (
              <g key={p.id} data-prize data-x={Math.round(p.x)} data-top={Math.round(p.y - prizeHeight(p))} data-kind={p.kind}>
                <PrizeArt p={p} near={p.id === nearId} />
              </g>
            ))}
            {near && c.phase === "idle" && (
              <g transform={`translate(${near.x} ${near.y - prizeHeight(near) - 6})`}>
                <rect x={-22} y={-17} width={44} height={17} rx={8} fill="#fff" stroke="#27304a" strokeWidth={2} />
                <text y={-5} textAnchor="middle" fontSize={10} fontWeight={800} fill="#27304a">Pilih aku!</text>
              </g>
            )}
            <ClawArt x={ex} y={c.y} open={c.open} mood={c.mood} />
          </g>
          <rect x={22} y={70} width={356} height={272} rx={8} fill="url(#kaca)" opacity={0.18} pointerEvents="none" />
          <defs>
            <linearGradient id="kaca" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" />
              <stop offset="0.5" stopColor="#fff" stopOpacity={0} />
            </linearGradient>
          </defs>
        </svg>

        {reveal && (
          <div className="reveal" role="dialog" aria-label="Hadiah">
            {opened && CONFETTI.concat(CONFETTI, CONFETTI).map((color, i) => (
              <span key={i} className="confetti" style={{ background: color, left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.12}s` }} />
            ))}
            <div className="card">
              {!opened ? (
                <>
                  <p className="big">Kapsul kejutan!</p>
                  <svg viewBox="-30 -30 60 60" className="capsule-big">
                    <g className="shake">
                      <circle r={22} fill={reveal.color} stroke="#27304a" strokeWidth={2.5} />
                      <path d="M-22 0A22 22 0 0 0 22 0Z" fill="#f8fafc" stroke="#27304a" strokeWidth={2.5} strokeLinejoin="round" />
                      <text y={6} textAnchor="middle" fontSize={15} fontWeight={800} fill="#27304a">?</text>
                    </g>
                  </svg>
                  <p>Apa ya isinya…</p>
                </>
              ) : (
                <>
                  <p className="big">{reveal.rare ? "✨ Langka! ✨" : "Hore!"}</p>
                  <div className="doll-big"><DollSvg doll={reveal.doll} /></div>
                  <p><strong>{reveal.doll.name}</strong> ikut pulang!</p>
                  <p className="small">{reveal.kotak ? "Masuk ke Album dan Kotak Boneka 🧸" : "Masuk ke Album. Kotak Boneka sudah penuh."}</p>
                  <button className="btn primary" onClick={closeReveal}>Lanjut ➜</button>
                </>
              )}
            </div>
          </div>
        )}

        {stage !== "play" && !reveal && (
          <div className="reveal" role="dialog">
            {stage === "done" && CONFETTI.concat(CONFETTI).map((color, i) => (
              <span key={i} className="confetti" style={{ background: color, left: `${(i * 41) % 100}%`, animationDelay: `${(i % 6) * 0.12}s` }} />
            ))}
            <div className="card">
              {stage === "done" ? (
                <>
                  <p className="big">{"⭐".repeat(stars)}</p>
                  <p className="big">Misi selesai!</p>
                  <p>{won.length} boneka pulang bersamamu.</p>
                  <div className="actions">
                    <button className="btn" onClick={onBack}>Level</button>
                    <button className="btn primary" onClick={hasNext ? onNext : onBack}>{hasNext ? "Lanjut ➜" : "Selesai 🎉"}</button>
                  </div>
                </>
              ) : (
                <>
                  <p className="big">Kesempatan habis</p>
                  <p>Tidak apa-apa! Bonekanya yang sudah didapat tetap milikmu.</p>
                  <div className="actions">
                    <button className="btn" onClick={onBack}>Level</button>
                    <button className="btn primary" onClick={() => window.dispatchEvent(new Event("capit-retry"))}>🔁 Coba lagi</button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="controls">
        <button className="btn arrow" aria-label="Geser ke kiri" {...hold(-1)}>◀</button>
        <button className="btn primary grab" disabled={c.phase !== "idle" || stage !== "play" || !!reveal || (limit > 0 && used >= limit)} onClick={startDrop}>
          CAPIT!
        </button>
        <button className="btn arrow" aria-label="Geser ke kanan" {...hold(1)}>▶</button>
      </div>
    </main>
  );
}
