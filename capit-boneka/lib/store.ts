import type { Doll } from "./doll";

const ALBUM = "capit-boneka-album";
const STARS = "capit-boneka-bintang";
const KOTAK = "dunia-boneka-kotak";
export const MAX_KOTAK = 24;
const MAX_ALBUM = 60;

export interface AlbumEntry {
  doll: Doll;
  rare: boolean;
}

function read<T>(key: string, fallback: T): T {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Mode privat: data hanya bertahan selama halaman terbuka.
  }
}

export const loadAlbum = () => read<AlbumEntry[]>(ALBUM, []);
export const loadStars = () => read<Record<number, number>>(STARS, {});
export const saveStars = (stars: Record<number, number>) => write(STARS, stars);

/** Simpan hadiah ke Album dan ke Kotak Boneka milik game Dunia Boneka. Hasilnya: apakah masuk Kotak. */
export function collect(doll: Doll, rare: boolean) {
  write(ALBUM, [...loadAlbum(), { doll, rare }].slice(-MAX_ALBUM));
  const kotak = read<unknown[]>(KOTAK, []);
  if (kotak.length >= MAX_KOTAK) return false;
  write(KOTAK, [...kotak, { ...doll, id: `${doll.id}-${kotak.length}` }]);
  return true;
}
