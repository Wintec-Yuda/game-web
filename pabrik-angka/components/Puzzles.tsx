"use client";

import { useEffect, useRef, useState } from "react";
import Ball from "./Ball";
import { apply, label, run, type Chain, type Gate, type Loop, type Mystery, type Op, type Puzzle } from "@/lib/puzzle";
import { play } from "@/lib/sound";

interface Props<P> {
  puzzle: P;
  /** Bertambah tiap kali tombol petunjuk ditekan. */
  hints: number;
  onSolved: () => void;
  onMistake: () => void;
  say: (text: string) => void;
  /** Memberi tahu bahwa animasi sedang berjalan (petunjuk dikunci). */
  onBusy: (busy: boolean) => void;
}

/** Jeda untuk animasi; berhenti diam-diam bila teka-teki sudah ditutup. */
function useWait() {
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  return (ms: number) => new Promise<void>((done) => setTimeout(() => alive.current && done(), ms));
}

const opSound = (op: Op) => play(op.k === "+" || op.k === "x" ? "tambah" : "kurang");
const jam = (op: Op, v: number) =>
  op.k === "/" ? `Mesin macet! ${v} tidak bisa dibagi ${op.n} sama rata.` : `Mesin macet! ${v} tidak cukup untuk dikurangi ${op.n}.`;

function ChainStage({ puzzle, hints, onSolved, onMistake, say, onBusy }: Props<Chain>) {
  const { pairs, slots, tray } = puzzle;
  const [placed, setPlaced] = useState<(number | null)[]>(Array(slots).fill(null));
  const [ride, setRide] = useState<{ pair: number; at: number; value: number; stuck?: boolean } | null>(null);
  const [passed, setPassed] = useState(0);
  const [trail, setTrail] = useState("");
  const [busy, setBusy] = useState(false);
  const wait = useWait();
  useEffect(() => onBusy(busy), [busy]); // eslint-disable-line react-hooks/exhaustive-deps
  const full = placed.every((i) => i !== null);

  useEffect(() => {
    if (!hints) return;
    // Benarkan mesin pertama yang salah tempat.
    const ok = placed.findIndex((p, i) => p !== puzzle.solution[i]);
    const upto = ok < 0 ? slots : ok + 1;
    setPlaced(Array.from({ length: slots }, (_, i) => (i < upto ? puzzle.solution[i] : null)));
    say(`Petunjuk: mesin ke-${upto} adalah ${label(tray[puzzle.solution[upto - 1]])}.`);
  }, [hints]); // eslint-disable-line react-hooks/exhaustive-deps

  const put = (i: number) => {
    const free = placed.indexOf(null);
    if (free < 0) return say("Jalurnya penuh. Ketuk mesin di jalur untuk melepasnya.");
    play("pilih");
    setPlaced(placed.map((p, j) => (j === free ? i : p)));
  };

  const start = async () => {
    setBusy(true);
    setPassed(0);
    const ops = placed.map((i) => tray[i!]);
    for (let p = 0; p < pairs.length; p++) {
      let value = pairs[p].a;
      let log = `${value}`;
      setTrail(log);
      setRide({ pair: p, at: 0, value });
      await wait(400);
      for (let i = 0; i < ops.length; i++) {
        setRide({ pair: p, at: i + 1, value });
        await wait(550);
        const next = apply(ops[i], value);
        if (next === null) {
          setRide({ pair: p, at: i + 1, value, stuck: true });
          play("salah");
          say(jam(ops[i], value));
          onMistake();
          await wait(1300);
          setRide(null);
          setBusy(false);
          return;
        }
        opSound(ops[i]);
        value = next;
        log += `  ${label(ops[i])} → ${value}`;
        setTrail(log);
        setRide({ pair: p, at: i + 1, value });
        await wait(450);
      }
      setRide({ pair: p, at: slots + 1, value });
      await wait(600);
      if (value !== pairs[p].b) {
        play("salah");
        say(`Jadinya ${value}, padahal harus ${pairs[p].b}. ${value < pairs[p].b ? "Masih kurang besar!" : "Terlalu besar!"}`);
        onMistake();
        await wait(1100);
        setRide(null);
        setBusy(false);
        return;
      }
      play("benar");
      setPassed(p + 1);
      await wait(300);
    }
    onSolved();
  };

  const columns = slots + 2;
  return (
    <div className="stack">
      <div className="rail" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        <div className="cell">
          {pairs.map((p, i) => <span key={i} className={ride?.pair === i ? "ghost" : ""}><Ball value={p.a} /></span>)}
        </div>
        {placed.map((p, i) => (
          <button key={i} className={`machine ${p === null ? "empty" : ""} ${ride?.at === i + 1 ? "work" : ""}`} data-slot={i} disabled={busy || p === null}
            aria-label={p === null ? `Tempat mesin ${i + 1}` : `Lepas mesin ${label(tray[p])}`}
            onClick={() => { play("tutup"); setPlaced(placed.map((q, j) => (j === i ? null : q))); }}>
            {p === null ? "?" : label(tray[p])}
          </button>
        ))}
        <div className="cell goal">
          {pairs.map((p, i) => <span key={i} className={`target ${i < passed ? "done" : ""}`} data-target={p.b}>{i < passed ? "✓ " : "🎯 "}{p.b}</span>)}
        </div>
        <div className="belt" />
        {ride && (
          <div className="rider" style={{ left: `${((ride.at + 0.5) / columns) * 100}%` }}>
            <span key={ride.value} className="pop"><Ball value={ride.value} mood={ride.stuck ? "stuck" : ride.at > slots && ride.value === pairs[ride.pair].b ? "happy" : "ok"} /></span>
          </div>
        )}
      </div>
      <p className="trail" aria-live="polite">{trail || " "}</p>
      <div className="row tray">
        {tray.map((op, i) => (
          <button key={i} className="machine" data-op={i} disabled={busy || placed.includes(i)} onClick={() => put(i)}>{label(op)}</button>
        ))}
      </div>
      <button className="btn primary go" disabled={busy || !full} onClick={start}>▶ Jalankan</button>
    </div>
  );
}

function MysteryStage({ puzzle, hints, onSolved, onMistake, say, onBusy }: Props<Mystery>) {
  const { rule, feeds, tries, ask, options } = puzzle;
  const [seen, setSeen] = useState<number[]>([]);
  const [now, setNow] = useState<{ value: number; out: boolean } | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const wait = useWait();
  useEffect(() => onBusy(busy), [busy]); // eslint-disable-line react-hooks/exhaustive-deps
  const left = tries + hints - seen.length;

  useEffect(() => { if (hints) say("Petunjuk: kamu boleh mencoba satu angka lagi!"); }, [hints]); // eslint-disable-line react-hooks/exhaustive-deps

  const feed = async (x: number) => {
    setBusy(true);
    setNow({ value: x, out: false });
    play("masak");
    await wait(900);
    setNow({ value: rule.f(x), out: true });
    play("benar");
    setSeen([...seen, x]);
    await wait(500);
    setBusy(false);
  };
  const guess = async (n: number) => {
    if (n !== rule.f(ask)) {
      setWrong([...wrong, n]);
      play("salah");
      say(`Bukan ${n}. Bandingkan lagi angka masuk dan keluarnya.`);
      return onMistake();
    }
    setBusy(true);
    setNow({ value: n, out: true });
    play("buka");
    say(`Rahasianya terbongkar: ${rule.text}!`);
    await wait(1500);
    onSolved();
  };

  return (
    <div className="stack">
      <div className="mystery">
        <span className="side">{now && !now.out ? <span className="enter"><Ball value={now.value} /></span> : "➡️"}</span>
        <div className={`box ${busy ? "work" : ""}`}><span>❔</span><small>Mesin Rahasia</small></div>
        <span className="side">{now?.out ? <span key={now.value} className="pop"><Ball value={now.value} mood="happy" /></span> : "➡️"}</span>
      </div>
      <div className="row notes" aria-label="Catatan detektif">
        {seen.length === 0 && <span>📝 Catatan percobaanmu muncul di sini</span>}
        {seen.map((x) => <span key={x} className="note"><b>{x}</b> → <b>{rule.f(x)}</b></span>)}
      </div>
      <div className="row">
        <strong>Coba masukkan ({left} lagi):</strong>
        {feeds.map((x) => (
          <button key={x} className="chip" data-feed={x} disabled={busy || left <= 0 || seen.includes(x)} onClick={() => feed(x)}>{x}</button>
        ))}
      </div>
      <div className="ask">
        <strong>Kalau {ask} masuk, keluar berapa?</strong>
        <div className="row">
          {options.map((n) => (
            <button key={n} className="machine" data-answer={n} disabled={busy || !seen.length || wrong.includes(n)} onClick={() => guess(n)}>{n}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

function LoopStage({ puzzle, hints, onSolved, onMistake, say, onBusy }: Props<Loop>) {
  const { start, target, machines, maxLaps, solution } = puzzle;
  const [machine, setMachine] = useState<number | null>(null);
  const [laps, setLaps] = useState(1);
  const [ride, setRide] = useState<{ value: number; lap: number; stuck?: boolean } | null>(null);
  const [trail, setTrail] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const wait = useWait();
  useEffect(() => onBusy(busy), [busy]); // eslint-disable-line react-hooks/exhaustive-deps
  const name = (m: Op[]) => m.map(label).join(" ");

  useEffect(() => {
    if (!hints) return;
    setMachine(solution.machine);
    if (hints > 1) setLaps(solution.laps);
    say(hints > 1 ? `Petunjuk: putar ${solution.laps} kali.` : `Petunjuk: pakai mesin ${name(machines[solution.machine])}.`);
  }, [hints]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = async () => {
    setBusy(true);
    let value = start;
    const path = [value];
    setTrail(path);
    setRide({ value, lap: 0 });
    for (let i = 1; i <= laps; i++) {
      setRide({ value, lap: i });
      await wait(620);
      const next = run(machines[machine!], value);
      if (next === null) {
        setRide({ value, lap: i, stuck: true });
        play("salah");
        say(`Mesin macet di putaran ke-${i}! ${value} tidak cukup.`);
        onMistake();
        await wait(1200);
        setRide(null);
        setBusy(false);
        return;
      }
      value = next;
      opSound(machines[machine!][0]);
      path.push(value);
      setTrail([...path]);
      setRide({ value, lap: i });
    }
    await wait(700);
    if (value === target) return onSolved();
    play("salah");
    say(`Berhenti di ${value}, padahal harus ${target}. Lihat jejak angkanya!`);
    onMistake();
    await wait(900);
    setRide(null);
    setBusy(false);
  };

  return (
    <div className="stack">
      <div className="wheel-row">
        <div className="cell"><small>Mulai</small><Ball value={start} /></div>
        <div className="wheel" style={{ transform: `rotate(${(ride?.lap ?? 0) * 360}deg)` }}>
          <span className="hub">{machine === null ? "?" : name(machines[machine])}</span>
          <i /><i /><i /><i />
          <span className="passenger" style={{ rotate: `${-(ride?.lap ?? 0) * 360}deg` }}>{ride && <Ball value={ride.value} mood={ride.stuck ? "stuck" : "ok"} />}</span>
        </div>
        <div className="cell"><small>Tujuan</small><span className="target" data-target={target}>🎯 {target}</span></div>
      </div>
      <p className="trail" aria-live="polite">{trail.length ? trail.join(" → ") : " "}</p>
      <div className="row tray">
        {machines.map((m, i) => (
          <button key={i} className={`machine wide ${machine === i ? "on" : ""}`} data-machine={i} disabled={busy} onClick={() => { setMachine(i); play("pilih"); }}>{name(m)}</button>
        ))}
      </div>
      <div className="row">
        <button className="btn" aria-label="Kurangi putaran" disabled={busy || laps <= 1} onClick={() => { setLaps(laps - 1); play("pilih"); }}>−</button>
        <strong className="laps" data-laps={laps}>🔄 {laps} putaran</strong>
        <button className="btn" aria-label="Tambah putaran" disabled={busy || laps >= maxLaps} onClick={() => { setLaps(laps + 1); play("pilih"); }}>+</button>
      </div>
      <button className="btn primary go" disabled={busy || machine === null} onClick={go}>▶ Putar</button>
    </div>
  );
}

function GateStage({ puzzle, hints, onSolved, onMistake, say, onBusy }: Props<Gate>) {
  const { balls, options, answer } = puzzle;
  const [chosen, setChosen] = useState<number | null>(null);
  const [gone, setGone] = useState(0);
  const [tried, setTried] = useState<number[]>([]);
  const wait = useWait();
  const busy = chosen !== null;
  useEffect(() => onBusy(busy), [busy]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!hints) return;
    const bad = options.findIndex((_, i) => i !== answer && !tried.includes(i));
    if (bad < 0) return say("Tinggal satu aturan yang mungkin!");
    setTried([...tried, bad]);
    say(`Petunjuk: aturannya bukan "${options[bad].text}".`);
  }, [hints]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = async (i: number) => {
    setChosen(i);
    for (let b = 0; b < balls.length; b++) {
      setGone(b + 1);
      const { v, gold } = balls[b];
      const open = options[i].f(v);
      play(open ? "loncat" : "tutup");
      await wait(520);
      if (open !== gold) {
        play("salah");
        say(open ? `Waduh, ${v} ikut lolos padahal abu-abu!` : `Waduh, ${v} tertahan padahal emas!`);
        onMistake();
        await wait(1600);
        setTried([...tried, i]);
        setChosen(null);
        setGone(0);
        return;
      }
    }
    await wait(400);
    onSolved();
  };

  const place = (b: number) => (b >= gone || chosen === null ? "" : options[chosen].f(balls[b].v) ? "pass" : "block");
  return (
    <div className="stack">
      <div className="gate-scene">
        <div className="row balls">
          {balls.map((b, i) => <span key={i} className={`runner ${place(i)}`}><Ball value={b.v} gold={b.gold} /></span>)}
        </div>
        <div className="gate"><span>🚦</span><strong>{chosen === null ? "Aturan: ???" : options[chosen].text}</strong></div>
      </div>
      <p className="legend"><span className="dot gold" /> harus lolos <span className="dot gray" /> harus tertahan</p>
      <div className="row tray">
        {options.map((t, i) => (
          <button key={i} className="machine rule" data-rule={i} disabled={busy || tried.includes(i)} onClick={() => go(i)}>{t.text}</button>
        ))}
      </div>
    </div>
  );
}

export default function Stage({ puzzle, ...rest }: Props<Puzzle>) {
  if (puzzle.kind === "chain") return <ChainStage puzzle={puzzle} {...rest} />;
  if (puzzle.kind === "mystery") return <MysteryStage puzzle={puzzle} {...rest} />;
  if (puzzle.kind === "loop") return <LoopStage puzzle={puzzle} {...rest} />;
  return <GateStage puzzle={puzzle} {...rest} />;
}
