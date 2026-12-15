"use client";

import { useEffect, useState } from "react";
import Builder from "@/components/Builder";
import Home from "@/components/Home";
import Room from "@/components/Room";
import { randomDoll, type Doll } from "@/lib/doll";
import type { RoomId } from "@/lib/items";
import { MISSIONS } from "@/lib/missions";
import { loadDolls, loadStars, saveDolls, saveStars } from "@/lib/store";

type View =
  | { name: "home" }
  | { name: "builder"; doll: Doll }
  | { name: "room"; room: RoomId; mission: number | null };

export default function Page() {
  const [view, setView] = useState<View>({ name: "home" });
  const [dolls, setDolls] = useState<Doll[]>([]);
  const [stars, setStars] = useState<Record<number, number>>({});

  useEffect(() => {
    setDolls(loadDolls());
    setStars(loadStars());
  }, []);

  const home = () => setView({ name: "home" });

  function saveDoll(doll: Doll) {
    const next = dolls.some((d) => d.id === doll.id) ? dolls.map((d) => (d.id === doll.id ? doll : d)) : [...dolls, doll];
    setDolls(next);
    saveDolls(next);
    home();
  }

  function deleteDoll(doll: Doll) {
    const next = dolls.filter((d) => d.id !== doll.id);
    setDolls(next);
    saveDolls(next);
  }

  function finish(index: number, count: number) {
    const next = { ...stars, [index]: Math.max(count, stars[index] ?? 0) };
    setStars(next);
    saveStars(next);
    home();
  }

  switch (view.name) {
    case "builder":
      return <Builder initial={view.doll} onSave={saveDoll} onBack={home} />;
    case "room": {
      const mission = view.mission === null ? null : MISSIONS[view.mission];
      return (
        <Room
          key={`${view.room}-${view.mission}`}
          room={view.room}
          mission={mission}
          dolls={dolls}
          onBack={home}
          onFinish={(count) => finish(view.mission!, count)}
        />
      );
    }
    default:
      return (
        <Home
          dolls={dolls}
          stars={stars}
          onNewDoll={() => setView({ name: "builder", doll: randomDoll() })}
          onEditDoll={(doll) => setView({ name: "builder", doll })}
          onDeleteDoll={deleteDoll}
          onFree={(room) => setView({ name: "room", room, mission: null })}
          onMission={(i) => setView({ name: "room", room: MISSIONS[i].room, mission: i })}
        />
      );
  }
}
