export const COLORS = {
  merah: "#ef4444",
  oranye: "#fb923c",
  kuning: "#fde047",
  hijau: "#4ade80",
  hijautua: "#16a34a",
  birumuda: "#93d5ff",
  biru: "#3b82f6",
  birutua: "#3b4fb8",
  ungu: "#a855f7",
  pink: "#f9a8d4",
  coklat: "#b7794a",
  abu: "#9ca3af",
  putih: "#d9e4ee",
} as const;

export type ColorName = keyof typeof COLORS;
