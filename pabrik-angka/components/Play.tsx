"use client";

import { useEffect, useRef, useState } from "react";
import Stage from "./Puzzles";
import SoundButton from "./SoundButton";
import { makePuzzle, type Puzzle } from "@/lib/puzzle";
import { play } from "@/lib/sound";
import { loadRecord, saveRecord, saveStars } from "@/lib/store";
import { PUZZLES, STEPS, ZONES, starsFor } from "@/lib/zones";

const LIVES = 3;

interface Props {
  /** null berarti Mode Tantangan: teka-teki campuran tanpa akhir. */
  stage: number | null;
  onBack: () => void;
  onNext?: () => void;
}

interface Round {
  zone: number;
  puzzle: Puzzle;
}

export default function Play({ stage, onBack, onNext }: Props) {
  const endless = stage === null;
  const [round, setRound] = useState(0);
  const [current, setCurrent] = useState<Round | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [text, setText] = useState("");
  const [cheer, setCheer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [best, setBest] = useState(0);
  const timer = useRef<number>(undefined);

  const deal = (n: number) => {
    // Tantangan: makin jauh makin sulit, dan bagiannya tidak sama dua kali berturut-turut.
    let zone = endless ? Math.floor(Math.random() * 6) : Math.floor(stage / STEPS);
    if (endless && zone === current?.zone) zone = (zone + 1) % 6;
    const level = endless ? Math.min(STEPS - 1, Math.floor(n / 4)) : stage % STEPS;
    setCurrent({ zone, puzzle: makePuzzle(zone, level) });
    setRound(n);
    setHints(0);
    setCheer(false);
    setText(ZONES[zone].how);
  };
  const begin = () => {
    setMistakes(0);
    setDone(false);
    setBest(loadRecord());
    deal(0);
  };
  useEffect(() => {
    begin();
    return () => clearTimeout(timer.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fail = () => {
    const next = mistakes + 1;
    setMistakes(next);
    if (!endless || next < LIVES) return;
    timer.current = window.setTimeout(() => setDone(true), 1500);
  };
  const solved = () => {
    play("warnaSelesai");
    // Disimpan tiap babak supaya rekor tidak hilang bila keluar di tengah jalan.
    if (endless) saveRecord(round + 1);
    setCheer(true);
    setText(["Mesinmu bekerja sempurna!", "Kamu insinyur hebat!", "Wah, otakmu berputar cepat!"][round % 3]);
    timer.current = window.setTimeout(() => {
      if (endless || round + 1 < PUZZLES) return deal(round + 1);
      saveStars(stage, starsFor(mistakes));
      play("menang");
      setDone(true);
    }, 1600);
  };
  const hint = () => {
    if (endless && mistakes >= LIVES - 1) return setText("Nyawamu tinggal satu, petunjuk tidak bisa dipakai.");
    setMistakes(mistakes + 1);
    setHints(hints + 1);
    play("pilih");
  };

  if (!current) return null;
  const zone = ZONES[current.zone];
  const stars = starsFor(mistakes);
  return (
    <main className="screen" style={{ background: zone.color }}>
      <header className="bar">
        <button className="btn" onClick={onBack}>← Pabrik</button>
        <strong>{zone.icon} {zone.name}{!endless && ` · ${(stage % STEPS) + 1}`}</strong>
        <span className="row">
          {endless ? <span className="count" data-round={round}>🔥 {round} · {"❤️".repeat(Math.max(0, LIVES - mistakes))}</span> : <span className="count" data-round={round}>{round + 1}/{PUZZLES}</span>}
          <SoundButton />
        </span>
      </header>
      <p className="talk"><span className={cheer ? "hop" : ""}>🤖</span> <span aria-live="polite">{text}</span></p>
      <div className={`floor ${cheer ? "cheer" : ""}`} inert={cheer || done || (endless && mistakes >= LIVES)}>
        <Stage key={round} puzzle={current.puzzle} hints={hints} onSolved={solved} onMistake={fail} say={setText} onBusy={setBusy} />
      </div>
      <button className="btn" onClick={hint} disabled={busy || cheer || done}>💡 Petunjuk</button>

      {done && (
        <div className="overlay">
          <div className="modal">
            {endless ? (
              <>
                <h2>{round > best ? "Rekor baru! 🏆" : "Tantangan selesai!"}</h2>
                <p className="big">🔥 {round}</p>
                <p>teka-teki terpecahkan. Rekormu: {Math.max(best, round)}</p>
              </>
            ) : (
              <>
                <h2>Tingkat selesai!</h2>
                <p className="stars big" data-stars={stars}>{"★".repeat(stars)}{"☆".repeat(3 - stars)}</p>
                <p>{stage % STEPS === STEPS - 1 ? `Bagian ${zone.name} tamat: robotmu dapat ${zone.part}!` : `Tamatkan bagian ini untuk mendapat ${zone.part} robot.`}</p>
              </>
            )}
            <div className="row">
              <button className="btn" onClick={onBack}>🏭 Pabrik</button>
              <button className="btn" onClick={begin}>🔁 Lagi</button>
              {onNext && <button className="btn primary" onClick={onNext}>Lanjut ➜</button>}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
