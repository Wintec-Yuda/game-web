"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Doll } from "@/lib/doll";
import {
  DEFS, INGREDIENTS, RACK, ROOM_NAME, isIngredient, mixColors,
  type Ingredient, type Item, type ItemState, type Kind, type RackEntry, type RoomId,
} from "@/lib/items";
import { check, emptyStats, starsFor, type Mission, type Stats } from "@/lib/missions";
import { play, startMusic, stopMusic } from "@/lib/sound";
import type { Anim } from "./DollArt";
import { DollSvg } from "./DollArt";
import SoundButton from "./SoundButton";

const W = 400;
const H = 300;
const MIN_SCALE = 0.5;
const MAX_SCALE = 2.2;

interface Props {
  room: RoomId;
  mission: Mission | null;
  dolls: Doll[];
  onBack: () => void;
  onFinish: (stars: number) => void;
}

function Background({ room }: { room: RoomId }) {
  if (room === "pesta") {
    return (
      <g>
        <rect width={W} height={205} fill="#fbcfe8" />
        {Array.from({ length: 5 }, (_, i) => <rect key={i} x={i * 80 + 40} width={40} height={205} fill="#fce7f3" />)}
        {[[40, 40], [120, 90], [210, 30], [290, 80], [360, 40], [70, 150], [330, 150]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={4} fill="#fde047" opacity={0.7} />
        ))}
        <rect y={205} width={W} height={95} fill="#e7c39a" />
        {[225, 250, 275].map((y) => <path key={y} d={`M0 ${y}H${W}`} stroke="#d19a66" strokeWidth={2} />)}
        <rect y={200} width={W} height={8} fill="#d19a66" />
      </g>
    );
  }
  return (
    <g>
      <rect width={W} height={205} fill="#dbeafe" />
      {Array.from({ length: 10 }, (_, i) => <path key={`v${i}`} d={`M${i * 40} 0V205`} stroke="#fff" strokeWidth={2} />)}
      {Array.from({ length: 6 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * 40}H${W}`} stroke="#fff" strokeWidth={2} />)}
      <rect x={290} y={30} width={80} height={64} rx={4} fill="#bae6fd" stroke="#27304a" strokeWidth={3} />
      <path d="M330 30v64M290 62h80" stroke="#27304a" strokeWidth={3} />
      {Array.from({ length: 10 }, (_, c) =>
        Array.from({ length: 3 }, (_, r) => (
          <rect key={`${c}${r}`} x={c * 40} y={205 + r * 32} width={40} height={32} fill={(c + r) % 2 ? "#fde68a" : "#fef3c7"} />
        )),
      )}
      <rect y={200} width={W} height={8} fill="#94a3b8" />
    </g>
  );
}

const nameOf = (kinds: Kind[]) => {
  const names = [...new Set(kinds)].filter(isIngredient);
  const veg = names.filter((k) => INGREDIENTS[k].veg);
  if (veg.length === names.length) {
    return veg.length === 1 ? `Sup ${INGREDIENTS[veg[0]].name}` : "Sup Sayur";
  }
  if (!veg.length) {
    return names.length === 1 ? `Jus ${INGREDIENTS[names[0]].name}` : "Salad Buah";
  }
  return "Salad Campur";
};

export default function Room({ room, mission, dolls, onBack, onFinish }: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [stats, setStats] = useState<Stats>(emptyStats);
  const [tab, setTab] = useState<"boneka" | "alat">(dolls.length ? "boneka" : "alat");
  const [msg, setMsg] = useState(mission?.story ?? "Ayo menata! Ketuk barang di rak untuk menaruhnya.");
  const [done, setDone] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const nextId = useRef(1);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const drag = useRef<{ id: number; dx: number; dy: number; moved: boolean; sx: number; sy: number } | null>(null);

  const results = useMemo(() => (mission ? check(mission, items, stats) : []), [mission, items, stats]);
  const complete = results.length > 0 && results.every((r) => r.ok);
  const current = items.find((i) => i.id === selected) ?? null;

  useEffect(() => {
    if (complete && !done) {
      setDone(true);
      setMsg("🎉 Misi selesai! Boleh terus menata, atau tekan Selesai.");
      play("menang");
    }
  }, [complete, done]);

  const musicOn = items.some((i) => i.kind === "speaker" && i.state.on);
  useEffect(() => {
    if (musicOn) startMusic();
    else stopMusic();
  }, [musicOn]);
  useEffect(() => stopMusic, []);

  const patch = (id: number, change: Partial<Item> | ((item: Item) => Partial<Item>)) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...(typeof change === "function" ? change(i) : change) } : i)));
  const patchState = (id: number, state: ItemState) => patch(id, (i) => ({ state: { ...i.state, ...state } }));
  const later = (ms: number, fn: () => void) => window.setTimeout(fn, ms);

  function clamp(item: Item, x: number, y: number) {
    const def = DEFS[item.kind];
    const hw = (def.w * item.scale) / 2;
    return {
      x: Math.min(Math.max(x, Math.min(hw, W / 2)), Math.max(W - hw, W / 2)),
      y: Math.min(Math.max(y, Math.min(def.h * item.scale, H)), H - 2),
    };
  }

  function add(entry: RackEntry, doll?: Doll) {
    const def = DEFS[entry.kind];
    const x = 200 + (Math.random() - 0.5) * 140;
    const y = def.wall ? (entry.kind === "bendera" ? 56 : 100) : 250 + (Math.random() - 0.5) * 36;
    const item: Item = {
      id: nextId.current++, kind: entry.kind, variant: entry.variant, x, y,
      scale: def.start ?? 1, rot: 0, state: {}, doll,
    };
    const spot = clamp(item, x, y);
    setItems((prev) => [...prev, { ...item, ...spot }]);
    setSelected(item.id);
    play("pilih");
  }

  function remove(id: number) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setSelected(null);
  }

  function animate(id: number, anim: Anim, ms = 1800) {
    patchState(id, { anim });
    later(ms, () => patchState(id, { anim: "idle" }));
  }

  function cook(kompor: Item) {
    const pot = (kompor.state.pot ?? []).filter(isIngredient);
    if (kompor.state.cooking) return;
    if (!pot.length) {
      setMsg("Panci masih kosong. Seret sayur atau buah ke kompor dulu!");
      play("salah");
      return;
    }
    patchState(kompor.id, { cooking: true });
    setMsg("Sedang memasak… sabar, ya!");
    play("masak");
    later(2200, () => {
      const latest = itemsRef.current.find((i) => i.id === kompor.id);
      if (!latest) return;
      const name = nameOf(pot);
      const soup = mixColors(pot.map((p) => INGREDIENTS[p].color));
      const spot = clamp({ ...latest, kind: "hidangan", scale: 1 }, latest.x + (latest.x < 260 ? 85 : -85) * latest.scale, latest.y);
      setItems((prev) => [
        ...prev.map((i) => (i.id === kompor.id ? { ...i, state: { ...i.state, cooking: false, pot: [] } } : i)),
        { id: nextId.current++, kind: "hidangan", x: spot.x, y: spot.y, scale: 1, rot: 0, state: { soup }, doll: undefined, variant: name },
      ]);
      setStats((s) => ({
        ...s,
        cooked: s.cooked.includes(name) ? s.cooked : [...s.cooked, name],
        dishVeg: Math.max(s.dishVeg, new Set(pot.filter((p) => INGREDIENTS[p].veg)).size),
      }));
      setMsg(`${name} sudah matang! Ketuk hidangannya untuk disantap.`);
      play("warnaSelesai");
    });
  }

  function eat(dish: Item) {
    const dolls = itemsRef.current.filter((i) => i.kind === "doll");
    if (!dolls.length) {
      setMsg("Taruh boneka dulu supaya ada yang makan.");
      play("salah");
      return;
    }
    const nearest = dolls.reduce((a, b) => (Math.hypot(a.x - dish.x, a.y - dish.y) < Math.hypot(b.x - dish.x, b.y - dish.y) ? a : b));
    remove(dish.id);
    animate(nearest.id, "happy");
    setStats((s) => ({ ...s, eaten: s.eaten + 1 }));
    setMsg(`${nearest.doll?.name ?? "Boneka"} makan ${dish.variant ?? "hidangan"}. Nyam nyam!`);
    play("benar");
  }

  function tap(item: Item) {
    switch (item.kind) {
      case "doll":
        animate(item.id, "jump", 700);
        play("loncat");
        break;
      case "balon":
        patchState(item.id, { bump: true });
        later(600, () => patchState(item.id, { bump: false }));
        play("benar");
        break;
      case "kue":
        if (item.state.lit) {
          patchState(item.id, { lit: false, blown: true });
          setStats((s) => ({ ...s, blown: s.blown + 1 }));
          setMsg("Fuuh! Lilinnya padam. Selamat ulang tahun!");
          play("tiup");
        } else {
          patchState(item.id, { lit: true, blown: false });
          setMsg("Lilinnya menyala! Ketuk lagi untuk meniupnya.");
          play("pilih");
        }
        break;
      case "speaker":
        patchState(item.id, { on: !item.state.on });
        if (!item.state.on) setStats((s) => ({ ...s, music: s.music + 1 }));
        break;
      case "kulkas":
        patchState(item.id, { open: !item.state.open });
        play("pilih");
        break;
      case "kompor":
        cook(item);
        break;
      case "hidangan":
        eat(item);
        break;
    }
  }

  /** Bahan yang dilepas di atas kompor masuk ke panci. */
  function drop(item: Item) {
    if (!isIngredient(item.kind)) return;
    const stove = itemsRef.current.find(
      (i) => i.kind === "kompor" && !i.state.cooking && Math.abs(i.x - item.x) < 60 * i.scale && Math.abs(i.y - 60 * i.scale - item.y) < 70 * i.scale,
    );
    if (!stove) return;
    if ((stove.state.pot ?? []).length >= 3) {
      setMsg("Pancinya sudah penuh! Masak dulu dengan mengetuk kompor.");
      play("salah");
      return;
    }
    patchState(stove.id, { pot: [...(stove.state.pot ?? []), item.kind] });
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setMsg(`${INGREDIENTS[item.kind as Ingredient].name} masuk ke panci. Ketuk kompor untuk memasak!`);
    play("benar");
  }

  function point(e: React.PointerEvent) {
    const p = svg.current!.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    return p.matrixTransform(svg.current!.getScreenCTM()!.inverse());
  }

  function down(e: React.PointerEvent) {
    const el = (e.target as Element).closest("[data-id]");
    if (!el) {
      setSelected(null);
      return;
    }
    const id = Number(el.getAttribute("data-id"));
    const item = items.find((i) => i.id === id)!;
    const p = point(e);
    setSelected(id);
    drag.current = { id, dx: item.x - p.x, dy: item.y - p.y, moved: false, sx: p.x, sy: p.y };
    svg.current!.setPointerCapture(e.pointerId);
  }

  function move(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const p = point(e);
    if (!d.moved && Math.hypot(p.x - d.sx, p.y - d.sy) < 5) return;
    d.moved = true;
    const item = itemsRef.current.find((i) => i.id === d.id);
    if (item) patch(d.id, clamp(item, p.x + d.dx, p.y + d.dy));
  }

  function up() {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const item = itemsRef.current.find((i) => i.id === d.id);
    if (!item) return;
    if (d.moved) drop(item);
    else tap(item);
  }

  function resize(factor: number) {
    if (!current) return;
    const scale = Math.min(Math.max(current.scale * factor, MIN_SCALE), MAX_SCALE);
    patch(current.id, { scale, ...clamp({ ...current, scale }, current.x, current.y) });
  }

  function save() {
    const copy = svg.current!.cloneNode(true) as SVGSVGElement;
    copy.querySelectorAll("[data-ui]").forEach((n) => n.remove());
    copy.setAttribute("width", "1200");
    copy.setAttribute("height", "900");
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 900;
      canvas.getContext("2d")!.drawImage(image, 0, 0);
      const link = document.createElement("a");
      link.download = `dunia-boneka-${room}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  }

  const sorted = [...items].sort((a, b) => {
    const da = DEFS[a.kind];
    const db = DEFS[b.kind];
    return Number(!!db.wall) - Number(!!da.wall) || a.y + (da.sortOffset ?? 0) * a.scale - (b.y + (db.sortOffset ?? 0) * b.scale);
  });

  return (
    <main className="screen room-screen">
      <header className="bar">
        <button className="btn" onClick={() => { stopMusic(); onBack(); }}>← Menu</button>
        <strong>{mission ? mission.name : ROOM_NAME[room]}</strong>
        <SoundButton />
      </header>

      {mission && (
        <ul className="goals" aria-label="Tugas misi">
          {results.map((r) => (
            <li key={r.key} className={r.ok ? "ok" : undefined}>
              {r.ok ? "✅" : "⬜"} {r.label} {r.n > 1 ? `${Math.min(r.have, r.n)}/${r.n}` : ""}
            </li>
          ))}
        </ul>
      )}
      <p className="msg" aria-live="polite">{msg}</p>

      <svg
        ref={svg}
        className="room"
        viewBox={`0 0 ${W} ${H}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        role="img"
        aria-label={`${ROOM_NAME[room]} dengan ${items.length} barang`}
      >
        <Background room={room} />
        {sorted.map((item) => {
          const def = DEFS[item.kind];
          return (
            <g
              key={item.id}
              data-id={item.id}
              transform={`translate(${item.x} ${item.y - (def.h * item.scale) / 2}) rotate(${item.rot}) scale(${item.scale}) translate(${-def.w / 2} ${-def.h / 2})`}
              className="item"
            >
              {def.render({ variant: item.variant, state: item.state, doll: item.doll })}
              <rect x={-2} y={-2} width={def.w + 4} height={def.h + 4} fill="transparent" />
              {item.id === selected && (
                <rect data-ui x={-6} y={-6} width={def.w + 12} height={def.h + 12} rx={8} fill="none" stroke="#6366f1" strokeWidth={2.5 / item.scale} strokeDasharray="6 4" />
              )}
            </g>
          );
        })}
      </svg>

      {current ? (
        <div className="tools" role="toolbar" aria-label={`Atur ${current.doll?.name ?? DEFS[current.kind].name}`}>
          <strong>{current.doll?.name ?? DEFS[current.kind].name}</strong>
          <button className="btn small" onClick={() => resize(0.85)}>➖ Kecil</button>
          <button className="btn small" onClick={() => resize(1.18)}>➕ Besar</button>
          <button className="btn small" onClick={() => patch(current.id, { rot: (current.rot + 15) % 360 })}>🔄 Putar</button>
          {current.kind === "doll" && (
            <>
              <button className="btn small" onClick={() => { animate(current.id, "jump", 800); play("loncat"); }}>🦘 Lompat</button>
              <button className="btn small" onClick={() => { animate(current.id, "dance", 3000); play("benar"); }}>💃 Menari</button>
              <button className="btn small" onClick={() => { animate(current.id, "wave", 2400); play("pilih"); }}>👋 Lambai</button>
            </>
          )}
          <button className="btn small danger" onClick={() => remove(current.id)}>🗑️ Hapus</button>
        </div>
      ) : (
        <p className="hint">Ketuk barang untuk memilih, seret untuk memindah.</p>
      )}

      {done && mission && (
        <div className="actions">
          <button className="btn primary" onClick={() => onFinish(starsFor(mission, items.length))}>Selesai ➜</button>
        </div>
      )}

      <section className="rack">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === "boneka"} className={`tab${tab === "boneka" ? " on" : ""}`} onClick={() => setTab("boneka")}>🧍 Boneka</button>
          <button role="tab" aria-selected={tab === "alat"} className={`tab${tab === "alat" ? " on" : ""}`} onClick={() => setTab("alat")}>🧰 Alat</button>
          <button className="btn small" onClick={save}>💾 Simpan</button>
        </div>
        <div className="shelf">
          {tab === "boneka"
            ? dolls.map((doll) => (
                <button key={doll.id} className="thing" onClick={() => add({ kind: "doll" }, doll)} aria-label={`Taruh ${doll.name}`}>
                  <DollSvg doll={doll} />
                  <span>{doll.name}</span>
                </button>
              ))
            : RACK[room].map((entry, i) => {
                const def = DEFS[entry.kind];
                return (
                  <button key={i} className="thing" onClick={() => add(entry)} aria-label={`Taruh ${def.name}`}>
                    <svg viewBox={`-8 -18 ${def.w + 16} ${def.h + 26}`}>{def.render({ variant: entry.variant, state: {} })}</svg>
                    <span>{def.name}</span>
                  </button>
                );
              })}
        </div>
      </section>
    </main>
  );
}
