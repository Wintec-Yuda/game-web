import type { ColorName } from "./colors";

export interface Region {
  d: string;
  color: ColorName;
  /** Posisi nomor. Harus berada di bagian area yang terlihat. */
  at: [number, number];
}

export interface Level {
  name: string;
  emoji: string;
  difficulty: "Mudah" | "Sedang" | "Sulit";
  palette: ColorName[];
  /** Digambar berurutan: yang belakangan menimpa yang duluan. */
  regions: Region[];
  /** Hiasan (mata, mulut, dll.) yang tidak bisa diwarnai. */
  details?: { d: string; fill?: boolean }[];
}
