export interface Zone {
  name: string;
  icon: string;
  part: string;
  how: string;
  color: string;
}

/** Enam bagian pabrik; tiap Level berisi dua bagian, tiap bagian lima tingkat. */
export const ZONES: Zone[] = [
  { name: "Jalur Mesin", icon: "⚙️", part: "kaki", color: "#fde68a", how: "Pasang mesin di jalur supaya angkanya berubah jadi angka tujuan." },
  { name: "Mesin Pengganda", icon: "✖️", part: "badan", color: "#fecaca", how: "Hati-hati, sekarang ada kali dan bagi. Urutan mesin sangat berpengaruh!" },
  { name: "Mesin Misterius", icon: "🕵️", part: "tangan", color: "#ddd6fe", how: "Masukkan angka percobaan, lihat hasilnya, lalu tebak rahasia mesinnya." },
  { name: "Mesin Putar", icon: "🎡", part: "kepala", color: "#bae6fd", how: "Pilih satu mesin dan berapa kali angkanya berputar melewatinya." },
  { name: "Gerbang Pintar", icon: "🚦", part: "antena", color: "#bbf7d0", how: "Bola emas harus lolos, bola abu-abu tidak. Aturan gerbang mana yang benar?" },
  { name: "Angka Kembar", icon: "👯", part: "roket", color: "#fbcfe8", how: "Mesin yang sama harus cocok untuk semua angka sekaligus!" },
];
export const LEVELS = [
  { title: "Level 1", sub: "Perakit Mesin", zones: [0, 1] },
  { title: "Level 2", sub: "Detektif Mesin", zones: [2, 3] },
  { title: "Level 3", sub: "Jenius Pabrik", zones: [4, 5] },
];
export const STEPS = 5;
export const PUZZLES = 3;
export const starsFor = (mistakes: number) => (mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1);
