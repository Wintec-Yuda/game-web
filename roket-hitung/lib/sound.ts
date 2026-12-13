// Efek suara dibuat langsung dengan Web Audio, tanpa file audio.
const KEY = "roket-hitung-bisu";
let context: AudioContext | null = null;

export function isMuted() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean) {
  try {
    localStorage.setItem(KEY, muted ? "1" : "0");
  } catch {
    // Mode privat: pilihan tidak disimpan.
  }
}

/** Satu nada: frekuensi (Hz), jeda mulai (detik), lama (detik). */
function tone(freq: number, delay: number, length: number, type: OscillatorType = "triangle", slideTo = freq) {
  const ctx = context!;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.2, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length);
}

const SOUNDS = {
  benar: () => tone(520, 0, 0.14, "sine", 1040),
  salah: () => tone(220, 0, 0.25, "triangle", 150),
  warnaSelesai: () => [660, 880, 1320].forEach((f, i) => tone(f, i * 0.09, 0.18)),
  menang: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, i === 5 ? 0.6 : 0.18)),
  pilih: () => tone(700, 0, 0.07, "sine"),
};

/** Harus dipanggil dari ketukan pengguna agar browser mengizinkan suara. */
export function play(name: keyof typeof SOUNDS) {
  if (isMuted()) return;
  try {
    context ??= new AudioContext();
    if (context.state !== "running") void context.resume();
    SOUNDS[name]();
  } catch {
    // Browser tanpa Web Audio: game tetap jalan tanpa suara.
  }
}
