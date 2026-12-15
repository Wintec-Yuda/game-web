"use client";

import { useState } from "react";
import {
  EYES, HAIRS, HAIR_COLORS, HATS, LABEL, MOUTHS, OUTFITS, OUTFIT_COLORS, PATTERNS, SKINS,
  randomDoll, type Doll,
} from "@/lib/doll";
import { play } from "@/lib/sound";
import { DollSvg } from "./DollArt";
import SoundButton from "./SoundButton";

const TABS = [
  ["wajah", "🙂 Wajah"],
  ["rambut", "💇 Rambut"],
  ["baju", "👗 Baju"],
  ["topi", "🎩 Topi"],
  ["sepatu", "👟 Sepatu"],
] as const;
type Tab = (typeof TABS)[number][0];

const SHOES = ["#27304a", "#ef4444", "#6b3f1f", "#f472b6", "#38bdf8", "#facc15"];

interface Props {
  initial: Doll;
  onSave: (doll: Doll) => void;
  onBack: () => void;
}

function Colors({ list, value, onPick, label }: { list: string[]; value: string; onPick: (c: string) => void; label: string }) {
  return (
    <div className="swatches" role="group" aria-label={label}>
      {list.map((c) => (
        <button key={c} className={`sw${value === c ? " on" : ""}`} style={{ background: c }} aria-label={`${label} ${c}`} aria-pressed={value === c} onClick={() => onPick(c)} />
      ))}
    </div>
  );
}

export default function Builder({ initial, onSave, onBack }: Props) {
  const [doll, setDoll] = useState(initial);
  const [tab, setTab] = useState<Tab>("wajah");
  const set = (patch: Partial<Doll>) => {
    setDoll({ ...doll, ...patch });
    play("pilih");
  };

  /** Deretan pilihan gaya, tiap tombol menampilkan boneka dengan pilihan itu. */
  function Styles<K extends keyof Doll>({ field, options, zoom = "head" }: { field: K; options: readonly Doll[K][]; zoom?: "head" | "full" }) {
    return (
      <div className="styles">
        {options.map((option) => (
          <button
            key={String(option)}
            className={`style${doll[field] === option ? " on" : ""}`}
            aria-pressed={doll[field] === option}
            onClick={() => set({ [field]: option } as Partial<Doll>)}
          >
            <DollSvg doll={{ ...doll, [field]: option }} zoom={zoom} label={LABEL[String(option)]} />
            <span>{LABEL[String(option)]}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <main className="screen">
      <header className="bar">
        <button className="btn" onClick={onBack}>← Kembali</button>
        <strong>Buat Boneka</strong>
        <SoundButton />
      </header>

      <div className="stage">
        <div className="preview"><DollSvg doll={doll} /></div>
        <div className="side">
          <label className="name-field">
            Nama
            <input value={doll.name} maxLength={12} onChange={(e) => setDoll({ ...doll, name: e.target.value })} />
          </label>
          <button className="btn" onClick={() => { setDoll({ ...randomDoll(doll.name), id: doll.id }); play("benar"); }}>🎲 Acak</button>
        </div>
      </div>

      <div className="tabs" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`tab${tab === id ? " on" : ""}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      <section className="options">
        {tab === "wajah" && (
          <>
            <h3>Warna kulit</h3>
            <Colors list={SKINS} value={doll.skin} onPick={(skin) => set({ skin })} label="Kulit" />
            <h3>Mata</h3>
            <Styles field="eyes" options={EYES} />
            <h3>Mulut</h3>
            <Styles field="mouth" options={MOUTHS} />
            <label className="check"><input type="checkbox" checked={doll.glasses} onChange={(e) => set({ glasses: e.target.checked })} /> 👓 Kacamata</label>
          </>
        )}
        {tab === "rambut" && (
          <>
            <h3>Gaya</h3>
            <Styles field="hair" options={HAIRS} />
            <h3>Warna rambut</h3>
            <Colors list={HAIR_COLORS} value={doll.hairColor} onPick={(hairColor) => set({ hairColor })} label="Rambut" />
          </>
        )}
        {tab === "baju" && (
          <>
            <h3>Model</h3>
            <Styles field="outfit" options={OUTFITS} zoom="full" />
            <h3>Warna baju</h3>
            <Colors list={OUTFIT_COLORS} value={doll.outfitColor} onPick={(outfitColor) => set({ outfitColor })} label="Baju" />
            <h3>Corak</h3>
            <Styles field="pattern" options={PATTERNS} zoom="full" />
          </>
        )}
        {tab === "topi" && (
          <>
            <h3>Hiasan kepala</h3>
            <Styles field="hat" options={HATS} />
            {doll.hat !== "none" && (
              <>
                <h3>Warna</h3>
                <Colors list={OUTFIT_COLORS} value={doll.hatColor} onPick={(hatColor) => set({ hatColor })} label="Topi" />
              </>
            )}
          </>
        )}
        {tab === "sepatu" && (
          <>
            <h3>Warna sepatu</h3>
            <Colors list={SHOES} value={doll.shoeColor} onPick={(shoeColor) => set({ shoeColor })} label="Sepatu" />
          </>
        )}
      </section>

      <button className="btn primary big-btn" disabled={!doll.name.trim()} onClick={() => onSave({ ...doll, name: doll.name.trim() })}>
        ✅ Simpan ke Kotak Boneka
      </button>
    </main>
  );
}
