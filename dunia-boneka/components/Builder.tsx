"use client";

import { useState } from "react";
import {
  BACKS, BROWS, COLORS, EYES, FACES, GLASSES, HAIRS, HAIR_COLORS, HATS, LABEL, MOUTHS, NECKS,
  OUTFITS, OUTFITS_FOR, PATTERNS, SHOES, SHOE_COLORS, SKINS, randomDoll, type Doll, type Gender,
} from "@/lib/doll";
import { play } from "@/lib/sound";
import { DollSvg } from "./DollArt";
import SoundButton from "./SoundButton";

const TABS = [
  ["wajah", "🙂 Wajah"],
  ["rambut", "💇 Rambut"],
  ["baju", "👗 Baju"],
  ["topi", "🎩 Topi"],
  ["aksesori", "🎀 Aksesori"],
  ["sepatu", "👟 Sepatu"],
] as const;
type Tab = (typeof TABS)[number][0];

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

  /** Deretan pilihan; tiap tombol menampilkan boneka dengan pilihan itu. */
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
            <DollSvg doll={{ ...doll, ...(field === "hair" ? { hat: "none" as const } : {}), [field]: option }} zoom={zoom} label={LABEL[String(option)]} />
            <span>{LABEL[String(option)]}</span>
          </button>
        ))}
      </div>
    );
  }

  const outfits = [...OUTFITS_FOR[doll.gender], ...OUTFITS.filter((o) => !OUTFITS_FOR[doll.gender].includes(o))];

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
          <div className="genders" role="group" aria-label="Jenis boneka">
            {(["perempuan", "laki"] as Gender[]).map((g) => (
              <button key={g} className={`gender${doll.gender === g ? " on" : ""}`} aria-pressed={doll.gender === g} onClick={() => { setDoll(randomDoll(g, doll.name)); setDoll((d) => ({ ...d, id: doll.id })); play("benar"); }}>
                {g === "perempuan" ? "👧" : "👦"} {LABEL[g]}
              </button>
            ))}
          </div>
          <label className="name-field">
            Nama
            <input value={doll.name} maxLength={12} onChange={(e) => setDoll({ ...doll, name: e.target.value })} />
          </label>
          <button className="btn" onClick={() => { setDoll({ ...randomDoll(doll.gender, doll.name), id: doll.id }); play("benar"); }}>🎲 Acak</button>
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
            <h3>Alis</h3>
            <Styles field="brows" options={BROWS} />
            <h3>Mulut</h3>
            <Styles field="mouth" options={MOUTHS} />
            <h3>Hiasan wajah</h3>
            <Styles field="face" options={FACES} />
            <h3>Kacamata</h3>
            <Styles field="glasses" options={GLASSES} />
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
            <Styles field="outfit" options={outfits} zoom="full" />
            <h3>Warna baju</h3>
            <Colors list={COLORS} value={doll.outfitColor} onPick={(outfitColor) => set({ outfitColor })} label="Baju" />
            <h3>Warna rok, celana, atau kaos dalam</h3>
            <Colors list={COLORS} value={doll.bottomColor} onPick={(bottomColor) => set({ bottomColor })} label="Warna kedua" />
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
                <Colors list={COLORS} value={doll.hatColor} onPick={(hatColor) => set({ hatColor })} label="Topi" />
              </>
            )}
          </>
        )}
        {tab === "aksesori" && (
          <>
            <h3>Leher</h3>
            <Styles field="neck" options={NECKS} zoom="full" />
            <h3>Punggung</h3>
            <Styles field="back" options={BACKS} zoom="full" />
            <h3>Warna aksesori</h3>
            <Colors list={COLORS} value={doll.accentColor} onPick={(accentColor) => set({ accentColor })} label="Aksesori" />
          </>
        )}
        {tab === "sepatu" && (
          <>
            <h3>Model</h3>
            <Styles field="shoes" options={SHOES} zoom="full" />
            <h3>Warna sepatu</h3>
            <Colors list={SHOE_COLORS} value={doll.shoeColor} onPick={(shoeColor) => set({ shoeColor })} label="Sepatu" />
          </>
        )}
      </section>

      <button className="btn primary big-btn" disabled={!doll.name.trim()} onClick={() => onSave({ ...doll, name: doll.name.trim() })}>
        ✅ Simpan ke Kotak Boneka
      </button>
    </main>
  );
}
