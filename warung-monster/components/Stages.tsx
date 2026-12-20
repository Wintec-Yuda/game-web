"use client";

import { useEffect, useMemo, useState } from "react";
import Art from "./Art";
import type { Mood } from "./Monster";
import { Body, Deliver, Help, Memory, Sequence, Spell, YesNo } from "./Stages2";
import { ACTIONS, SPOTS, type Choice, type Kind, type Order } from "@/lib/chapters";
import { speak } from "@/lib/speech";
import { play } from "@/lib/sound";
import { an, COLORS, NUMBERS, WORDS } from "@/lib/words";

export interface Result {
  ok: boolean;
  mood?: Mood;
  /** Ucapan monster sebagai tanggapan. */
  reply: string;
  /** Kata yang terbang ke mulut monster. */
  feed?: { word: string; color?: string };
}

export interface Props {
  order: Order;
  locked: boolean;
  answer: (result: Result) => void;
  wear: Record<string, string>;
  setWear: (wear: Record<string, string>) => void;
}

const name = (c: Choice) => `${c.color ? `${c.color} ` : ""}${WORDS[c.word].en}`;
const same = (want: Record<string, number>, have: Record<string, number>) => {
  const keys = new Set([...Object.keys(want), ...Object.keys(have)]);
  return [...keys].every((k) => (want[k] ?? 0) === (have[k] ?? 0));
};

function react(word: string): { mood: Mood; reply: string } {
  if (word === "chili") return { mood: "hot", reply: "Hot! Hot! Hot!" };
  if (word === "icecream") return { mood: "cold", reply: "Brr! So cold!" };
  if (word === "lemon") return { mood: "sour", reply: "Ooh, so sour!" };
  return { mood: "yum", reply: "Yummy! Thank you!" };
}

function Serve({ order, locked, answer }: Props) {
  return (
    <div className="grid six">
      {order.choices.map((c) => (
        <button key={c.key} className="card pick" data-key={c.key} disabled={locked}
          onClick={() => answer(order.want[c.key]
            ? { ok: true, ...react(c.word), feed: c }
            : { ok: false, reply: `No, that's ${an(name(c))}!` })}>
          <Art word={c.word} size={72} />
        </button>
      ))}
    </div>
  );
}

function Paint({ order, locked, answer }: Props) {
  const [item, setItem] = useState<string | null>(null);
  const [color, setColor] = useState<string | undefined>();
  return (
    <div className="column">
      <div className="row">
        {order.choices.map((c) => (
          <button key={c.key} data-key={c.key} className={`card pick ${item === c.word ? "on" : ""}`} disabled={locked}
            onClick={() => { setItem(c.word); play("pilih"); speak(WORDS[c.word].en); }}>
            <Art word={c.word} color={item === c.word ? color : undefined} size={72} />
          </button>
        ))}
      </div>
      <div className="row">
        {Object.keys(COLORS).map((k) => (
          <button key={k} className={`dot ${color === k ? "on" : ""}`} data-color={k} style={{ background: COLORS[k] }} aria-label={k} disabled={locked}
            onClick={() => { setColor(k); play("tiup"); speak(k); }} />
        ))}
      </div>
      <button className="btn primary go" disabled={locked || !item || !color}
        onClick={() => {
          const key = `${color}-${item}`;
          if (order.want[key]) answer({ ok: true, mood: "yum", reply: `Wow! ${an(`${color} ${WORDS[item!].en}`)}! I love it!`, feed: { word: item!, color } });
          else answer({ ok: false, reply: `No, that's ${an(`${color} ${WORDS[item!].en}`)}!` });
        }}>🍽️ Sajikan</button>
    </div>
  );
}

/** Kumpulkan beberapa benda di nampan (menghitung dan pesanan gabungan). */
function Tray({ order, locked, answer }: Props) {
  const [tray, setTray] = useState<Choice[]>([]);
  const add = (c: Choice) => {
    if (tray.length >= 12) return;
    const count = tray.filter((t) => t.key === c.key).length + 1;
    setTray([...tray, c]);
    play("pilih");
    speak(NUMBERS[count] ?? "more");
  };
  const serve = () => {
    const have: Record<string, number> = {};
    for (const c of tray) have[c.key] = (have[c.key] ?? 0) + 1;
    if (same(order.want, have)) answer({ ok: true, mood: "yum", reply: "Perfect! Yummy, yummy!", feed: tray[0] });
    else {
      setTray([]);
      answer({ ok: false, reply: "Oh no, that's not right." });
    }
  };
  return (
    <div className="column">
      <div className="row">
        {order.choices.map((c) => (
          <button key={c.key} data-key={c.key} className="card pick" disabled={locked} onClick={() => add(c)}>
            <Art word={c.word} color={c.color} size={68} />
          </button>
        ))}
      </div>
      <div className="tray" aria-label="Nampan">
        {tray.length === 0 && <span className="muted">Nampan masih kosong</span>}
        {tray.map((c, i) => (
          <button key={i} className="chip pop" aria-label={`Buang ${name(c)}`} disabled={locked} onClick={() => setTray(tray.filter((_, j) => j !== i))}>
            <Art word={c.word} color={c.color} size={42} />
          </button>
        ))}
      </div>
      <button className="btn primary go" disabled={locked || tray.length === 0} onClick={serve}>🍽️ Sajikan</button>
    </div>
  );
}

const PLACES: Record<string, number> = { table: 13, box: 38, bed: 66, chair: 89 };
const HEIGHT: Record<string, number> = { "on-table": 30, "under-table": 80, "in-box": 66, "on-box": 34, "on-bed": 40, "under-bed": 84, "on-chair": 46, "under-chair": 84 };

function Find({ order, locked, answer }: Props) {
  const [found, setFound] = useState(false);
  const item = order.choices[0].word;
  return (
    <div className="kitchen">
      <svg viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true">
        <rect y="262" width="800" height="38" fill="#d6b48a" />
        <g fill="#b7793f" stroke="#6b4423" strokeWidth="4">
          <rect x="40" y="130" width="130" height="18" /><rect x="50" y="148" width="14" height="114" /><rect x="146" y="148" width="14" height="114" />
          <path d="M255 150h100v112H255z" fill="#e0a458" /><path d="M255 150l-22-26h40l12 26M355 150l22-26h-40l-12 26" fill="#f0bd75" />
          <rect x="470" y="155" width="16" height="107" /><rect x="486" y="180" width="140" height="34" fill="#93c5fd" /><rect x="486" y="168" width="44" height="14" fill="#fff" /><rect x="614" y="200" width="14" height="62" />
          <rect x="746" y="90" width="14" height="172" /><rect x="678" y="172" width="80" height="14" /><rect x="680" y="186" width="12" height="76" />
        </g>
      </svg>
      {(["table", "box", "bed", "chair"] as const).map((f) => (
        <span key={f} className="sign" style={{ left: `${PLACES[f]}%` }}>{WORDS[f].en}</span>
      ))}
      {SPOTS.map(([prep, place]) => {
        const key = `${prep}-${place}`;
        return (
          <button key={key} data-key={key} className="spot" style={{ left: `${PLACES[place]}%`, top: `${HEIGHT[key]}%` }} disabled={locked}
            aria-label={`${prep} the ${place}`}
            onClick={() => {
              if (order.want[key]) {
                setFound(true);
                answer({ ok: true, mood: "yum", reply: `You found it! ${prep} the ${place}!`, feed: { word: item } });
              } else answer({ ok: false, reply: `Not here. This is ${prep} the ${place}.` });
            }}>
            {found && order.want[key] ? WORDS[item].pic : "❓"}
          </button>
        );
      })}
    </div>
  );
}

const PROPS: Record<string, [string, string]> = {
  window: ["🪟", "🌤️"], door: ["🚪", "🔒"], hands: ["👐", "🫧"], lamp: ["💡", "🌟"],
  book: ["📕", "📖"], water: ["🥛", "💦"], teeth: ["🪥", "✨"], sleep: ["🛏️", "😴"],
};

function Action({ order, locked, answer }: Props) {
  const [done, setDone] = useState<string | null>(null);
  return (
    <div className="grid four">
      {order.choices.map((c) => (
        <button key={c.key} data-key={c.key} className={`card pick ${done === c.key ? "on" : ""}`} disabled={locked} aria-label={c.key}
          onClick={() => {
            if (order.want[c.key]) {
              setDone(c.key);
              play("buka");
              answer({ ok: true, mood: "yum", reply: c.key === "sleep" ? "Zzz. Thank you!" : "Thank you! I feel better." });
            } else answer({ ok: false, reply: "No, not that one." });
          }}>
          <span className={`big-emoji ${done === c.key ? "pop" : ""}`}>{PROPS[c.key][done === c.key ? 1 : 0]}</span>
        </button>
      ))}
    </div>
  );
}

function Dress({ order, locked, answer, wear, setWear }: Props) {
  return (
    <div className="column">
      <div className="grid three">
        {order.choices.map((c) => (
          <button key={c.key} data-key={c.key} className={`card pick small ${wear[c.word] === c.color ? "on" : ""}`} disabled={locked} aria-label={name(c)}
            onClick={() => {
              const next = { ...wear };
              if (next[c.word] === c.color) delete next[c.word];
              else next[c.word] = c.color!;
              setWear(next);
              play("pilih");
              speak(name(c));
            }}>
            <Art word={c.word} color={c.color} size={56} />
          </button>
        ))}
      </div>
      <button className="btn primary go" disabled={locked || Object.keys(wear).length === 0}
        onClick={() => {
          const have = Object.fromEntries(Object.entries(wear).map(([item, color]) => [`${color}-${item}`, 1]));
          if (same(order.want, have)) answer({ ok: true, mood: "yum", reply: "Wow! I look great!" });
          else answer({ ok: false, reply: "Hmm, I don't like it." });
        }}>✨ Selesai</button>
    </div>
  );
}

function Zoo({ order, locked, answer }: Props) {
  const [caught, setCaught] = useState<number[]>([]);
  const moves = useMemo(
    () => order.choices.map((_, i) => ({ top: `${6 + (i % 4) * 22}%`, animationDuration: `${7 + Math.random() * 6}s`, animationDelay: `${-Math.random() * 12}s` })),
    [order],
  );
  const need = Object.values(order.want)[0];
  return (
    <div className="column">
      <div className="park">
        {order.choices.map((c, i) =>
          caught.includes(i) ? null : (
            <button key={i} data-key={c.key} className="beast" style={moves[i]} disabled={locked} aria-label={c.word}
              onClick={() => {
                if (!order.want[c.key]) return answer({ ok: false, reply: `Oops, that's ${an(name(c))}!` });
                const next = [...caught, i];
                setCaught(next);
                play("loncat");
                if (next.length === need) answer({ ok: true, mood: "yum", reply: "You got them! Great job!" });
                else speak(NUMBERS[next.length]);
              }}>
              {WORDS[c.word].pic}
            </button>
          ),
        )}
      </div>
      <div className="tray" aria-label="Kandang">
        {caught.length === 0 && <span className="muted">Kandang masih kosong</span>}
        {caught.map((i) => <span key={i} className="chip pop big-emoji">{WORDS[order.choices[i].word].pic}</span>)}
      </div>
    </div>
  );
}

const FACE: Record<string, string> = { happy: "😄", sad: "😢" };

function Picture({ choice }: { choice: Choice }) {
  const { word, trait = "" } = choice;
  if (word === "monster") return <span style={{ fontSize: 90 }}>{FACE[trait]}</span>;
  if (word === "snake")
    return (
      <svg width="220" height="80" viewBox="0 0 220 80" aria-hidden="true">
        <path d={trait === "long" ? "M10 50q25-35 50 0t50 0 50 0 40-8" : "M80 50q18-28 36 0t30-8"} fill="none" stroke="#16a34a" strokeWidth="18" strokeLinecap="round" />
        <circle cx={trait === "long" ? 200 : 146} cy="40" r="4" fill="#27304a" />
      </svg>
    );
  const size = trait === "big" ? 120 : trait === "small" ? 44 : 80;
  return (
    <span className="stack">
      <span style={{ fontSize: size }}>{WORDS[word].pic}</span>
      {(trait === "hot" || trait === "cold") && <span className="badge">{trait === "hot" ? "🔥♨️" : "❄️🧊"}</span>}
    </span>
  );
}

function Opposite({ order, locked, answer }: Props) {
  return (
    <div className="row">
      {order.choices.map((c) => (
        <button key={c.key} data-key={c.key} className="card pick wide" disabled={locked} aria-label={`${c.trait} ${c.word}`}
          onClick={() => answer(order.want[c.key]
            ? { ok: true, mood: c.trait === "hot" ? "hot" : c.trait === "cold" ? "cold" : "yum", reply: `Yes! ${c.trait}! Thank you!` }
            : { ok: false, reply: `No, that one is ${c.trait}.` })}>
          <Picture choice={c} />
        </button>
      ))}
    </div>
  );
}

function Read({ order, locked, answer }: Props) {
  const target = Object.keys(order.want)[0];
  return (
    <div className="column">
      <div className="card flash"><Art word={target} size={120} /></div>
      <div className="row">
        {order.choices.map((c) => (
          <div key={c.key} className="column tight">
            <button data-key={c.key} className="btn word" disabled={locked}
              onClick={() => answer(order.want[c.key]
                ? { ok: true, mood: "yum", reply: `Yes! It is ${an(name(c))}!` }
                : { ok: false, reply: `No, that word is ${name(c)}.` })}>
              {name(c)}
            </button>
            <button className="ear" aria-label={`Dengarkan ${name(c)}`} onClick={() => speak(name(c))}>🔊</button>
          </div>
        ))}
      </div>
    </div>
  );
}

const STAGES: Record<Kind, (props: Props) => React.ReactNode> = {
  serve: Serve, paint: Paint, count: Tray, find: Find, action: Action,
  dress: Dress, zoo: Zoo, opposite: Opposite, read: Read, feast: Tray,
  stack: Sequence, weather: Help, body: Body, need: Help, deliver: Deliver,
  cook: Sequence, memory: Memory, spell: Spell, yesno: YesNo, party: YesNo,
};

export default function Stage({ kind, ...props }: Props & { kind: Kind }) {
  const Component = STAGES[kind];
  useEffect(() => { props.setWear({}); }, [props.order]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Component {...props} />;
}
