"use client";

import { useEffect, useState } from "react";
import Game from "@/components/Game";
import LevelSelect from "@/components/LevelSelect";
import { ALL_LEVELS, LEVELS_PER_WORLD } from "@/lib/worlds";
import { loadProgress, saveProgress, type Progress } from "@/lib/progress";

export default function Page() {
  const [progress, setProgress] = useState<Progress>({});
  const [current, setCurrent] = useState<number | null>(null);
  const [world, setWorld] = useState(0);

  useEffect(() => setProgress(loadProgress()), []);

  function finish(index: number, stars: number) {
    const next = { ...progress, [index]: Math.max(stars, progress[index] ?? 0) };
    setProgress(next);
    saveProgress(next);
  }

  if (current === null) {
    return (
      <LevelSelect
        progress={progress}
        world={world}
        onWorld={setWorld}
        onPick={(i) => {
          setWorld(Math.floor(i / LEVELS_PER_WORLD));
          setCurrent(i);
        }}
      />
    );
  }

  return (
    <Game
      key={current}
      level={ALL_LEVELS[current]}
      number={(current % LEVELS_PER_WORLD) + 1}
      hasNext={current + 1 < ALL_LEVELS.length}
      onDone={(stars) => finish(current, stars)}
      onNext={() => setCurrent(current + 1)}
      onBack={() => setCurrent(null)}
    />
  );
}
