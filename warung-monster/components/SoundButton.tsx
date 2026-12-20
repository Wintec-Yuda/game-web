"use client";

import { useEffect, useState } from "react";
import { isMuted, setMuted } from "@/lib/sound";

/** Hanya mematikan efek suara; ucapan bahasa Inggris tetap berbunyi. */
export default function SoundButton() {
  const [muted, set] = useState(false);
  useEffect(() => set(isMuted()), []);
  return (
    <button className="btn" aria-label={muted ? "Nyalakan efek suara" : "Matikan efek suara"} onClick={() => { setMuted(!muted); set(!muted); }}>
      {muted ? "🔇" : "🎵"}
    </button>
  );
}
