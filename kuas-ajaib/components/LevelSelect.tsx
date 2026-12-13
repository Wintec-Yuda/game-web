import { LEVELS } from "@/lib/levels";
import SoundButton from "./SoundButton";

interface Props {
  done: number[];
  onPick: (index: number) => void;
}

export default function LevelSelect({ done, onPick }: Props) {
  return (
    <main className="screen">
      {process.env.NEXT_PUBLIC_MENU && (
        <a className="btn home" href="/">🏠 Menu</a>
      )}
      <h1 className="title">🖌️ Kuas Ajaib</h1>
      <p className="total">🐾 {done.length} / {LEVELS.length} hewan sudah bangun</p>
      <SoundButton />
      {(["Mudah", "Sedang", "Sulit"] as const).map((difficulty) => (
        <section key={difficulty}>
          <h2>{difficulty}</h2>
          <div className="levels">
            {LEVELS.map((level, i) => {
              if (level.difficulty !== difficulty) return null;
              const finished = done.includes(i);
              const open = i === 0 || finished || done.includes(i - 1);
              return (
                <button key={level.name} className="level" disabled={!open} onClick={() => onPick(i)}>
                  <span className="emoji">{open ? level.emoji : "🔒"}</span>
                  <span>{i + 1}. {level.name}</span>
                  <span>{finished ? "⭐" : " "}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}
