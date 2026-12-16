import type { Progress } from "@/lib/progress";
import { ALL_LEVELS, LEVELS_PER_WORLD, WORLDS } from "@/lib/worlds";
import SoundButton from "./SoundButton";

interface Props {
  progress: Progress;
  world: number;
  onWorld: (world: number) => void;
  onPick: (index: number) => void;
}

export default function LevelSelect({ progress, world, onWorld, onPick }: Props) {
  const total = Object.values(progress).reduce((sum, n) => sum + n, 0);
  const offset = world * LEVELS_PER_WORLD;
  return (
    <main className="screen">
      {process.env.NEXT_PUBLIC_MENU && (
        <a className="btn home" href="/">🏠 Menu</a>
      )}
      <h1 className="title">🎨 Warna Ceria</h1>
      <p className="total">⭐ {total} / {ALL_LEVELS.length * 3}</p>
      <SoundButton />
      <div className="worlds" role="tablist">
        {WORLDS.map((_, w) => {
          const got = Object.entries(progress)
            .filter(([i]) => Math.floor(Number(i) / LEVELS_PER_WORLD) === w)
            .reduce((sum, [, n]) => sum + n, 0);
          return (
            <button key={w} role="tab" aria-selected={world === w} className={`world${world === w ? " on" : ""}`} onClick={() => onWorld(w)}>
              Level {w + 1} <small>⭐ {got}/{LEVELS_PER_WORLD * 3}</small>
            </button>
          );
        })}
      </div>
      {(["Mudah", "Sedang", "Sulit"] as const).map((difficulty) => (
        <section key={difficulty}>
          <h2>{difficulty}</h2>
          <div className="levels">
            {WORLDS[world].map((level, n) => {
              if (level.difficulty !== difficulty) return null;
              const i = offset + n;
              const open = i === 0 || progress[i - 1] > 0;
              const stars = progress[i] ?? 0;
              return (
                <button key={level.name} className="level" disabled={!open} onClick={() => onPick(i)}>
                  <span className="emoji">{open ? level.emoji : "🔒"}</span>
                  <span>{n + 1}. {level.name}</span>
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
