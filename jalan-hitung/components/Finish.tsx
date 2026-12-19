"use client";

import { useState, type ReactNode } from "react";
import { royalDoll, royalOf } from "@/lib/royal";
import { claimRoyal, loadRewards, loadStars, markReward, offerRoyals } from "@/lib/store";
import { WORLDS } from "@/lib/worlds";
import { DollSvg } from "./DollArt";

interface Props {
  stars: number;
  world: number;
  /** Nomor bintang pertama set level ini (Level 1: 0, Level 2: 9). */
  base: number;
  /** Awal kunci hadiah (Level 1: 0, Level 2: 20). */
  keyBase: number;
  hasNext: boolean;
  onBack: () => void;
  onNext: () => void;
  extra?: ReactNode;
}

const CONFETTI = ["#ef4444", "#facc15", "#22c55e", "#3b82f6", "#ec4899", "#fb923c"];

function pendingKeys(world: number, base: number, keyBase: number) {
  const all = loadStars();
  const mine = [0, 1, 2].map((k) => all[base + world * 3 + k] ?? 0);
  const owned = loadRewards();
  const keys: number[] = [];
  if (mine.every((s) => s > 0) && !owned.includes(keyBase + world)) keys.push(keyBase + world);
  if (mine.every((s) => s === 3) && !owned.includes(keyBase + 10 + world)) keys.push(keyBase + 10 + world);
  return keys;
}

/** Siapkan pilihan hadiah berikutnya; lewati bila koleksi sudah lengkap. */
function openQueue(keys: number[]) {
  let rest = keys;
  while (rest.length) {
    const choices = offerRoyals();
    if (choices.length) return { queue: rest, choices };
    markReward(rest[0]);
    rest = rest.slice(1);
  }
  return { queue: [] as number[], choices: [] as string[] };
}

export default function Finish({ stars, world, base, keyBase, hasNext, onBack, onNext, extra }: Props) {
  const theme = WORLDS[world];
  const [state, setState] = useState(() => openQueue(pendingKeys(world, base, keyBase)));
  const [got, setGot] = useState<{ id: string; fits: boolean } | null>(null);
  const { queue, choices } = state;
  const picking = queue.length > 0 && choices.length > 0 && !got;

  return (
    <div className="overlay" role="dialog">
      {CONFETTI.concat(CONFETTI).map((color, i) => (
        <span key={i} className="confetti" style={{ background: color, left: `${(i * 41) % 100}%`, animationDelay: `${(i % 6) * 0.12}s` }} />
      ))}
      <div className="card">
        {picking && (
          <>
            <p className="big">🎁 Hadiah {queue[0] % 20 >= 10 ? "tambahan" : theme.name}!</p>
            <p className="small">{queue[0] % 20 >= 10 ? "3 bintang di semua level!" : "Tiga level selesai!"} Pilih satu boneka kerajaan:</p>
            <div className="choices">
              {choices.map((id) => (
                <button
                  key={id}
                  className="choice"
                  aria-label={royalOf(id)?.title}
                  onClick={() => setGot({ id, fits: claimRoyal(queue[0], id) })}
                >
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
            <button
              className="btn primary"
              onClick={() => {
                setGot(null);
                setState(openQueue(queue.slice(1)));
              }}
            >
              Lanjut ➜
            </button>
          </>
        )}
        {!picking && !got && (
          <>
            <p className="big">{"⭐".repeat(stars)}</p>
            <p className="big">Level selesai!</p>
            {extra}
            <div className="actions">
              <button className="btn" onClick={onBack}>Peta</button>
              <button className="btn primary" onClick={hasNext ? onNext : onBack}>{hasNext ? "Lanjut ➜" : "Selesai 🎉"}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
