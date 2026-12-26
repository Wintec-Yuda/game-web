import { STEPS } from "@/lib/zones";
import type { Stars } from "@/lib/store";

/** Robot hadiah: tiap bagian pabrik yang tamat memberi satu anggota badan, emas bila semua tingkat bintang 3. */
export default function Robot({ stars }: { stars: Stars }) {
  const part = (zone: number, color: string) => {
    const got = Array.from({ length: STEPS }, (_, i) => stars[zone * STEPS + i] ?? 0);
    if (got.some((s) => !s)) return { fill: "#ffffff88", stroke: "#27304a66", strokeDasharray: "6 6", strokeWidth: 3 };
    return { fill: got.every((s) => s === 3) ? "#fbbf24" : color, stroke: "#27304a", strokeWidth: 4 };
  };
  const all = Array.from({ length: 6 * STEPS }, (_, i) => stars[i]).every(Boolean);
  const head = part(3, "#7dd3fc");
  return (
    <svg className={`robot ${all ? "dance" : ""}`} viewBox="0 0 240 280" role="img" aria-label="Robot yang sedang dirakit">
      <g {...part(5, "#f472b6")}><path d="M52 110h26v84H52zM162 110h26v84h-26z" /><path d="M54 198l11 30 11-30zM164 198l11 30 11-30z" /></g>
      <g {...part(4, "#4ade80")}><path d="M114 40V18h12v22z" /><circle cx="120" cy="14" r="10" /></g>
      <g {...part(2, "#a78bfa")}><rect x="22" y="122" width="54" height="22" rx="11" /><rect x="164" y="122" width="54" height="22" rx="11" /><circle cx="22" cy="133" r="16" /><circle cx="218" cy="133" r="16" /></g>
      <g {...part(0, "#facc15")}><rect x="84" y="200" width="24" height="48" rx="8" /><rect x="132" y="200" width="24" height="48" rx="8" /><rect x="70" y="244" width="44" height="20" rx="10" /><rect x="126" y="244" width="44" height="20" rx="10" /></g>
      <g {...part(1, "#fb7185")}><rect x="72" y="112" width="96" height="94" rx="18" /><circle cx="120" cy="158" r="20" /></g>
      <g {...head}><rect x="74" y="40" width="92" height="68" rx="20" /></g>
      {head.fill !== "#ffffff88" && <g fill="#27304a"><circle cx="102" cy="68" r="8" /><circle cx="138" cy="68" r="8" /><path d="M100 86q20 14 40 0" fill="none" stroke="#27304a" strokeWidth="4" strokeLinecap="round" /></g>}
    </svg>
  );
}
