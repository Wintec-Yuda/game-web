import { normalize, type Doll } from "./doll";

const DOLLS = "dunia-boneka-kotak";
const STARS = "dunia-boneka-misi";
export const MAX_DOLLS = 24;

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

export const loadDolls = () => read<Parameters<typeof normalize>[0][]>(DOLLS, []).map((d) => normalize(d));
export const saveDolls = (dolls: Doll[]) => write(DOLLS, dolls);
/** Bintang per nomor misi (mulai dari 0). */
export const loadStars = () => read<Record<number, number>>(STARS, {});
export const saveStars = (stars: Record<number, number>) => write(STARS, stars);
