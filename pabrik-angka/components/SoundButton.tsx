"use client";

import { useEffect, useState } from "react";
import { isMuted, play, setMuted } from "@/lib/sound";

export default function SoundButton() {
  const [muted, setState] = useState(false);
  useEffect(() => setState(isMuted()), []);

  function toggle() {
    setMuted(!muted);
    setState(!muted);
    if (muted) play("pilih");
  }

  return (
    <button className="btn" onClick={toggle} aria-label={muted ? "Nyalakan suara" : "Matikan suara"}>
      {muted ? "🔇" : "🔊"}
    </button>
  );
}
