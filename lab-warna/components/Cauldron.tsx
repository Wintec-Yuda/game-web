import type { Mix } from "@/lib/mix";

interface Props {
  mix: Mix | null;
  drops: number;
  max: number;
  /** Warna tetesan terakhir, untuk animasi jatuh. */
  falling: { id: number; hex: string } | null;
}

/** Kuali ramuan: isinya naik tiap tetes, berwarna sesuai campuran, dan bergelembung. */
export default function Cauldron({ mix, drops, max, falling }: Props) {
  const top = 112 - (drops / max) * 72;
  return (
    <svg className="cauldron" viewBox="0 0 160 130" aria-hidden="true">
      <defs>
        <clipPath id="pot">
          <path d="M24 34H136C152 70 138 118 80 118S8 70 24 34Z" />
        </clipPath>
      </defs>
      <path d="M24 34H136C152 70 138 118 80 118S8 70 24 34Z" fill="#fff" />
      <g clipPath="url(#pot)">
        {mix && (
          <>
            <path
              className="liquid"
              d={`M-40 ${top}q20 -9 40 0t40 0t40 0t40 0t40 0t40 0V130H-40Z`}
              fill={mix.hex}
            />
            {[45, 80, 112].map((x, i) => (
              <circle key={x} className="bubble" cx={x} cy="108" r={4 + i} style={{ animationDelay: `${i * 0.4}s` }} />
            ))}
          </>
        )}
      </g>
      <path d="M24 34H136C152 70 138 118 80 118S8 70 24 34Z" fill="none" stroke="#27304a" strokeWidth="4" />
      <rect x="14" y="26" width="132" height="12" rx="6" fill="#6b7280" stroke="#27304a" strokeWidth="4" />
      <path d="M45 114l-8 13M115 114l8 13" stroke="#27304a" strokeWidth="6" strokeLinecap="round" />
      {falling && (
        <path key={falling.id} className="drop" d="M80 0q14 18 0 24q-14-6 0-24Z" fill={falling.hex} stroke="#27304a" strokeWidth="2" />
      )}
    </svg>
  );
}
