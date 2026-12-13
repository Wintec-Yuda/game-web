"use client";

import { useEffect, useRef, useState } from "react";
import { SETTINGS, recycle, startBalloons } from "@/lib/balloons";
import type { Level } from "@/lib/levels";
import { starsFor } from "@/lib/progress";
import { play } from "@/lib/sound";
import { speak } from "@/lib/speech";
import SoundButton from "./SoundButton";

interface Props {
  level: Level;
  number: number;
  hasNext: boolean;
  onDone: (stars: number) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function Game({ level, number, hasNext, onDone, onNext, onBack }: Props) {
  const { seconds, guide } = SETTINGS[level.difficulty];
  const [wordIndex, setWordIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [balloons, setBalloons] = useState(() => startBalloons(level.difficulty, level.words[0].text[0]));
  const [mistakes, setMistakes] = useState(0);
  const waited = useRef(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [hint, setHint] = useState(false);

  const word = level.words[wordIndex];
  const wordDone = typed === word.text.length;
  const done = wordDone && wordIndex === level.words.length - 1;

  useEffect(() => speak(word.text), [word]);

  useEffect(() => {
    if (wrong === null) return;
    const timer = setTimeout(() => setWrong(null), 450);
    return () => clearTimeout(timer);
  }, [wrong, mistakes]);

  function pop(index: number) {
    if (wordDone) return;
    if (balloons[index].letter !== word.text[typed]) {
      setWrong(index);
      setMistakes(mistakes + 1);
      play("salah");
      return;
    }
    const next = typed + 1;
    setTyped(next);
    setHint(false);
    waited.current = 0;
    setBalloons(balloons.map((b, i) => (i === index ? { ...b, popped: true } : b)));
    if (next < word.text.length) {
      play("benar");
      speak(balloons[index].letter);
      return;
    }
    speak(word.text);
    if (wordIndex === level.words.length - 1) {
      play("menang");
      onDone(starsFor(mistakes));
    } else {
      play("warnaSelesai");
    }
  }

  function refill(index: number) {
    if (wordDone) return;
    const result = recycle(balloons, index, word.text[typed], waited.current);
    waited.current = result.waited;
    setBalloons(result.balloons);
  }

  function start(index: number) {
    waited.current = 0;
    setWordIndex(index);
    setTyped(0);
    setHint(false);
    setBalloons(startBalloons(level.difficulty, level.words[index].text[0]));
  }

  function reset() {
    setMistakes(0);
    start(0);
  }

  return (
    <main className="screen">
      <header className="bar">
        <button className="btn" onClick={onBack}>← Level</button>
        <strong>{number}. {level.name}</strong>
        <SoundButton />
      </header>

      <div className="clue">
        <span className="picture-word">{word.emoji}</span>
        <button className="btn" onClick={() => speak(word.text)}>🗣️ Dengar</button>
        <span>Kata {wordIndex + 1}/{level.words.length}</span>
      </div>

      <div className="slots" style={{ "--letters": word.text.length } as React.CSSProperties}>
        {[...word.text].map((letter, i) => (
          <span key={i} className={`slot${i < typed ? " full" : ""}${i === typed ? " now" : ""}`}>
            {i < typed || guide || (hint && i === typed) ? letter : ""}
          </span>
        ))}
      </div>

      {wordDone ? (
        <div className="win">
          <p className="huge">{word.emoji}</p>
          <p className="big">{done ? `${"⭐".repeat(starsFor(mistakes))} Hebat!` : `${word.text}! 🎉`}</p>
          <div className="actions">
            {done ? (
              <>
                <button className="btn" onClick={reset}>🔁 Ulangi</button>
                <button className="btn primary" onClick={hasNext ? onNext : onBack}>
                  {hasNext ? "Lanjut ➜" : "Selesai 🎉"}
                </button>
              </>
            ) : (
              <button className="btn primary" onClick={() => start(wordIndex + 1)}>Kata berikutnya ➜</button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="sky">
            {balloons.map((b, i) => (
              <div
                key={`${wordIndex}-${i}`}
                onAnimationIteration={(e) => e.target === e.currentTarget && refill(i)}
                className="lane"
                style={{
                  left: `${((b.lane + b.shift) * 200) / balloons.length}%`,
                  width: `${200 / balloons.length}%`,
                  animationDuration: `${seconds}s`,
                  animationDelay: `${-b.phase * seconds}s`,
                }}
              >
                <button
                  className={`balloon${wrong === i ? " wrong" : ""}`}
                  hidden={b.popped}
                  style={{ background: b.color }}
                  // Langsung saat disentuh: balon yang bergerak sulit "diklik".
                  onPointerDown={() => pop(i)}
                  // Untuk keyboard (Enter/Spasi), yang tidak memicu pointerdown.
                  onClick={(e) => e.detail === 0 && pop(i)}
                >
                  {b.letter}
                </button>
              </div>
            ))}
          </div>
          <button className="btn" onClick={() => setHint(true)}>💡 Petunjuk</button>
        </>
      )}
    </main>
  );
}
