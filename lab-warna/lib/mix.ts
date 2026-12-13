/** Tabung dasar: merah, kuning, biru, putih, hitam. */
export type Tube = "m" | "k" | "b" | "p" | "h";
export type Drops = Partial<Record<Tube, number>>;

export const TUBES: Record<Tube, { name: string; hex: string }> = {
  m: { name: "Merah", hex: "#ef4444" },
  k: { name: "Kuning", hex: "#fde047" },
  b: { name: "Biru", hex: "#3b82f6" },
  p: { name: "Putih", hex: "#ffffff" },
  h: { name: "Hitam", hex: "#374151" },
};

const recipe = (name: string, hex: string, drops: Drops) => ({ name, hex, drops });

export const COLORS = {
  merah: recipe("Merah", "#ef4444", { m: 1 }),
  kuning: recipe("Kuning", "#fde047", { k: 1 }),
  biru: recipe("Biru", "#3b82f6", { b: 1 }),
  oranye: recipe("Oranye", "#fb923c", { m: 1, k: 1 }),
  hijau: recipe("Hijau", "#22c55e", { k: 1, b: 1 }),
  ungu: recipe("Ungu", "#9333ea", { m: 1, b: 1 }),
  pink: recipe("Merah Muda", "#f9a8d4", { m: 1, p: 1 }),
  birumuda: recipe("Biru Muda", "#a5d8ff", { b: 1, p: 1 }),
  krem: recipe("Krem", "#fef3c7", { k: 1, p: 1 }),
  lavender: recipe("Ungu Muda", "#d8b4fe", { m: 1, b: 1, p: 1 }),
  hijaumuda: recipe("Hijau Muda", "#a3e635", { k: 2, b: 1 }),
  tosca: recipe("Tosca", "#14b8a6", { k: 1, b: 2 }),
  jingga: recipe("Merah Jingga", "#f4622c", { m: 2, k: 1 }),
  emas: recipe("Kuning Emas", "#fbbf24", { m: 1, k: 2 }),
  anggur: recipe("Merah Anggur", "#be185d", { m: 2, b: 1 }),
  nila: recipe("Nila", "#4f46e5", { m: 1, b: 2 }),
  coklat: recipe("Coklat", "#92582f", { m: 1, k: 1, b: 1 }),
  abu: recipe("Abu-abu", "#9ca3af", { p: 1, h: 1 }),
  marun: recipe("Marun", "#7f1d1d", { m: 1, h: 1 }),
  hijautua: recipe("Hijau Tua", "#166534", { k: 1, b: 1, h: 1 }),
};

export type ColorName = keyof typeof COLORS;

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** Kunci perbandingan: 2 merah + 2 kuning sama dengan 1 + 1. */
function key(drops: Drops) {
  const counts = (Object.keys(TUBES) as Tube[]).map((t) => drops[t] ?? 0);
  const divisor = counts.reduce(gcd, 0) || 1;
  return counts.map((c) => c / divisor).join();
}

const byKey = new Map((Object.keys(COLORS) as ColorName[]).map((name) => [key(COLORS[name].drops), name]));

export interface Mix {
  /** Kosong kalau campurannya tidak ada di buku resep. */
  color?: ColorName;
  name: string;
  hex: string;
}

export function mix(drops: Drops): Mix | null {
  const used = (Object.entries(drops) as [Tube, number][]).filter(([, n]) => n > 0);
  if (!used.length) return null;
  const color = byKey.get(key(drops));
  if (color) return { color, name: COLORS[color].name, hex: COLORS[color].hex };
  // Campuran asal: rata-rata warna, agak keruh.
  const total = used.reduce((sum, [, n]) => sum + n, 0);
  const channel = (i: number) =>
    Math.round((used.reduce((sum, [t, n]) => sum + parseInt(TUBES[t].hex.slice(i, i + 2), 16) * n, 0) / total) * 0.75);
  return { name: "Warna aneh!", hex: `rgb(${channel(1)}, ${channel(3)}, ${channel(5)})` };
}
