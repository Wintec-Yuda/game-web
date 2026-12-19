import { ROYAL_IDS, royalDoll } from "./royal";

const STARS = "jalan-hitung-bintang";
const REWARDS = "jalan-hitung-hadiah";
const KOTAK = "dunia-boneka-kotak";
const MAX_KOTAK = 24;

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

export const loadStars = () => read<Record<number, number>>(STARS, {});
export const saveStars = (stars: Record<number, number>) => write(STARS, stars);
export const loadRewards = () => read<number[]>(REWARDS, []);

const KOLEKSI = "jalan-hitung-koleksi";
export const loadKoleksi = () => read<string[]>(KOLEKSI, []);

/** Tiga boneka kerajaan acak yang belum dimiliki. */
export function offerRoyals(): string[] {
  const owned = new Set(loadKoleksi());
  const left = ROYAL_IDS.filter((id) => !owned.has(id)).map((id) => [Math.random(), id] as const).sort((a, b) => a[0] - b[0]);
  return left.slice(0, 3).map(([, id]) => id);
}

/** Tandai hadiah (kunci dunia) sudah diambil, tanpa boneka bila koleksi sudah lengkap. */
export function markReward(key: number) {
  write(REWARDS, [...new Set([...loadRewards(), key])]);
}

/** Ambil satu boneka kerajaan: masuk ke koleksi dan ke Kotak Boneka milik Dunia Boneka. Hasilnya: apakah muat di Kotak. */
export function claimRoyal(key: number, id: string) {
  markReward(key);
  write(KOLEKSI, [...new Set([...loadKoleksi(), id])]);
  const kotak = read<unknown[]>(KOTAK, []);
  if (kotak.length >= MAX_KOTAK) return false;
  write(KOTAK, [...kotak, { ...royalDoll(id), id: `${id}-${Date.now().toString(36)}-${kotak.length}` }]);
  return true;
}

export interface MazeSave {
  seed: number;
  pos: number;
  visited: number[];
  coins: number[];
  mistakes: number;
  steps: number;
}
const mazeKey = (index: number) => `jalan-hitung-labirin-${index}`;
export const loadMazeSave = (index: number) => read<MazeSave | null>(mazeKey(index), null);
export const saveMaze = (index: number, save: MazeSave) => write(mazeKey(index), save);
export const clearMaze = (index: number) => {
  try {
    localStorage.removeItem(mazeKey(index));
  } catch {
    // Mode privat: tidak ada yang perlu dihapus.
  }
};
