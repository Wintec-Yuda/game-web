import { LEVELS } from "@/lib/levels";
import type { AlbumEntry } from "@/lib/store";
import SoundButton from "./SoundButton";

interface Props {
  stars: Record<number, number>;
  album: AlbumEntry[];
  onPick: (index: number) => void;
  onAlbum: () => void;
}

export default function Home({ stars, album, onPick, onAlbum }: Props) {
  const total = Object.values(stars).reduce((a, b) => a + b, 0);
  return (
    <main className="screen">
      {process.env.NEXT_PUBLIC_MENU && <a className="btn home" href="/">🏠 Menu</a>}
      <h1 className="title">🧸 Capit Ajaib</h1>
      <p className="total">⭐ {total} / {LEVELS.length * 3}</p>
      <div className="actions">
        <SoundButton />
        <button className="btn" onClick={onAlbum}>📖 Album Boneka ({album.length})</button>
      </div>
      {(["Mudah", "Sedang", "Sulit"] as const).map((difficulty) => (
        <section key={difficulty}>
          <h2>{difficulty}</h2>
          <div className="levels">
            {LEVELS.map((level, i) => {
              if (level.difficulty !== difficulty) return null;
              const open = i === 0 || (stars[i - 1] ?? 0) > 0;
              const got = stars[i] ?? 0;
              return (
                <button key={level.name} className="level" disabled={!open} onClick={() => onPick(i)}>
                  <span className="emoji">{open ? level.emoji : "🔒"}</span>
                  <span>{i + 1}. {level.name}</span>
                  <span className="stars" aria-label={`${got} bintang`}>{"★".repeat(got)}{"☆".repeat(3 - got)}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}
