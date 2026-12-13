import type { ColorName } from "./colors";

export interface Region {
  d: string;
  color: ColorName;
}

export interface Level {
  name: string;
  emoji: string;
  difficulty: "Mudah" | "Sedang" | "Sulit";
  /** Digambar berurutan: yang belakangan menimpa yang duluan. */
  regions: Region[];
  /** Posisi mata hewan: [x, y, jari-jari]. Terpejam, lalu terbuka saat selesai. */
  eyes: [number, number, number][];
  /** Garis hiasan (mulut, kumis, dll.). */
  details?: string[];
}
