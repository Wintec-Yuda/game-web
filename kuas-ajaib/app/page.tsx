"use client";

import { useEffect, useState } from "react";
import Game from "@/components/Game";
import LevelSelect from "@/components/LevelSelect";
import { ALL_LEVELS, LEVELS_PER_WORLD } from "@/lib/worlds";
import { loadDone, saveDone } from "@/lib/progress";

export default function Page() {
  const [done, setDone] = useState<number[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const [world, setWorld] = useState(0);

  useEffect(() => setDone(loadDone()), []);

  function finish(index: number) {
    if (done.includes(index)) return;
    const next = [...done, index];
    setDone(next);
    saveDone(next);
  }

  if (current === null) {
    return <LevelSelect done={done} world={world} onWorld={setWorld} onPick={(i) => { setWorld(Math.floor(i / LEVELS_PER_WORLD)); setCurrent(i); }} />;
  }

  return (
    <Game
      key={current}
      level={ALL_LEVELS[current]}
      number={(current % LEVELS_PER_WORLD) + 1}
      hasNext={current + 1 < ALL_LEVELS.length}
      onDone={() => finish(current)}
      onNext={() => setCurrent(current + 1)}
      onBack={() => setCurrent(null)}
    />
  );
}
