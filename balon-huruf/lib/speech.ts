import { isMuted } from "./sound";

/** Bacakan teks dalam bahasa Indonesia, hanya kalau perangkat punya suaranya. */
export function speak(text: string) {
  if (isMuted() || typeof speechSynthesis === "undefined") return;
  const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("id"));
  if (!voice) return;
  const utterance = new SpeechSynthesisUtterance(text.toLowerCase());
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.85;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}
