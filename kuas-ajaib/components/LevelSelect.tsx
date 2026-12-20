import { ALL_LEVELS, LEVELS_PER_WORLD, WORLDS } from "@/lib/worlds";
import SoundButton from "./SoundButton";

const MODES = { senter: "🔦 Senter Malam", mandi: "🧽 Mandi Lumpur", kembar: "🪞 Kuas Kembar" };

interface Props {
  done: number[];
  world: number;
  onWorld: (world: number) => void;
  onPick: (index: number) => void;
}

export default function LevelSelect({ done, world, onWorld, onPick }: Props) {
  const offset = world * LEVELS_PER_WORLD;
  const levels = WORLDS[world];
  return (
    <main className="screen">
      {process.env.NEXT_PUBLIC_MENU && (
        <a className="btn home" href="/">🏠 Menu</a>
      )}
      <h1 className="title">🖌️ Kuas Ajaib</h1>
      <p className="total">🐾 {done.length} / {ALL_LEVELS.length} hewan sudah bangun</p>
      <SoundButton />
      <div className="worlds" role="tablist">
        {WORLDS.map((_, w) => {
          const got = done.filter((i) => Math.floor(i / LEVELS_PER_WORLD) === w).length;
          return (
            <button key={w} role="tab" aria-selected={world === w} className={`world${world === w ? " on" : ""}`} onClick={() => onWorld(w)}>
              Level {w + 1} <small>{got}/{LEVELS_PER_WORLD}</small>
            </button>
          );
        })}
      </div>
      {(["Mudah", "Sedang", "Sulit"] as const).map((difficulty) => (
        <section key={difficulty}>
          <h2>{difficulty}{levels.some((l) => l.difficulty === difficulty && l.mode) && ` · ${MODES[levels.find((l) => l.difficulty === difficulty)!.mode!]}`}</h2>
          <div className="levels">
            {levels.map((level, n) => {
              if (level.difficulty !== difficulty) return null;
              const i = offset + n;
              const finished = done.includes(i);
              const open = i === 0 || finished || done.includes(i - 1);
              return (
                <button key={level.name} className="level" disabled={!open} onClick={() => onPick(i)}>
                  <span className="emoji">{!open ? "🔒" : level.mode === "senter" && !finished ? "🔦" : level.emoji}</span>
                  <span>{n + 1}. {level.mode === "senter" && !finished ? "???" : level.name}</span>
                  <span>{finished ? "⭐" : " "}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}
