"use client";

import { useEffect, useState } from "react";
import Home from "@/components/Home";
import Play from "@/components/Play";
import { loadRecord, loadStars, type Stars } from "@/lib/store";
import { LEVELS, STEPS } from "@/lib/zones";

export default function Page() {
  const [view, setView] = useState<{ stage: number | null } | null>(null);
  const [level, setLevel] = useState(0);
  const [stars, setStars] = useState<Stars>({});
  const [record, setRecord] = useState(0);

  const open = (stage: number | null) => {
    if (stage !== null) setLevel(LEVELS.findIndex((l) => l.zones.includes(Math.floor(stage / STEPS))));
    setView({ stage });
  };
  const home = () => {
    setStars(loadStars());
    setRecord(loadRecord());
    setView(null);
  };
  useEffect(home, []);

  if (!view) return <Home stars={stars} record={record} level={level} onLevel={setLevel} onPick={open} />;
  const { stage } = view;
  return <Play key={stage ?? "tantangan"} stage={stage} onBack={home} onNext={stage !== null && stage + 1 < 6 * STEPS ? () => open(stage + 1) : undefined} />;
}
