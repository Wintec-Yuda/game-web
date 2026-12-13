const KEY = "kuas-ajaib-selesai";

export function loadDone(): number[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function saveDone(done: number[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(done));
  } catch {
    // Mode privat: kemajuan hanya bertahan selama halaman terbuka.
  }
}
