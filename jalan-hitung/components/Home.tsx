import { ALL, LEVELS, WORLDS } from "@/lib/worlds";
import { ROYALS, royalDoll } from "@/lib/royal";
import { DollSvg } from "./DollArt";
import SoundButton from "./SoundButton";

interface Props {
  stars: Record<number, number>;
  rewards: number[];
  koleksi: string[];
  onPick: (index: number) => void;
}

export default function Home({ stars, rewards, koleksi, onPick }: Props) {
  const total = Object.values(stars).reduce((a, b) => a + b, 0);
  return (
    <main className="screen">
      {process.env.NEXT_PUBLIC_MENU && <a className="btn home" href="/">🏠 Menu</a>}
      <h1 className="title">🧮 Jalan Hitung</h1>
      <p className="total">⭐ {total} / {ALL.length * 3}</p>
      <div className="actions"><SoundButton /></div>
      {WORLDS.map((w, wi) => (
        <section key={w.name} className="world" style={{ background: w.bg, color: w.dark ? "#fff" : "#27304a" }}>
          <h2>{w.emoji} {w.name}</h2>
          <div className="trail">
            {LEVELS[wi].map((level, li) => {
              const i = wi * 3 + li;
              const open = i === 0 || (stars[i - 1] ?? 0) > 0;
              const got = stars[i] ?? 0;
              return (
                <button key={level.name} className="node" disabled={!open} onClick={() => onPick(i)} aria-label={`${w.name} ${level.name}`}>
                  <span className="emoji">{open ? w.hero : "🔒"}</span>
                  <span>{level.name}</span>
                  <span className="stars">{"★".repeat(got)}{"☆".repeat(3 - got)}</span>
                </button>
              );
            })}
            <span className={`prize${rewards.includes(wi) ? " got" : ""}`}>
              <span className="emoji">{rewards.includes(wi) ? "🧸" : "🎁"}</span>
              <span>{rewards.includes(wi) ? (rewards.includes(wi + 10) ? "Didapat ⭐" : "Didapat!") : w.reward}</span>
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
