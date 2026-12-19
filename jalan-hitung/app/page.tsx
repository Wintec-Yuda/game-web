"use client";

import { useEffect, useState } from "react";
import Home from "@/components/Home";
import Play from "@/components/Play";
import { ALL, LEVELS } from "@/lib/worlds";
import { loadKoleksi, loadRewards, loadStars, saveStars } from "@/lib/store";

export default function Page() {
  const [current, setCurrent] = useState<number | null>(null);
  const [stars, setStars] = useState<Record<number, number>>({});
  const [rewards, setRewards] = useState<number[]>([]);
  const [koleksi, setKoleksi] = useState<string[]>([]);

  const refresh = () => {
    setStars(loadStars());
    setRewards(loadRewards());
    setKoleksi(loadKoleksi());
  };
  useEffect(refresh, []);

  const home = () => {
    refresh();
    setCurrent(null);
  };

  if (current === null) return <Home stars={stars} rewards={rewards} koleksi={koleksi} onPick={setCurrent} />;
  const { world, index } = ALL[current];
  return (
    <Play
      key={current}
      world={world}
      level={LEVELS[world][index]}
      number={index + 1}
      hasNext={current + 1 < ALL.length}
      onFinish={(count) => {
        const next = { ...loadStars(), [current]: Math.max(count, loadStars()[current] ?? 0) };
        saveStars(next);
        setStars(next);
      }}
      onNext={() => {
        refresh();
        setCurrent(current + 1);
      }}
      onBack={home}
    />
  );
}
