"use client";

import { useEffect, useRef, useState } from "react";
import { COLORS, type ColorName } from "@/lib/colors";
import { starsFor } from "@/lib/progress";
import type { Level } from "@/lib/types";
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
  const [selected, setSelected] = useState<ColorName>(level.palette[0]);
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
      play("salah");
      return;
    }
    const next = [...filled, i];
    setFilled(next);
    setHint(null);
    if (next.length === level.regions.length) {
      play("menang");
      onDone(starsFor(mistakes));
    } else if (remaining(selected, next) === 0) {
      // Warna ini sudah habis: pindah ke warna berikutnya supaya anak tidak bingung.
      play("warnaSelesai");
      setSelected(level.palette.find((c) => remaining(c, next) > 0)!);
    } else {
      play("benar");
    }
  }

  function showHint() {
    let i = level.regions.findIndex((r, id) => r.color === selected && !filled.includes(id));
    if (i < 0) {
      i = level.regions.findIndex((_, id) => !filled.includes(id));
      setSelected(level.regions[i].color);
    }
    setHint(i);
  }

  function reset() {
    setFilled([]);
    setMistakes(0);
    setHint(null);
    setSelected(level.palette[0]);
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
          {level.details?.map((detail, i) => (
            <path key={i} d={detail.d} className={detail.fill ? "solid" : undefined} />
          ))}
        </g>
        <g className="numbers">
          {level.regions.map((region, i) =>
            filled.includes(i) ? null : (
              <text key={i} x={region.at[0]} y={region.at[1]}>
                {level.palette.indexOf(region.color) + 1}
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
          <div className="palette">
            {level.palette.map((color, i) => {
              const left = remaining(color, filled);
              return (
                <button
                  key={color}
                  className={`swatch${selected === color ? " on" : ""}`}
                  style={{ background: COLORS[color] }}
                  aria-label={`Warna ${i + 1}: ${color}`}
                  aria-pressed={selected === color}
                  onClick={() => {
                    setSelected(color);
                    play("pilih");
                  }}
                >
                  {left > 0 ? i + 1 : "✓"}
                </button>
              );
            })}
          </div>
          <div className="actions">
            <button className="btn" disabled={!filled.length} onClick={() => setFilled(filled.slice(0, -1))}>
              ↩ Urungkan
            </button>
            <button className="btn" onClick={showHint}>💡 Petunjuk</button>
          </div>
        </>
      )}
    </main>
  );
}
