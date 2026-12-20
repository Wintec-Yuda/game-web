import Monster from "./Monster";
import SoundButton from "./SoundButton";
import { CHAPTERS } from "@/lib/chapters";
import { speak } from "@/lib/speech";
import { WORDS } from "@/lib/words";

interface Props {
  stars: Record<number, number>;
  book: string[];
  onPick: (index: number) => void;
}

export default function Home({ stars, book, onPick }: Props) {
  const total = Object.values(stars).reduce((a, b) => a + b, 0);
  const finished = CHAPTERS.filter((_, i) => stars[i]);
  return (
    <main className="screen">
      <div className="bar">
        {process.env.NEXT_PUBLIC_MENU ? <a className="btn home" href="/">🏠 Menu</a> : <span />}
        <h1 className="title">🍔 Warung Monster</h1>
        <span className="row"><span className="total">⭐ {total} / {CHAPTERS.length * 3}</span><SoundButton /></span>
      </div>

      <div className="shop">
        <div className="awning" />
        <div className="decor">{finished.map((c) => <span key={c.title}>{c.decor}</span>)}</div>
        <div className="staff">
          {finished.length === 0 && <span className="muted">Selesaikan chapter untuk mendapat teman warung.</span>}
          {finished.map((c) => (
            <button key={c.friend} className="friend" onClick={() => speak(c.hello)}>
              <Monster look={c.monster} size={66} />
              <span>{c.friend}</span>
            </button>
          ))}
        </div>
      </div>

      {["Musim 1 · Warung Kecil", "Musim 2 · Warung Terkenal"].map((label, season) => (
        <section key={label} className="season">
          <h2 className="map-title">{label}</h2>
      <div className="map">
        {CHAPTERS.slice(season * 10, season * 10 + 10).map((c, j) => {
          const i = season * 10 + j;
          const locked = i > 0 && !stars[i - 1];
          return (
            <button key={c.title} className="card chapter" style={{ background: c.bg }} disabled={locked} onClick={() => onPick(i)}>
              <span className="emoji">{locked ? "🔒" : c.icon}</span>
              <span>{i + 1}. {c.title}</span>
              <span className="stars">{"★".repeat(stars[i] ?? 0)}{"☆".repeat(3 - (stars[i] ?? 0))}</span>
            </button>
          );
        })}
      </div>
        </section>
      ))}

      <section className="book">
        <h2>📒 Buku Kata ({book.length})</h2>
        <div className="row">
          {book.length === 0 && <span className="muted">Kata yang kamu pelajari akan muncul di sini.</span>}
          {book.map((w) => WORDS[w] && (
            <button key={w} className="chip word-chip" onClick={() => speak(WORDS[w].en)}>
              {WORDS[w].pic} <strong>{WORDS[w].en}</strong> <span className="muted">{WORDS[w].id}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
