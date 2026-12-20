"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { COLORS, type ColorName } from "@/lib/colors";
import { CELL, GRID, SIZE, colorGrid, colorLayer, makeCanvas, outlineLayer } from "@/lib/draw";
import { play } from "@/lib/sound";
import type { Level } from "@/lib/types";
import SoundButton from "./SoundButton";

/** Jari-jari kuas dalam koordinat gambar (400 x 400). */
const BRUSH = { Mudah: 38, Sedang: 28, Sulit: 20 };
/** Bagian yang harus tergosok sebelum dianggap selesai. */
const ENOUGH = { free: 0.92, perColor: 0.85 };

interface Props {
  level: Level;
  number: number;
  hasNext: boolean;
  onDone: () => void;
  onNext: () => void;
  onBack: () => void;
}

export default function Game({ level, number, hasNext, onDone, onNext, onBack }: Props) {
  // Level sulit: anak memilih warna sesuai contoh.
  const choosing = level.difficulty === "Sulit";
  const palette = useMemo(() => [...new Set(level.regions.map((r) => r.color))], [level]);
  const [selected, setSelected] = useState<ColorName>(palette[0]);
  const [percent, setPercent] = useState(0);
  const [finished, setFinished] = useState<ColorName[]>([]);
  const [done, setDone] = useState(false);
  const [example, setExample] = useState("");

  const view = useRef<HTMLCanvasElement>(null);
  const art = useRef<{
    paint: HTMLCanvasElement;
    outline: HTMLCanvasElement;
    layers: Map<ColorName | "all", CanvasPattern>;
    grid: ColorName[];
    painted: boolean[];
    /** Penutup gelap atau lumpur yang harus digosok hilang. */
    cover: HTMLCanvasElement | null;
  } | null>(null);
  const hidden = level.mode === "senter" || level.mode === "mandi";
  const splats = useRef(0);
  const [splash, setSplash] = useState(false);
  const stroke = useRef<{ id: number; x: number; y: number; travel: number } | null>(null);

  function render() {
    const ctx = view.current!.getContext("2d")!;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.drawImage(art.current!.paint, 0, 0);
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(art.current!.outline, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    if (art.current!.cover) ctx.drawImage(art.current!.cover, 0, 0);
    if (level.mode === "kembar" && !done) {
      ctx.setLineDash([14, 14]);
      ctx.strokeStyle = "#27304a88";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(SIZE / 2, 0);
      ctx.lineTo(SIZE / 2, SIZE);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  /** Gumpalan lumpur: beberapa lingkaran berdekatan. */
  function blob(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
    ctx.fillStyle = "#8a5a33";
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.arc(x + Math.cos(k) * radius * 0.6, y + Math.sin(k * 1.7) * radius * 0.6, radius * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function makeCover() {
    if (!hidden) return null;
    const [cover, ctx] = makeCanvas();
    if (level.mode === "senter") {
      ctx.fillStyle = "#141a33";
      ctx.fillRect(0, 0, 400, 400);
      ctx.fillStyle = "#fff8";
      for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % 397, (i * 173) % 391, 3, 3);
    } else {
      ctx.fillStyle = "#a8744a";
      ctx.fillRect(0, 0, 400, 400);
      for (let i = 0; i < 26; i++) blob(ctx, (i * 131) % 400, (i * 89) % 400, 22 + (i % 4) * 6);
    }
    return cover;
  }

  function setup() {
    const [paint, ctx] = makeCanvas();
    const layers = new Map<ColorName | "all", CanvasPattern>();
    for (const key of choosing ? palette : (["all"] as const)) {
      const pattern = ctx.createPattern(colorLayer(level, key === "all" ? undefined : key), "no-repeat")!;
      pattern.setTransform(new DOMMatrix().scale(400 / SIZE));
      layers.set(key, pattern);
    }
    if (hidden) ctx.drawImage(colorLayer(level), 0, 0, 400, 400);
    splats.current = 0;
    art.current = {
      cover: makeCover(),
      paint,
      outline: outlineLayer(level, false),
      layers,
      grid: colorGrid(level),
      painted: new Array(GRID * GRID).fill(false),
    };
    render();
  }

  useEffect(() => {
    setup();
    if (choosing) {
      const [picture, ctx] = makeCanvas();
      ctx.drawImage(colorLayer(level), 0, 0, 400, 400);
      ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(outlineLayer(level, true), 0, 0, 400, 400);
      setExample(picture.toDataURL());
    }
    // Komponen dibuat ulang untuk tiap level (lihat `key` di halaman).
  }, []);

  function complete() {
    const { paint, layers } = art.current!;
    const ctx = paint.getContext("2d")!;
    ctx.drawImage(colorLayer(level), 0, 0, 400, 400);
    layers.clear();
    art.current!.cover = null;
    art.current!.outline = outlineLayer(level, true);
    stroke.current = null;
    setDone(true);
    setPercent(100);
    play("menang");
    onDone();
  }

  function brush(x0: number, y0: number, x1: number, y1: number) {
    stamp(x0, y0, x1, y1);
    // Kuas kembar: goresan yang sama muncul di sisi cermin.
    if (level.mode === "kembar") stamp(400 - x0, y0, 400 - x1, y1);
    update();
  }

  function stamp(x0: number, y0: number, x1: number, y1: number) {
    const { paint, layers, grid, painted, cover } = art.current!;
    const radius = BRUSH[level.difficulty];
    const ctx = (cover ?? paint).getContext("2d")!;
    ctx.save();
    if (cover) ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = cover ? "#000" : layers.get(choosing ? selected : "all")!;
    ctx.lineWidth = radius * 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1 + 0.01, y1);
    ctx.stroke();
    ctx.restore();

    // Tandai kotak kecil yang terlewati kuas.
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (radius / 2)) || 1;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + ((x1 - x0) * s) / steps;
      const y = y0 + ((y1 - y0) * s) / steps;
      for (let row = Math.floor((y - radius) / CELL); row <= (y + radius) / CELL; row++) {
        for (let col = Math.floor((x - radius) / CELL); col <= (x + radius) / CELL; col++) {
          if (row < 0 || col < 0 || row >= GRID || col >= GRID) continue;
          const i = row * GRID + col;
          if (Math.hypot(col * CELL + CELL / 2 - x, row * CELL + CELL / 2 - y) > radius) continue;
          if (!choosing || grid[i] === selected) painted[i] = true;
        }
      }
    }
  }

  function update() {
    const { grid, painted } = art.current!;
    const count = painted.filter(Boolean).length / painted.length;

    if (!choosing) {
      setPercent(Math.min(99, Math.round((count / ENOUGH.free) * 100)));
      if (count >= ENOUGH.free) complete();
      else render();
      return;
    }

    const full = palette.filter((color) => {
      let total = 0;
      let hit = 0;
      grid.forEach((c, i) => {
        if (c !== color) return;
        total++;
        if (painted[i]) hit++;
      });
      return hit >= total * ENOUGH.perColor;
    });
    setPercent(Math.min(99, Math.round(count * 100)));
    if (full.length === palette.length) return complete();

    if (full.length > finished.length) {
      // Rapikan sisa warna yang baru selesai, lalu pindah ke warna berikutnya.
      const color = full.find((c) => !finished.includes(c))!;
      const ctx = art.current!.paint.getContext("2d")!;
      ctx.drawImage(colorLayer(level, color), 0, 0, 400, 400);
      grid.forEach((c, i) => c === color && (painted[i] = true));
      setFinished(full);
      if (full.includes(selected)) setSelected(palette.find((c) => !full.includes(c))!);
      play("warnaSelesai");
    }
    render();
  }

  function point(event: React.PointerEvent) {
    const box = view.current!.getBoundingClientRect();
    // Kurangi tebal bingkai agar kuas pas di bawah jari.
    const border = view.current!.clientLeft;
    return {
      x: ((event.clientX - box.left - border) / view.current!.clientWidth) * 400,
      y: ((event.clientY - box.top - border) / view.current!.clientHeight) * 400,
    };
  }

  function down(event: React.PointerEvent) {
    if (done || stroke.current) return;
    view.current!.setPointerCapture(event.pointerId);
    const { x, y } = point(event);
    stroke.current = { id: event.pointerId, x, y, travel: 0 };
    play("benar");
    brush(x, y, x, y);
  }

  function move(event: React.PointerEvent) {
    const last = stroke.current;
    if (!last || last.id !== event.pointerId) return;
    const { x, y } = point(event);
    last.travel += Math.hypot(x - last.x, y - last.y);
    if (last.travel > 90) {
      last.travel = 0;
      play("pilih");
    }
    const from = { x: last.x, y: last.y };
    last.x = x;
    last.y = y;
    brush(from.x, from.y, x, y);
  }

  function up(event: React.PointerEvent) {
    if (stroke.current?.id === event.pointerId) stroke.current = null;
  }

  /** Kedipkan titik di bagian yang belum tergosok. */
  function showHint() {
    const { grid, painted } = art.current!;
    const ctx = view.current!.getContext("2d")!;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#f59e0b";
    for (let i = 0; i < grid.length; i += 1) {
      const col = i % GRID;
      const row = Math.floor(i / GRID);
      if (painted[i] || (choosing && grid[i] !== selected) || col % 2 || row % 2) continue;
      ctx.beginPath();
      ctx.arc((col + 0.5) * CELL * (SIZE / 400), (row + 0.5) * CELL * (SIZE / 400), 6, 0, Math.PI * 2);
      ctx.fill();
    }
    setTimeout(() => view.current && render(), 1200);
  }

  function reset() {
    stroke.current = null;
    setDone(false);
    setPercent(0);
    setFinished([]);
    setSelected(palette[0]);
    setup();
  }

  useEffect(() => {
    if (done) render();
  }, [done]);

  // Burung jahil menjatuhkan lumpur lagi (paling banyak lima kali).
  useEffect(() => {
    if (level.mode !== "mandi" || done) return;
    const timer = setInterval(() => {
      const { cover, painted } = art.current!;
      const count = painted.filter(Boolean).length / painted.length;
      if (!cover || splats.current >= 5 || count < 0.15 || count > 0.75) return;
      splats.current++;
      const x = 60 + Math.random() * 280;
      const y = 60 + Math.random() * 280;
      blob(cover.getContext("2d")!, x, y, 36);
      painted.forEach((_, i) => {
        if (Math.hypot((i % GRID) * CELL - x, Math.floor(i / GRID) * CELL - y) < 40) painted[i] = false;
      });
      setSplash(true);
      setTimeout(() => setSplash(false), 1600);
      play("salah");
      render();
    }, 5000);
    return () => clearInterval(timer);
  }, [done]);

  function save() {
    const link = document.createElement("a");
    link.download = `kuas-ajaib-${level.name.toLowerCase().replace(/\s+/g, "-")}.png`;
    link.href = view.current!.toDataURL("image/png");
    link.click();
  }

  return (
    <main className="screen">
      <header className="bar">
        <button className="btn" onClick={onBack}>← Level</button>
        <strong>{number}. {level.mode === "senter" && !done ? "???" : level.name}</strong>
        <SoundButton />
      </header>

      <div className="meter" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${percent}%` }} />
      </div>

      {choosing && !done && example && (
        <div className="example">
          <img src={example} alt={`Contoh warna ${level.name}`} />
          <span>Contoh</span>
        </div>
      )}

      <canvas
        ref={view}
        width={SIZE}
        height={SIZE}
        className={`picture${done ? " awake" : ""}${choosing ? " small" : ""}`}
        aria-label={level.mode === "senter" && !done ? "Gambar rahasia di malam gelap" : `Gambar ${level.name}. Gosok untuk memunculkan warna.`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      />

      {done ? (
        <div className="win">
          <p className="big">🎉 {level.name} bangun!</p>
          <div className="actions">
            <button className="btn" onClick={reset}>🔁 Ulangi</button>
            <button className="btn" onClick={save}>💾 Simpan</button>
            <button className="btn primary" onClick={hasNext ? onNext : onBack}>
              {hasNext ? "Lanjut ➜" : "Selesai 🎉"}
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="tip" aria-live="polite">
            {level.mode === "senter" ? "🔦 Gelap sekali! Gosok dengan senter. Hewan apa yang bersembunyi?"
              : level.mode === "mandi" ? (splash ? "🐦 Aduh! Burung jahil menjatuhkan lumpur!" : "🧽 Kotor sekali! Gosok lumpurnya sampai bersih.")
              : level.mode === "kembar" ? "🪞 Kuas kembar! Warnai satu sisi, sisi lain ikut."
              : "Ssst… masih tidur. Gosok sampai berwarna!"}
          </p>
          {choosing && (
            <div className="palette">
              {palette.map((color) => (
                <button
                  key={color}
                  className={`swatch${selected === color ? " on" : ""}`}
                  style={{ background: COLORS[color] }}
                  aria-label={`Warna ${color}`}
                  aria-pressed={selected === color}
                  onClick={() => {
                    setSelected(color);
                    play("pilih");
                  }}
                >
                  {finished.includes(color) ? "✓" : ""}
                </button>
              ))}
            </div>
          )}
          <div className="actions">
            <button className="btn" onClick={reset}>🔁 Ulangi</button>
            <button className="btn" onClick={showHint}>💡 Petunjuk</button>
          </div>
        </>
      )}
    </main>
  );
}
