import { COLORS, type ColorName } from "./colors";
import type { Level } from "./types";

/** Ukuran kanvas internal; koordinat gambar tetap 400 x 400. */
export const SIZE = 800;
const INK = "#27304a";

export function makeCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SIZE / 400, SIZE / 400);
  return [canvas, ctx] as const;
}

/**
 * Lapisan warna yang dimunculkan kuas. Kalau `only` diisi, hanya bagian
 * gambar yang berwarna itu (memperhitungkan bagian yang tertimpa).
 */
export function colorLayer(level: Level, only?: ColorName) {
  const [canvas, ctx] = makeCanvas();
  for (const region of level.regions) {
    ctx.globalCompositeOperation = !only || region.color === only ? "source-over" : "destination-out";
    ctx.fillStyle = COLORS[region.color];
    ctx.fill(new Path2D(region.d));
  }
  return canvas;
}

/** Garis tepi di atas putih; ditumpuk ke warna dengan mode "multiply". */
export function outlineLayer(level: Level, awake: boolean) {
  const [canvas, ctx] = makeCanvas();
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 400, 400);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = ctx.lineCap = "round";
  for (const region of level.regions) {
    const path = new Path2D(region.d);
    ctx.fill(path);
    ctx.stroke(path);
  }
  for (const d of level.details ?? []) ctx.stroke(new Path2D(d));

  for (const [x, y, size] of level.eyes) {
    ctx.beginPath();
    if (awake) {
      ctx.fillStyle = INK;
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = "#fff";
      ctx.arc(x + size * 0.3, y - size * 0.3, size * 0.32, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Mata terpejam.
      ctx.lineWidth = 3.5;
      ctx.arc(x, y - size * 0.4, size, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
  return canvas;
}

export const CELL = 8;
export const GRID = 400 / CELL;

/** Warna yang terlihat di tengah tiap kotak kecil, untuk menghitung kemajuan. */
export function colorGrid(level: Level): ColorName[] {
  const ctx = document.createElement("canvas").getContext("2d")!;
  const paths = level.regions.map((region) => [new Path2D(region.d), region.color] as const).reverse();
  return Array.from({ length: GRID * GRID }, (_, i) => {
    const x = (i % GRID) * CELL + CELL / 2;
    const y = Math.floor(i / GRID) * CELL + CELL / 2;
    return (paths.find(([path]) => ctx.isPointInPath(path, x, y)) ?? paths[paths.length - 1])[1];
  });
}
