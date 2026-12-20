"use client";

import { useState } from "react";
import Art from "./Art";
import type { Props } from "./Stages";
import { speak } from "@/lib/speech";
import { play } from "@/lib/sound";
import { WORDS } from "@/lib/words";

/** Menyusun atau memasak sesuai urutan yang diucapkan. */
export function Sequence({ order, locked, answer }: Props) {
  const [step, setStep] = useState(0);
  const steps = order.steps!;
  return (
    <div className="column">
      <div className="tray tower" aria-label="Susunan">
        {step === 0 && <span className="muted">Mulai dari yang pertama</span>}
        {steps.slice(0, step).map((k, i) => <span key={i} className="pop big-emoji">{WORDS[k].pic}</span>)}
        {Array.from({ length: steps.length - step }, (_, i) => <span key={`q${i}`} className="slot">{step + i + 1}</span>)}
      </div>
      <div className="row">
        {order.choices.map((c) => (
          <button key={c.key} data-key={c.key} className="card pick" disabled={locked}
            onClick={() => {
              if (c.key !== steps[step]) return answer({ ok: false, reply: `Not yet! Not the ${WORDS[c.word].en}.` });
              setStep(step + 1);
              play("loncat");
              if (step + 1 === steps.length) answer({ ok: true, mood: "yum", reply: "Perfect! Well done!" });
              else speak(WORDS[c.word].en);
            }}>
            <span className="big-emoji">{WORDS[c.word].pic}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const SKY: Record<string, string> = { sunny: "☀️", rainy: "🌧️", snowy: "🌨️", windy: "🌬️", hot: "🥵", night: "🌙" };

/** Bantu monster: pilih benda yang cocok untuk cuaca atau perasaannya. */
export function Help({ order, locked, answer }: Props) {
  const [done, setDone] = useState(false);
  return (
    <div className="column">
      {order.scene && (
        <div className={`weather ${order.scene}`} aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => <span key={i} style={{ left: `${5 + i * 11}%`, animationDelay: `${(i % 4) * 0.3}s` }}>{SKY[order.scene!]}</span>)}
        </div>
      )}
      <div className="row">
        {order.choices.map((c) => (
          <button key={c.key} data-key={c.key} className={`card pick ${done && order.want[c.key] ? "on" : ""}`} disabled={locked} aria-label={WORDS[c.word].en}
            onClick={() => {
              if (!order.want[c.key]) return answer({ ok: false, reply: `No, not the ${WORDS[c.word].en}.` });
              setDone(true);
              answer({ ok: true, mood: "yum", reply: `The ${WORDS[c.word].en}! Thank you!`, feed: { word: c.word } });
            }}>
            <span className="big-emoji">{WORDS[c.word].pic}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Daerah ketuk di tubuh monster: [kata, x, y, lebar, tinggi] dalam gambar 300 x 320. */
const PARTS: [string, number, number, number, number][] = [
  ["head", 110, 30, 80, 45], ["eyes", 105, 80, 90, 36], ["nose", 132, 120, 36, 30], ["mouth", 112, 154, 76, 32],
  ["ears", 38, 75, 52, 70], ["ears", 210, 75, 52, 70], ["tummy", 110, 195, 80, 60],
  ["hands", 22, 190, 56, 56], ["hands", 222, 190, 56, 56], ["feet", 80, 272, 60, 40], ["feet", 160, 272, 60, 40],
];

export function Body({ order, locked, answer }: Props) {
  const [touched, setTouched] = useState<string | null>(null);
  return (
    <svg className={`body-map ${touched ? "giggle" : ""}`} viewBox="0 0 300 320">
      <g stroke="#27304a" strokeWidth="3">
        <ellipse cx="64" cy="110" rx="26" ry="36" fill="#f9a8d4" /><ellipse cx="236" cy="110" rx="26" ry="36" fill="#f9a8d4" />
        <ellipse cx="110" cy="292" rx="32" ry="18" fill="#f59e0b" /><ellipse cx="190" cy="292" rx="32" ry="18" fill="#f59e0b" />
        <path d="M80 200L48 215M220 200l32 15" strokeWidth="18" stroke="#34d399" strokeLinecap="round" />
        <circle cx="50" cy="218" r="24" fill="#6ee7b7" /><circle cx="250" cy="218" r="24" fill="#6ee7b7" />
        <ellipse cx="150" cy="160" rx="92" ry="128" fill="#34d399" />
        <ellipse cx="150" cy="225" rx="48" ry="40" fill="#a7f3d0" /><circle cx="150" cy="230" r="4" fill="#27304a" />
        <path d="M122 40l8-28 10 24 10-30 10 30 10-24 8 28z" fill="#f59e0b" />
        <circle cx="126" cy="98" r="17" fill="#fff" /><circle cx="174" cy="98" r="17" fill="#fff" />
        <circle cx="126" cy="100" r="7" fill="#27304a" /><circle cx="174" cy="100" r="7" fill="#27304a" />
        <ellipse cx="150" cy="134" rx="15" ry="11" fill="#f87171" />
        <path d="M115 160q35 36 70 0z" fill="#3b1d4a" />
      </g>
      {PARTS.map(([part, x, y, w, h], i) => (
        <rect key={i} className="zone" data-key={part} x={x} y={y} width={w} height={h} rx="14" role="button" tabIndex={0} aria-label={part}
          onClick={() => {
            if (locked) return;
            if (!order.want[part]) return answer({ ok: false, reply: `No, not my ${part}!` });
            setTouched(part);
            play("buka");
            answer({ ok: true, mood: "yum", reply: `Hee hee! My ${part}! It tickles!` });
          }} />
      ))}
    </svg>
  );
}

export function Deliver({ order, locked, answer }: Props) {
  const [place, setPlace] = useState<string | null>(null);
  const [ride, setRide] = useState<string | null>(null);
  const [going, setGoing] = useState(false);
  const pick = (k: string, set: (v: string) => void) => { set(k); play("pilih"); speak(WORDS[k].en); };
  const group = (kind: string, value: string | null, set: (v: string) => void) => (
    <div className="row">
      {order.choices.filter((c) => c.trait === kind).map((c) => (
        <button key={c.key} data-key={c.word} className={`card pick small ${value === c.word ? "on" : ""}`} disabled={locked} aria-label={WORDS[c.word].en}
          onClick={() => pick(c.word, set)}>
          <span className="big-emoji">{WORDS[c.word].pic}</span>
        </button>
      ))}
    </div>
  );
  return (
    <div className="column">
      <div className="road">
        <span className={`truck ${going ? "go-go" : ""}`}>{ride ? WORDS[ride].pic : "📦"}</span>
        <span className="goal">{place ? WORDS[place].pic : "❓"}</span>
      </div>
      {group("place", place, setPlace)}
      {group("ride", ride, setRide)}
      <button className="btn primary go" disabled={locked || !place || !ride}
        onClick={() => {
          if (order.want[place!] && order.want[ride!]) {
            setGoing(true);
            play("turun");
            answer({ ok: true, mood: "yum", reply: `Delivered to the ${WORDS[place!].en}! Thank you!` });
          } else answer({ ok: false, reply: `No, not the ${WORDS[place!].en} by ${WORDS[ride!].en}!` });
        }}>🚀 Antar</button>
    </div>
  );
}

/** Kartu memori: pasangkan gambar dengan tulisannya. */
export function Memory({ order, locked, answer }: Props) {
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [seen, setSeen] = useState<number[]>([]);
  const cards = order.choices;
  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i)) return;
    play("pilih");
    speak(WORDS[cards[i].word].en);
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    const [a, b] = next;
    if (cards[a].word === cards[b].word) {
      const all = [...found, cards[a].word];
      setTimeout(() => { setFound(all); setOpen([]); play("benar"); }, 500);
      if (all.length * 2 === cards.length) answer({ ok: true, mood: "yum", reply: "All pairs! Amazing!" });
    } else {
      // Salah hanya dihitung bila pasangannya sudah pernah terlihat.
      const known = seen.some((j) => j !== a && cards[j].word === cards[a].word);
      setSeen([...new Set([...seen, a, b])]);
      setTimeout(() => setOpen([]), 1100);
      if (known) answer({ ok: false, reply: "Not a pair!" });
    }
  };
  return (
    <div className="grid four memory">
      {cards.map((c, i) => {
        const up = open.includes(i) || found.includes(c.word);
        return (
          <button key={i} data-key={c.word} className={`card pick ${up ? "flipped" : "back"}`} disabled={locked || found.includes(c.word)} aria-label={up ? WORDS[c.word].en : "Kartu tertutup"} onClick={() => flip(i)}>
            {!up ? "❓" : c.trait === "text" ? <span className="word-card">{WORDS[c.word].en}</span> : <span className="big-emoji">{WORDS[c.word].pic}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Spell({ order, locked, answer }: Props) {
  const [used, setUsed] = useState<number[]>([]);
  const word = order.steps!.join("");
  return (
    <div className="column">
      <div className="card flash"><Art word={order.show!.word} size={100} /></div>
      <div className="row">
        {order.steps!.map((l, i) => <span key={i} className="slot letter">{i < used.length ? l : ""}</span>)}
      </div>
      <div className="row">
        {order.choices.map((c, i) => (
          <button key={i} data-key={c.word} className="balloon" disabled={locked || used.includes(i)} style={{ animationDelay: `${i * 0.25}s` }}
            onClick={() => {
              if (c.word !== word[used.length]) return answer({ ok: false, reply: `Not ${c.word}!` });
              play("loncat");
              setUsed([...used, i]);
              if (used.length + 1 === word.length) answer({ ok: true, mood: "yum", reply: `${WORDS[order.show!.word].en}! Great spelling!` });
              else speak(c.word);
            }}>
            {c.word}
          </button>
        ))}
      </div>
    </div>
  );
}

export function YesNo({ order, locked, answer }: Props) {
  return (
    <div className="column">
      <div className="card flash pop"><Art word={order.show!.word} color={order.show!.color} size={130} /></div>
      <div className="row">
        {order.choices.map((c) => (
          <button key={c.key} data-key={c.key} className={`btn word ${c.key}`} disabled={locked}
            onClick={() => answer(order.want[c.key]
              ? { ok: true, mood: "yum", reply: c.key === "yes" ? "Yes, it is!" : "No, it isn't! Good!" }
              : { ok: false, reply: "Hmm, look again!" })}>
            {c.key === "yes" ? "👍 Yes" : "👎 No"}
          </button>
        ))}
      </div>
    </div>
  );
}
