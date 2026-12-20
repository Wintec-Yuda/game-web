// Suara bahasa Inggris memakai speechSynthesis bawaan browser.
let voice: SpeechSynthesisVoice | undefined;

function pickVoice() {
  const all = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
  voice = all.find((v) => /Samantha|Google US English/.test(v.name)) ?? all.find((v) => v.lang === "en-US") ?? all[0];
}

export function speak(text: string, opts: { slow?: boolean; pitch?: number; onEnd?: () => void } = {}) {
  try {
    speechSynthesis.cancel();
    if (!voice) pickVoice();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = "en-US";
    u.rate = opts.slow ? 0.55 : 0.85;
    u.pitch = opts.pitch ?? 1.15;
    if (opts.onEnd) u.onend = opts.onEnd;
    speechSynthesis.speak(u);
  } catch {
    // Browser tanpa suara: tulisan pesanan tetap tampil.
    opts.onEnd?.();
  }
}

export function hush() {
  try {
    speechSynthesis.cancel();
  } catch {
    // Tidak ada suara yang perlu dihentikan.
  }
}
