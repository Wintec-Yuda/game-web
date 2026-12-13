// Pembantu untuk membuat path SVG (kanvas 400 x 400).
export const rect = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y}h${w}v${h}h${-w}Z`;

export const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;

export const circle = (cx: number, cy: number, r: number) => ellipse(cx, cy, r, r);

export const poly = (...points: [number, number][]) =>
  `M${points.map(([x, y]) => `${x} ${y}`).join("L")}Z`;

export const star = (cx: number, cy: number, r: number) =>
  poly(
    ...Array.from({ length: 10 }, (_, i): [number, number] => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.55;
      return [Math.round(cx + Math.cos(a) * rad), Math.round(cy + Math.sin(a) * rad)];
    }),
  );

/** Setengah cincin (untuk pelangi). */
export const arc = (cx: number, cy: number, outer: number, inner: number) =>
  `M${cx - outer} ${cy}A${outer} ${outer} 0 0 1 ${cx + outer} ${cy}H${cx + inner}` +
  `A${inner} ${inner} 0 0 0 ${cx - inner} ${cy}Z`;

export const cloud = (x: number, y: number) =>
  `M${x - 40} ${y + 18}C${x - 62} ${y + 16} ${x - 52} ${y - 14} ${x - 24} ${y - 8}` +
  `C${x - 18} ${y - 34} ${x + 22} ${y - 32} ${x + 24} ${y - 8}` +
  `C${x + 52} ${y - 14} ${x + 60} ${y + 18} ${x + 38} ${y + 18}Z`;
