import { useId } from "react";
import { shade, type Doll } from "@/lib/doll";

export type Anim = "idle" | "jump" | "dance" | "wave" | "happy";

/** Ukuran kotak gambar boneka. */
export const DOLL_W = 100;
export const DOLL_H = 170;

const INK = "#27304a";
const line = { stroke: INK, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const SHAPE = {
  gaun: "M36 76h28l14 52H22Z",
  kaos: "M34 76h32v30H34ZM34 104h32v32H34Z",
  overall: "M34 100h32v34H34Z",
};

function Eyes({ doll }: { doll: Doll }) {
  const eyes = [40, 60];
  switch (doll.eyes) {
    case "senang":
      return <>{eyes.map((x) => <path key={x} d={`M${x - 5} 49q5-8 10 0`} fill="none" {...line} strokeWidth={2.6} />)}</>;
    case "ngantuk":
      return (
        <>
          {eyes.map((x) => (
            <g key={x}>
              <path d={`M${x - 5} 49a5 5 0 0 0 10 0Z`} fill={INK} />
              <path d={`M${x - 6} 48h12`} {...line} />
            </g>
          ))}
        </>
      );
    case "besar":
      return (
        <>
          {eyes.map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={48} rx={6.5} ry={7.5} fill="#fff" {...line} />
              <circle cx={x} cy={49} r={4.5} fill={INK} />
              <circle cx={x + 1.6} cy={46.5} r={1.8} fill="#fff" />
            </g>
          ))}
        </>
      );
    default:
      return (
        <>
          {eyes.map((x) => (
            <g key={x}>
              <circle cx={x} cy={48} r={4.6} fill={INK} />
              <circle cx={x + 1.4} cy={46.4} r={1.5} fill="#fff" />
            </g>
          ))}
        </>
      );
  }
}

function Mouth({ type }: { type: Doll["mouth"] }) {
  switch (type) {
    case "tertawa":
      return (
        <g>
          <path d="M41 56q9 15 18 0Z" fill="#b91c1c" {...line} />
          <path d="M44 62q6 5 12 0" fill="#fb7185" />
        </g>
      );
    case "o":
      return <ellipse cx={50} cy={61} rx={3.2} ry={4.2} fill="#7f1d1d" {...line} />;
    case "nyengir":
      return (
        <g>
          <path d="M40 57q10 8 20 0Z" fill="#fff" {...line} />
          <path d="M45 58.5v3M50 59v3.5M55 58.5v3" stroke={INK} strokeWidth={1} />
        </g>
      );
    default:
      return <path d="M42 57q8 8 16 0" fill="none" {...line} />;
  }
}

function HatArt({ doll }: { doll: Doll }) {
  const c = doll.hatColor;
  switch (doll.hat) {
    case "topi":
      return (
        <g>
          <path d="M25 36C25 10 75 10 75 36Z" fill={c} {...line} />
          <ellipse cx={50} cy={36} rx={30} ry={5} fill={shade(c, -0.15)} {...line} />
        </g>
      );
    case "mahkota":
      return (
        <g>
          <path d="M29 30L32 8L41 20L50 4L59 20L68 8L71 30Z" fill="#facc15" {...line} />
          <circle cx={50} cy={22} r={3} fill={c} stroke={INK} strokeWidth={1.2} />
        </g>
      );
    case "pita":
      return (
        <g>
          <path d="M68 22L53 12V32Z" fill={c} {...line} />
          <path d="M68 22L83 12V32Z" fill={c} {...line} />
          <circle cx={68} cy={22} r={4.5} fill={shade(c, -0.2)} {...line} />
        </g>
      );
    case "pesta":
      return (
        <g>
          <path d="M34 28L50 -12L66 28Z" fill={c} {...line} />
          <path d="M40 16h20M37 23h26" stroke="#fff" strokeWidth={3} opacity={0.7} />
          <circle cx={50} cy={-12} r={4.5} fill="#fff" {...line} />
        </g>
      );
    case "bunga":
      return (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={68 + Math.cos((a * Math.PI) / 180) * 6} cy={24 + Math.sin((a * Math.PI) / 180) * 6} r={5} fill={c} stroke={INK} strokeWidth={1.4} />
          ))}
          <circle cx={68} cy={24} r={4} fill="#fde047" stroke={INK} strokeWidth={1.4} />
        </g>
      );
    default:
      return null;
  }
}

/** Boneka dalam kotak 100 x 170, titik awal di kiri atas. */
export function DollArt({ doll, anim = "idle" }: { doll: Doll; anim?: Anim }) {
  const id = useId().replace(/:/g, "");
  const top = doll.outfit === "overall" ? shade(doll.outfitColor, 0.55) : doll.outfitColor;
  const face = anim === "happy" ? "tertawa" : doll.mouth;
  const hair = doll.hairColor;

  return (
    <g className={`doll a-${anim}`}>
      <g transform="translate(0,14)">
        {/* rambut belakang */}
        {doll.hair === "panjang" && <path d="M22 40C20 10 80 10 78 40V100Q50 110 22 100Z" fill={hair} {...line} />}
        {doll.hair === "kuncir" &&
          [17, 83].map((x) => (
            <g key={x}>
              <circle cx={x} cy={58} r={11} fill={hair} {...line} />
              <circle cx={x < 50 ? x + 6 : x - 6} cy={50} r={3.4} fill="#ef4444" stroke={INK} strokeWidth={1.2} />
            </g>
          ))}
        {doll.hair === "sanggul" && <circle cx={50} cy={16} r={11} fill={hair} {...line} />}
        {doll.hair === "keriting" &&
          [[28, 26], [50, 17], [72, 26], [21, 46], [79, 46]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={12} fill={hair} {...line} />)}

        {/* kaki dan sepatu */}
        <rect x={40} y={126} width={8} height={22} rx={3} fill={doll.skin} {...line} />
        <rect x={52} y={126} width={8} height={22} rx={3} fill={doll.skin} {...line} />
        <ellipse cx={43} cy={149} rx={8.5} ry={4.8} fill={doll.shoeColor} {...line} />
        <ellipse cx={57} cy={149} rx={8.5} ry={4.8} fill={doll.shoeColor} {...line} />

        {/* lengan */}
        <g className="arm-l">
          <rect x={25} y={78} width={9} height={30} rx={4.5} fill={doll.skin} {...line} />
          <rect x={25} y={78} width={9} height={13} rx={4} fill={top} {...line} />
        </g>
        <g className="arm-r">
          <rect x={66} y={78} width={9} height={30} rx={4.5} fill={doll.skin} {...line} />
          <rect x={66} y={78} width={9} height={13} rx={4} fill={top} {...line} />
        </g>

        {/* baju */}
        {doll.outfit === "gaun" && <path d={SHAPE.gaun} fill={doll.outfitColor} {...line} />}
        {doll.outfit === "kaos" && (
          <g>
            <rect x={34} y={76} width={32} height={30} rx={4} fill={doll.outfitColor} {...line} />
            <path d="M34 104h14v32H34ZM52 104h14v32H52Z" fill={shade(doll.outfitColor, -0.3)} {...line} />
          </g>
        )}
        {doll.outfit === "overall" && (
          <g>
            <rect x={34} y={76} width={32} height={28} rx={4} fill={top} {...line} />
            <path d="M34 100h14v34H34ZM52 100h14v34H52Z" fill={doll.outfitColor} {...line} />
            <path d="M42 88h16v14H42Z" fill={doll.outfitColor} {...line} />
          </g>
        )}
        {doll.pattern !== "polos" && (
          <g>
            <clipPath id={`c${id}`}>
              <path d={SHAPE[doll.outfit]} />
            </clipPath>
            <g clipPath={`url(#c${id})`} fill="#fff" opacity={0.5}>
              {doll.pattern === "garis" &&
                Array.from({ length: 8 }, (_, i) => <rect key={i} x={18} y={78 + i * 8} width={64} height={3.5} />)}
              {doll.pattern === "bintik" &&
                Array.from({ length: 24 }, (_, i) => (
                  <circle key={i} cx={30 + (i % 6) * 8 + (Math.floor(i / 6) % 2) * 4} cy={80 + Math.floor(i / 6) * 13} r={2.4} />
                ))}
            </g>
          </g>
        )}

        {/* kepala */}
        <circle cx={23} cy={50} r={4.5} fill={doll.skin} {...line} />
        <circle cx={77} cy={50} r={4.5} fill={doll.skin} {...line} />
        <circle cx={50} cy={46} r={27} fill={doll.skin} {...line} />
        <circle cx={33} cy={57} r={4.5} fill="#fb7185" opacity={0.4} />
        <circle cx={67} cy={57} r={4.5} fill="#fb7185" opacity={0.4} />
        <Eyes doll={doll} />
        <Mouth type={face} />
        {doll.glasses && (
          <g fill="none" {...line} strokeWidth={1.8}>
            <circle cx={40} cy={48} r={8} />
            <circle cx={60} cy={48} r={8} />
            <path d="M48 48h4" />
          </g>
        )}

        {/* rambut depan dan topi */}
        {doll.hair !== "botak" && (
          <path d="M23 46C20 12 80 12 77 46C66 28 34 28 23 46Z" fill={hair} {...line} />
        )}
        <HatArt doll={doll} />
        {anim === "happy" && (
          <g fill="#ef4444">
            <path className="heart" d="M16 12c-5-8-11 0 0 9 11-9 5-17 0-9Z" />
            <path className="heart h2" d="M84 4c-4-6-9 0 0 7 9-7 4-13 0-7Z" />
          </g>
        )}
      </g>
    </g>
  );
}

export function DollSvg({ doll, zoom = "full", label }: { doll: Doll; zoom?: "full" | "head"; label?: string }) {
  return (
    <svg
      viewBox={zoom === "head" ? "8 -4 84 96" : `-4 -2 ${DOLL_W + 8} ${DOLL_H + 4}`}
      role="img"
      aria-label={label ?? `Boneka ${doll.name}`}
      className="doll-svg"
    >
      <DollArt doll={doll} />
    </svg>
  );
}
