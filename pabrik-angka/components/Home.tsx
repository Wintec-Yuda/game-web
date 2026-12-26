import Robot from "./Robot";
import SoundButton from "./SoundButton";
import type { Stars } from "@/lib/store";
import { LEVELS, STEPS, ZONES } from "@/lib/zones";

interface Props {
  stars: Stars;
  record: number;
  level: number;
  onLevel: (level: number) => void;
  onPick: (stage: number | null) => void;
}

export default function Home({ stars, record, level, onLevel, onPick }: Props) {
  const total = Object.values(stars).reduce((a, b) => a + b, 0);
  const parts = ZONES.filter((_, z) => Array.from({ length: STEPS }, (_, i) => stars[z * STEPS + i]).every(Boolean)).length;
  return (
    <main className="screen">
      <header className="bar">
        {process.env.NEXT_PUBLIC_MENU ? <a className="btn" href="/">🏠 Menu</a> : <span />}
        <h1>🏭 Pabrik Angka Ajaib</h1>
        <span className="row"><strong>⭐ {total} / {ZONES.length * STEPS * 3}</strong><SoundButton /></span>
      </header>
      <div className="hero">
        <Robot stars={stars} />
        <div className="stack">
          <p><strong>Robot pabrik: {parts} / 6 bagian</strong><br />Tamatkan tiap bagian pabrik untuk merakitnya. Bintang penuh membuatnya jadi emas!</p>
          <button className="btn primary go" onClick={() => onPick(null)}>🔥 Tantangan Tanpa Akhir</button>
          <small>Teka-teki campuran, 3 nyawa. Rekor: {record}</small>
        </div>
      </div>
      <div className="tabs" role="tablist">
        {LEVELS.map((l, i) => (
          <button key={l.title} role="tab" aria-selected={level === i} className={`tab ${level === i ? "on" : ""}`} onClick={() => onLevel(i)}>
            {l.title}<small>{l.sub}</small>
          </button>
        ))}
      </div>
      {LEVELS[level].zones.map((z) => (
        <section key={z} className="zone" style={{ background: ZONES[z].color }}>
          <h2>{ZONES[z].icon} {ZONES[z].name}</h2>
          <p>{ZONES[z].how}</p>
          <div className="steps">
            {Array.from({ length: STEPS }, (_, i) => {
              const stage = z * STEPS + i;
              const open = i === 0 || stars[stage - 1] > 0;
              const got = stars[stage] ?? 0;
              return (
                <button key={i} className="step" data-stage={stage} disabled={!open} aria-label={`${ZONES[z].name} tingkat ${i + 1}, ${got} bintang`} onClick={() => onPick(stage)}>
                  <b>{open ? i + 1 : "🔒"}</b>
                  <span className="stars">{"★".repeat(got)}{"☆".repeat(3 - got)}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}
