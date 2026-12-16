"use client";

import { useEffect, useState } from "react";
import Album from "@/components/Album";
import Home from "@/components/Home";
import Machine from "@/components/Machine";
import { LEVELS } from "@/lib/levels";
import { loadAlbum, loadStars, saveStars, type AlbumEntry } from "@/lib/store";

type View = { name: "home" } | { name: "album" } | { name: "play"; level: number };

export default function Page() {
  const [view, setView] = useState<View>({ name: "home" });
  const [stars, setStars] = useState<Record<number, number>>({});
  const [album, setAlbum] = useState<AlbumEntry[]>([]);
  const [round, setRound] = useState(0);

  const refresh = () => {
    setStars(loadStars());
    setAlbum(loadAlbum());
  };
  useEffect(refresh, []);

  useEffect(() => {
    const retry = () => setRound((n) => n + 1);
    window.addEventListener("capit-retry", retry);
    return () => window.removeEventListener("capit-retry", retry);
  }, []);

  const home = () => {
    refresh();
    setView({ name: "home" });
  };

  function finish(index: number, count: number) {
    const next = { ...loadStars(), [index]: Math.max(count, loadStars()[index] ?? 0) };
    saveStars(next);
    setStars(next);
  }

  if (view.name === "album") return <Album album={album} onBack={home} />;
  if (view.name === "play") {
    const index = view.level;
    return (
      <Machine
        key={`${index}-${round}`}
        level={LEVELS[index]}
        number={(index % 9) + 1}
        hasNext={index + 1 < LEVELS.length}
        onFinish={(count) => finish(index, count)}
        onNext={() => {
          refresh();
          setView({ name: "play", level: index + 1 });
        }}
        onBack={home}
      />
    );
  }
  return <Home stars={stars} album={album} onPick={(i) => setView({ name: "play", level: i })} onAlbum={() => { refresh(); setView({ name: "album" }); }} />;
}
