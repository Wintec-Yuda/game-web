import { LEVELS } from "@/lib/levels";
import { LEVELS_2, MODES } from "@/lib/levels2";
import type { Progress } from "@/lib/progress";
import SoundButton from "./SoundButton";

interface Props {
  progress: Progress;
  world: number;
  onWorld: (world: number) => void;
  onPick: (index: number) => void;
}

export default function LevelSelect({ progress, world, onWorld, onPick }: Props) {
  const total = Object.values(progress).reduce((sum, n) => sum + n, 0);
  return (
    <main className="screen">
      {process.env.NEXT_PUBLIC_MENU && (
        <a className="btn home" href="/">🏠 Menu</a>
      )}
      <h1 className="title">🧪 Lab Warna</h1>
      <p className="total">⭐ {total} / {(LEVELS.length + LEVELS_2.length) * 3}</p>
      <SoundButton />
      <div className="worlds" role="tablist">
        {["Level 1 · Mewarnai", "Level 2 · Petualangan"].map((label, w) => (
          <button key={label} role="tab" aria-selected={world === w} className={`world${world === w ? " on" : ""}`} onClick={() => onWorld(w)}>
            {label}
          </button>
        ))}
      </div>
      {(["Mudah", "Sedang", "Sulit"] as const).map((difficulty) => (
        <section key={difficulty}>
          <h2>{difficulty}{world === 1 && ` · ${MODES[LEVELS_2.find((l) => l.difficulty === difficulty)!.mode]}`}</h2>
          <div className="levels">
            {(world === 0 ? LEVELS : LEVELS_2).map((level, n) => {
              if (level.difficulty !== difficulty) return null;
              const i = world === 0 ? n : LEVELS.length + n;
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
