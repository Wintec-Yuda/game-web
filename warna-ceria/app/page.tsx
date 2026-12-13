"use client";

import { useEffect, useState } from "react";
import Game from "@/components/Game";
import LevelSelect from "@/components/LevelSelect";
import { LEVELS } from "@/lib/levels";
import { loadProgress, saveProgress, type Progress } from "@/lib/progress";

export default function Page() {
  const [progress, setProgress] = useState<Progress>({});
  const [current, setCurrent] = useState<number | null>(null);

  useEffect(() => setProgress(loadProgress()), []);

  function finish(index: number, stars: number) {
    const next = { ...progress, [index]: Math.max(stars, progress[index] ?? 0) };
    setProgress(next);
    saveProgress(next);
  }

  if (current === null) return <LevelSelect progress={progress} onPick={setCurrent} />;

  return (
    <Game
      key={current}
      level={LEVELS[current]}
      number={current + 1}
      hasNext={current + 1 < LEVELS.length}
      onDone={(stars) => finish(current, stars)}
      onNext={() => setCurrent(current + 1)}
      onBack={() => setCurrent(null)}
    />
  );
}
