const STARS = "warung-monster-bintang";
const BOOK = "warung-monster-buku";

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
export const saveStar = (chapter: number, stars: number) => {
  const all = loadStars();
  write(STARS, { ...all, [chapter]: Math.max(stars, all[chapter] ?? 0) });
};
export const loadBook = () => read<string[]>(BOOK, []);
export const addWords = (words: string[]) => write(BOOK, [...new Set([...loadBook(), ...words])]);
