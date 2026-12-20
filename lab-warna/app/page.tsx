"use client";

import { useEffect, useState } from "react";
import Game from "@/components/Game";
import Game2 from "@/components/Game2";
import LevelSelect from "@/components/LevelSelect";
import { LEVELS } from "@/lib/levels";
import { LEVELS_2 } from "@/lib/levels2";
import { loadProgress, saveProgress, type Progress } from "@/lib/progress";

export default function Page() {
  const [progress, setProgress] = useState<Progress>({});
  const [current, setCurrent] = useState<number | null>(null);

  const [world, setWorld] = useState(0);
  const total = LEVELS.length + LEVELS_2.length;

  useEffect(() => setProgress(loadProgress()), []);

  function finish(index: number, stars: number) {
    const next = { ...progress, [index]: Math.max(stars, progress[index] ?? 0) };
    setProgress(next);
    saveProgress(next);
  }

  if (current === null) return <LevelSelect progress={progress} world={world} onWorld={setWorld} onPick={(i) => { setWorld(i < LEVELS.length ? 0 : 1); setCurrent(i); }} />;

  const shared = {
    hasNext: current + 1 < total,
    onDone: (stars: number) => finish(current, stars),
    onNext: () => setCurrent(current + 1),
    onBack: () => setCurrent(null),
  };
  if (current >= LEVELS.length)
    return <Game2 key={current} level={LEVELS_2[current - LEVELS.length]} number={current - LEVELS.length + 1} {...shared} />;

  return (
    <Game
      key={current}
      level={LEVELS[current]}
      number={current + 1}
      hasNext={current + 1 < total}
      onDone={(stars) => finish(current, stars)}
      onNext={() => setCurrent(current + 1)}
      onBack={() => setCurrent(null)}
    />
  );
}
