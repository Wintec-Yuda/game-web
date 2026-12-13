"use client";

import { useEffect, useMemo, useState } from "react";
import type { Level } from "@/lib/levels";
import { COLORS, TUBES, mix, type ColorName, type Drops, type Tube } from "@/lib/mix";
import { starsFor } from "@/lib/progress";
import { play } from "@/lib/sound";
import Cauldron from "./Cauldron";
import SoundButton from "./SoundButton";

const MAX_DROPS = 4;

interface Props {
  level: Level;
  number: number;
  hasNext: boolean;
  onDone: (stars: number) => void;
  onNext: () => void;
  onBack: () => void;
}

/** Resep sebagai deretan tetesan. */
function Recipe({ color }: { color: ColorName }) {
  const tubes = (Object.entries(COLORS[color].drops) as [Tube, number][]).flatMap(([t, n]) => Array<Tube>(n).fill(t));
  return (
    <span className="recipe">
      <i className="dot" style={{ background: COLORS[color].hex }} />
      <b>{COLORS[color].name}</b> =
      {tubes.map((t, i) => (
        <i key={i} className="dot small" style={{ background: TUBES[t].hex }} title={TUBES[t].name} />
      ))}
    </span>
  );
}

export default function Game({ level, number, hasNext, onDone, onNext, onBack }: Props) {
  const colors = useMemo(() => [...new Set(level.regions.map((r) => r.color))], [level]);
  const [drops, setDrops] = useState<Drops>({});
  const [filled, setFilled] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [hint, setHint] = useState<ColorName | null>(null);
  const [book, setBook] = useState(level.difficulty === "Mudah");
  const [falling, setFalling] = useState<{ id: number; hex: string } | null>(null);
  const [say, setSay] = useState("Gambarnya kehilangan warna! Ayo racik ramuan di kuali.");

  const current = mix(drops);
  const count = Object.values(drops).reduce((sum, n) => sum + n, 0);
  const done = filled.length === level.regions.length;

  useEffect(() => {
    if (wrong === null) return;
    const timer = setTimeout(() => setWrong(null), 450);
    return () => clearTimeout(timer);
  }, [wrong, mistakes]);

  const needed = (color: ColorName) => level.regions.some((r, i) => r.color === color && !filled.includes(i));

  function add(tube: Tube) {
    if (count >= MAX_DROPS) {
      setSay("Kualinya penuh! Kosongkan dulu, ya.");
      play("salah");
      return;
    }
    const next = { ...drops, [tube]: (drops[tube] ?? 0) + 1 };
    const result = mix(next)!;
    setDrops(next);
    setFalling({ id: (falling?.id ?? 0) + 1, hex: TUBES[tube].hex });
    play("benar");
    if (!result.color) setSay("Hmm, warnanya aneh. Coba kosongkan dan racik lagi.");
    else if (needed(result.color)) setSay(`Wah, ${result.name}! Ketuk gambar yang tetesannya ${result.name}.`);
    else setSay(`Ini ${result.name}. Gambar ini sedang tidak butuh warna itu.`);
  }

  function empty() {
    setDrops({});
    setFalling(null);
    setSay("Kuali bersih. Mau racik warna apa?");
    play("pilih");
  }

  function paint(i: number) {
    if (done || filled.includes(i)) return;
    const target = level.regions[i].color;
    if (current?.color !== target) {
      setWrong(i);
      if (!current) {
        setSay("Kualinya masih kosong. Tambahkan tetesan warna dulu.");
      } else {
        setMistakes(mistakes + 1);
        setSay(`Bagian itu butuh ${COLORS[target].name}. Coba racik lagi!`);
      }
      play("salah");
      return;
    }
    const next = [...filled, i];
    setFilled(next);
    setHint(null);
    if (next.length === level.regions.length) {
      setSay("Luar biasa! Gambarnya hidup lagi. Kamu ilmuwan warna!");
      play("menang");
      onDone(starsFor(mistakes));
    } else if (level.regions.some((r, id) => r.color === target && !next.includes(id))) {
      play("benar");
    } else {
      setSay(`Semua ${COLORS[target].name} sudah selesai. Kosongkan kuali dan racik warna lain.`);
      play("warnaSelesai");
    }
  }

  function showHint() {
    const region = level.regions.find((_, i) => !filled.includes(i))!;
    setHint(current?.color && needed(current.color) ? current.color : region.color);
  }

  function reset() {
    setDrops({});
    setFilled([]);
    setMistakes(0);
    setHint(null);
    setFalling(null);
    setSay("Ayo racik lagi dari awal!");
  }

  return (
    <main className="screen">
      <header className="bar">
        <button className="btn" onClick={onBack}>← Level</button>
        <strong>{number}. {level.name}</strong>
        <SoundButton />
      </header>

      <div className="professor">
        <span className="face">🦉</span>
        <p aria-live="polite">{say}</p>
      </div>

      <svg className={`picture${done ? " alive" : ""}`} viewBox="0 0 400 400">
        {level.regions.map((region, i) => (
          <path
            key={i}
            data-region={i}
            d={region.d}
            fill={filled.includes(i) ? COLORS[region.color].hex : "#ffffff"}
            className={`region${wrong === i ? " wrong" : ""}`}
            onClick={() => paint(i)}
          />
        ))}
        <g className="details">
          {level.details?.map((d, i) => <path key={i} d={d} />)}
        </g>
        <g className="markers">
          {level.regions.map((region, i) =>
            filled.includes(i) ? null : (
              <circle
                key={i}
                cx={region.at[0]}
                cy={region.at[1]}
                r="11"
                fill={COLORS[region.color].hex}
                className={current?.color === region.color ? "ready" : undefined}
              />
            ),
          )}
        </g>
      </svg>

      {done ? (
        <div className="win">
          <p className="big">{"⭐".repeat(starsFor(mistakes))} Hebat!</p>
          <div className="actions">
            <button className="btn" onClick={reset}>🔁 Ulangi</button>
            <button className="btn primary" onClick={hasNext ? onNext : onBack}>
              {hasNext ? "Lanjut ➜" : "Selesai 🎉"}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="lab">
            <div className="tubes">
              {level.tubes.map((t) => (
                <button key={t} className="tube" onClick={() => add(t)} aria-label={`Tambah ${TUBES[t].name}`}>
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
            <button className="btn" disabled={!count} onClick={empty}>🚿 Kosongkan</button>
            <button className="btn" onClick={() => setBook(!book)} aria-expanded={book}>📖 Resep</button>
            <button className="btn" onClick={showHint}>💡 Petunjuk</button>
          </div>
          {hint && (
            <div className="book">
              <Recipe color={hint} />
            </div>
          )}
          {book && (
            <div className="book">
              {/* Level sulit: resep campuran harus ditemukan sendiri (atau lewat Petunjuk). */}
              {colors.map((color) =>
                level.difficulty !== "Sulit" || filled.some((i) => level.regions[i].color === color) ? (
                  <Recipe key={color} color={color} />
                ) : (
                  <span key={color} className="recipe">
                    <i className="dot" style={{ background: COLORS[color].hex }} />
                    <b>{COLORS[color].name}</b> = ❓
                  </span>
                ),
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
