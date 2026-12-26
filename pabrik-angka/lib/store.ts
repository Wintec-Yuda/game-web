const STARS = "pabrik-angka-bintang";
const RECORD = "pabrik-angka-rekor";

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

/** Bintang per tahap: nomor bagian × 5 + tingkat. */
export type Stars = Record<number, number>;
export const loadStars = () => read<Stars>(STARS, {});
export function saveStars(stage: number, count: number) {
  const all = loadStars();
  write(STARS, { ...all, [stage]: Math.max(count, all[stage] ?? 0) });
}
export const loadRecord = () => read<number>(RECORD, 0);
export const saveRecord = (n: number) => write(RECORD, Math.max(n, loadRecord()));
