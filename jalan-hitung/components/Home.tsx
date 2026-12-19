import { useState } from "react";
import { ALL, LEVELS, MAZES, WORLDS } from "@/lib/worlds";
import { ROYALS, royalDoll } from "@/lib/royal";
import { DollSvg } from "./DollArt";
import SoundButton from "./SoundButton";

interface Props {
  stars: Record<number, number>;
  rewards: number[];
  koleksi: string[];
  onPick: (set: 1 | 2, index: number) => void;
}

export default function Home({ stars, rewards, koleksi, onPick }: Props) {
  const [set, setSet] = useState<1 | 2>(1);
  const base = set === 1 ? 0 : 9;
  const keyBase = set === 1 ? 0 : 20;
  const unlocked2 = (stars[8] ?? 0) > 0;
  const total = Object.values(stars).reduce((a, b) => a + b, 0);
  return (
    <main className="screen">
      {process.env.NEXT_PUBLIC_MENU && <a className="btn home" href="/">🏠 Menu</a>}
      <h1 className="title">🧮 Jalan Hitung</h1>
      <p className="total">⭐ {total} / {ALL.length * 6}</p>
      <div className="actions"><SoundButton /></div>
      <div className="worlds" role="tablist">
        <button className={`world-tab${set === 1 ? " on" : ""}`} role="tab" aria-selected={set === 1} onClick={() => setSet(1)}>Level 1</button>
        <button className={`world-tab${set === 2 ? " on" : ""}`} role="tab" aria-selected={set === 2} onClick={() => setSet(2)}>Level 2 · Labirin {unlocked2 ? "" : "🔒"}</button>
      </div>
      {set === 2 && <p className="small">Papan labirin besar dengan tangga 🪜 dan ular 🐍. Game memilih arah, kamu menjawab soalnya. Paling nyaman di laptop.</p>}
      {WORLDS.map((w, wi) => (
        <section key={w.name} className="world" style={{ background: w.bg, color: w.dark ? "#fff" : "#27304a" }}>
          <h2>{w.emoji} {w.name}</h2>
          <div className="trail">
            {(set === 1 ? LEVELS[wi] : MAZES[wi]).map((level, li) => {
              const i = base + wi * 3 + li;
              const open = set === 2 && i === 9 ? unlocked2 : i === 0 || (stars[i - 1] ?? 0) > 0;
              const got = stars[i] ?? 0;
              return (
                <button key={level.name} className="node" disabled={!open} onClick={() => onPick(set, wi * 3 + li)} aria-label={`${w.name} ${level.name}`}>
                  <span className="emoji">{open ? w.hero : "🔒"}</span>
                  <span>{level.name}</span>
                  <span className="stars">{"★".repeat(got)}{"☆".repeat(3 - got)}</span>
                </button>
              );
            })}
            <span className={`prize${rewards.includes(keyBase + wi) ? " got" : ""}`}>
              <span className="emoji">{rewards.includes(keyBase + wi) ? "🧸" : "🎁"}</span>
              <span>{rewards.includes(keyBase + wi) ? (rewards.includes(keyBase + 10 + wi) ? "Didapat ⭐" : "Didapat!") : w.reward}</span>
            </span>
          </div>
        </section>
      ))}
      <section className="koleksi">
        <h2>👑 Koleksi Kerajaan {koleksi.length} / {ROYALS.length}</h2>
        <p className="small">Selesaikan 3 level di satu dunia untuk memilih boneka. Dapat 3 bintang di semua level: pilih satu lagi!</p>
        <div className="rack">
          {ROYALS.map((r) => {
            const own = koleksi.includes(r.id);
            return (
              <div key={r.id} className={`slot${own ? "" : " locked"}`}>
                <DollSvg doll={royalDoll(r.id)} />
                <span>{own ? r.title : "?"}</span>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
