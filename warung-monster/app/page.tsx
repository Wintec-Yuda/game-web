"use client";

import { useEffect, useState } from "react";
import Home from "@/components/Home";
import Play from "@/components/Play";
import { CHAPTERS } from "@/lib/chapters";
import { loadBook, loadStars } from "@/lib/store";

export default function Page() {
  const [current, setCurrent] = useState<number | null>(null);
  const [stars, setStars] = useState<Record<number, number>>({});
  const [book, setBook] = useState<string[]>([]);

  const refresh = () => {
    setStars(loadStars());
    setBook(loadBook());
  };
  useEffect(refresh, []);

  if (current === null) return <Home stars={stars} book={book} onPick={setCurrent} />;
  return (
    <Play
      key={current}
      chapter={CHAPTERS[current]}
      number={current + 1}
      onBack={() => { refresh(); setCurrent(null); }}
      onNext={current + 1 < CHAPTERS.length ? () => setCurrent(current + 1) : undefined}
    />
  );
}
