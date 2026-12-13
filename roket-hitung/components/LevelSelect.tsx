import { LEVELS } from "@/lib/levels";
import type { Progress } from "@/lib/progress";
import SoundButton from "./SoundButton";

interface Props {
  progress: Progress;
  onPick: (index: number) => void;
}

export default function LevelSelect({ progress, onPick }: Props) {
  const total = Object.values(progress).reduce((sum, n) => sum + n, 0);
  return (
    <main className="screen">
      {process.env.NEXT_PUBLIC_MENU && (
        <a className="btn home" href="/">🏠 Menu</a>
      )}
      <h1 className="title">🚀 Roket Hitung</h1>
      <p className="total">⭐ {total} / {LEVELS.length * 3}</p>
      <SoundButton />
      {(["Mudah", "Sedang", "Sulit"] as const).map((difficulty) => (
        <section key={difficulty}>
          <h2>{difficulty}</h2>
          <div className="levels">
            {LEVELS.map((level, i) => {
              if (level.difficulty !== difficulty) return null;
              const open = i === 0 || progress[i - 1] > 0;
              const stars = progress[i] ?? 0;
              return (
                <button key={level.name} className="level" disabled={!open} onClick={() => onPick(i)}>
                  <span className="emoji">{open ? level.emoji : "🔒"}</span>
                  <span>{i + 1}. {level.name}</span>
                  <span className="stars" aria-label={`${stars} bintang`}>
                    {"★".repeat(stars)}{"☆".repeat(3 - stars)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}
