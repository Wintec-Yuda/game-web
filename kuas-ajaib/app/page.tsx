"use client";

import { useEffect, useState } from "react";
import Game from "@/components/Game";
import LevelSelect from "@/components/LevelSelect";
import { LEVELS } from "@/lib/levels";
import { loadDone, saveDone } from "@/lib/progress";

export default function Page() {
  const [done, setDone] = useState<number[]>([]);
  const [current, setCurrent] = useState<number | null>(null);

  useEffect(() => setDone(loadDone()), []);

  function finish(index: number) {
    if (done.includes(index)) return;
    const next = [...done, index];
    setDone(next);
    saveDone(next);
  }

  if (current === null) return <LevelSelect done={done} onPick={setCurrent} />;

  return (
    <Game
      key={current}
      level={LEVELS[current]}
      number={current + 1}
      hasNext={current + 1 < LEVELS.length}
      onDone={() => finish(current)}
      onNext={() => setCurrent(current + 1)}
      onBack={() => setCurrent(null)}
    />
  );
}
