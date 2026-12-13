"use client";

import { useEffect, useRef, useState } from "react";
import { COLORS, type ColorName } from "@/lib/colors";
import { starsFor } from "@/lib/progress";
import type { Level } from "@/lib/levels";
import { makeQuestion, pickAnswers, text } from "@/lib/soal";
import Helper from "./Helper";
import { saveAsImage } from "@/lib/save-image";
import { play } from "@/lib/sound";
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
  /** Tiap warna punya satu angka jawaban; tiap area punya soal dengan jawaban itu. */
  const makePuzzle = () => {
    const colors = [...new Set(level.regions.map((r) => r.color))];
    const answers = pickAnswers(level.difficulty, colors.length);
    const palette = colors.map((color, i) => ({ color, answer: answers[i] }));
    palette.sort((a, b) => a.answer - b.answer);
    const questions = level.regions.map((r) =>
      makeQuestion(level.difficulty, palette.find((p) => p.color === r.color)!.answer),
    );
    return { palette, questions };
  };
  const [{ palette, questions }, setPuzzle] = useState(makePuzzle);
  const [selected, setSelected] = useState<ColorName>(palette[0].color);
  const [helping, setHelping] = useState<number | null>(null);
  const [filled, setFilled] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [hint, setHint] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const done = filled.length === level.regions.length;

  useEffect(() => {
    if (wrong === null) return;
    const timer = setTimeout(() => setWrong(null), 450);
    return () => clearTimeout(timer);
  }, [wrong, mistakes]);

  const remaining = (color: ColorName, ids: number[]) =>
    level.regions.filter((r, i) => r.color === color && !ids.includes(i)).length;

  function tap(i: number) {
    if (done || filled.includes(i)) return;
    if (level.regions[i].color !== selected) {
      setMistakes(mistakes + 1);
      setWrong(i);
      setHelping(i);
      play("salah");
      return;
    }
    const next = [...filled, i];
    setFilled(next);
    setHint(null);
    setHelping(null);
    if (next.length === level.regions.length) {
      play("menang");
      onDone(starsFor(mistakes));
    } else if (remaining(selected, next) === 0) {
      // Warna ini sudah habis: pindah ke warna berikutnya supaya anak tidak bingung.
      play("warnaSelesai");
      setSelected(palette.find((p) => remaining(p.color, next) > 0)!.color);
    } else {
      play("benar");
    }
  }

  // Bantu hitung: tandai satu area dan tampilkan gambar bantunya.
  function showHint() {
    let i = level.regions.findIndex((r, id) => r.color === selected && !filled.includes(id));
    if (i < 0) i = level.regions.findIndex((_, id) => !filled.includes(id));
    setHint(i);
    setHelping(i);
  }

  function reset() {
    const puzzle = makePuzzle();
    setPuzzle(puzzle);
    setFilled([]);
    setMistakes(0);
    setHint(null);
    setHelping(null);
    setSelected(puzzle.palette[0].color);
  }

  return (
    <main className="screen">
      <header className="bar">
        <button className="btn" onClick={onBack}>← Level</button>
        <strong>{number}. {level.name}</strong>
        <span className="count">{filled.length}/{level.regions.length}</span>
        <SoundButton />
      </header>

      <svg ref={svg} className={`picture${done ? " alive" : ""}`} viewBox="0 0 400 400">
        {level.regions.map((region, i) => (
          <path
            key={i}
            data-region={i}
            d={region.d}
            fill={filled.includes(i) ? COLORS[region.color] : "#ffffff"}
            className={`region${wrong === i ? " wrong" : ""}${hint === i ? " hint" : ""}`}
            onClick={() => tap(i)}
          />
        ))}
        <g className="details">
          {level.details?.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        <g className="numbers">
          {level.regions.map((region, i) =>
            filled.includes(i) ? null : (
              <text key={i} x={region.at[0]} y={region.at[1]}>
                {text(questions[i])}
              </text>
            ),
          )}
        </g>
      </svg>

      {done ? (
        <div className="win">
          <p className="big">{"⭐".repeat(starsFor(mistakes))}</p>
          <p className="big">Hebat!</p>
          <div className="actions">
            <button className="btn" onClick={reset}>🔁 Ulangi</button>
            <button className="btn" onClick={() => svg.current && saveAsImage(svg.current, level.name)}>
              💾 Simpan
            </button>
            <button className="btn primary" onClick={hasNext ? onNext : onBack}>
              {hasNext ? "Lanjut ➜" : "Selesai 🎉"}
            </button>
          </div>
        </div>
      ) : (
        <>
          <Helper question={helping === null || filled.includes(helping) ? null : questions[helping]} />
          <div className="palette">
            {palette.map(({ color, answer }) => {
              const left = remaining(color, filled);
              return (
                <button
                  key={color}
                  className={`swatch${selected === color ? " on" : ""}`}
                  style={{ background: COLORS[color] }}
                  aria-label={`Jawaban ${answer}: ${color}`}
                  aria-pressed={selected === color}
                  onClick={() => {
                    setSelected(color);
                    play("pilih");
                  }}
                >
                  {left > 0 ? answer : "✓"}
                </button>
              );
            })}
          </div>
          <div className="actions">
            <button className="btn" disabled={!filled.length} onClick={() => setFilled(filled.slice(0, -1))}>
              ↩ Urungkan
            </button>
            <button className="btn" onClick={showHint}>🍎 Bantu hitung</button>
          </div>
        </>
      )}
    </main>
  );
}
