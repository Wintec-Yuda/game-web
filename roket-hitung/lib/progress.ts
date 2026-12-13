const KEY = "roket-hitung-bintang";

/** Bintang per nomor level (mulai dari 0). */
export type Progress = Record<number, number>;

export function loadProgress(): Progress {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

export function saveProgress(progress: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Mode privat: kemajuan hanya bertahan selama halaman terbuka.
  }
}

export const starsFor = (mistakes: number) => (mistakes <= 2 ? 3 : mistakes <= 6 ? 2 : 1);
