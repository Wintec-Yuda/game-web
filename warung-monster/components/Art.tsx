import { COLORS, WORDS } from "@/lib/words";

const SHAPES: Record<string, (c: string) => React.ReactNode> = {
  cupcake: (c) => (<><path d="M18 34h28l-5 24H23z" fill="#d9a066" /><path d="M14 36c-4-9 4-15 10-13 0-12 16-12 16 0 6-2 14 4 10 13z" fill={c} /><circle cx="32" cy="12" r="5" fill="#b91c1c" /></>),
  juice: (c) => (<><path d="M16 18h32l-4 40H20z" fill="#f8fafc" /><path d="M18 28h28l-3 27H21z" fill={c} /><path d="M36 30L46 4h8" fill="none" stroke="#27304a" strokeWidth="4" /></>),
  balloon: (c) => (<><ellipse cx="32" cy="24" rx="19" ry="22" fill={c} /><path d="M32 45l-5 7h10z" fill={c} /><path d="M32 52q-8 5 0 11" fill="none" stroke="#27304a" strokeWidth="2" /></>),
  heart: (c) => <path d="M32 56C-6 32 10 4 32 20 54 4 70 32 32 56z" fill={c} />,
  hat: (c) => (<><path d="M16 44V12h32v32z" fill={c} /><rect x="6" y="42" width="52" height="10" rx="5" fill={c} /><rect x="16" y="34" width="32" height="6" fill="#27304a" /></>),
  shirt: (c) => <path d="M20 10l12 7 12-7 16 14-9 10-5-4v26H18V30l-5 4-9-10z" fill={c} />,
  shoes: (c) => (<><path d="M4 30h12l4 8 9 3v10H4z" fill={c} /><path d="M34 30h12l4 8 9 3v10H34z" fill={c} /></>),
  glasses: (c) => (<g fill="#ffffffaa" stroke={c} strokeWidth="6"><circle cx="18" cy="34" r="12" /><circle cx="46" cy="34" r="12" /><path d="M30 32h4M6 30L2 22M58 30l4-8" /></g>),
};

/** Gambar sebuah kata: bentuk SVG bila bisa diwarnai, selain itu emoji. */
export default function Art({ word, color, size = 56 }: { word: string; color?: string; size?: number }) {
  const shape = SHAPES[word];
  if (!shape) return <span style={{ fontSize: size * 0.85, lineHeight: 1 }}>{WORDS[word]?.pic}</span>;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" stroke="#27304a" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true">
      {shape(color ? COLORS[color] : "#ffffff")}
    </svg>
  );
}
