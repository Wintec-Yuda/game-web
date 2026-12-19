"use client";

import { useEffect, useState } from "react";
import Home from "@/components/Home";
import MazeGame from "@/components/Maze";
import Play from "@/components/Play";
import { ALL, LEVELS } from "@/lib/worlds";
import { loadKoleksi, loadRewards, loadStars, saveStars } from "@/lib/store";

export default function Page() {
  const [current, setCurrent] = useState<{ set: 1 | 2; index: number } | null>(null);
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

  if (current === null) return <Home stars={stars} rewards={rewards} koleksi={koleksi} onPick={(set, index) => setCurrent({ set, index })} />;
  const { set, index } = current;
  const world = Math.floor(index / 3);
  const inWorld = index % 3;
  const global = (set === 1 ? 0 : 9) + index;
  const hasNext = index + 1 < ALL.length;
  const finish = (count: number) => {
    const next = { ...loadStars(), [global]: Math.max(count, loadStars()[global] ?? 0) };
    saveStars(next);
    setStars(next);
  };
  const next = () => {
    refresh();
    setCurrent({ set, index: index + 1 });
  };
  if (set === 2)
    return <MazeGame key={`m${index}`} world={world} index={inWorld} global={global} hasNext={hasNext} onFinish={finish} onNext={next} onBack={home} />;
  return (
    <Play
      key={`p${index}`}
      world={world}
      level={LEVELS[world][inWorld]}
      number={inWorld + 1}
      hasNext={hasNext}
      onFinish={finish}
      onNext={next}
      onBack={home}
    />
  );
}
