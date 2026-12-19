import { useId } from "react";
import { shade, type Doll } from "@/lib/doll";
import { royalOf } from "@/lib/royal";
import { RoyalBack, RoyalBody, RoyalCrown, RoyalProp, RoyalSparkles } from "./RoyalArt";

export type Anim = "idle" | "jump" | "dance" | "wave" | "happy";

/** Ukuran kotak gambar boneka. */
export const DOLL_W = 100;
export const DOLL_H = 170;

const INK = "#27304a";
const line = { stroke: INK, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const TORSO: Record<Doll["outfit"], string> = {
  gaun: "M36 76h28l14 52H22Z",
  rok: "M34 76h32v30H34Z",
  gaunPesta: "M36 76h28l22 56H14Z",
  kaos: "M34 76h32v32H34Z",
  kemeja: "M34 76h32v32H34Z",
  overall: "M34 100h32v34H34Z",
  jaket: "M34 76h32v32H34Z",
  jas: "M34 76h32v32H34Z",
  jersey: "M34 76h32v32H34Z",
};

const heart = (x: number, y: number, k: number) => (
  <path key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${k})`} d="M0 1c-2.5-4-6 0 0 4.5c6-4.5 2.5-8.5 0-4.5Z" />
);
const star = (x: number, y: number, r: number) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * d).toFixed(1)},${(y + Math.sin(a) * d).toFixed(1)}`;
  });
  return <polygon key={`${x}${y}`} points={pts.join(" ")} />;
};

function Eyes({ doll }: { doll: Doll }) {
  const lash = doll.gender === "perempuan";
  const xs = [40, 60];
  const round = (x: number, big = false) => (
    <g key={x}>
      {big ? (
        <>
          <ellipse cx={x} cy={48} rx={6.5} ry={7.5} fill="#fff" {...line} />
          <circle cx={x} cy={49} r={4.5} fill={INK} />
          <circle cx={x + 1.6} cy={46.5} r={1.8} fill="#fff" />
        </>
      ) : (
        <>
          <circle cx={x} cy={48} r={4.6} fill={INK} />
          <circle cx={x + 1.4} cy={46.4} r={1.5} fill="#fff" />
        </>
      )}
      {lash && <path d={x < 50 ? "M34 44l-4-2M34.6 47l-5 0" : "M66 44l4-2M65.4 47l5 0"} {...line} strokeWidth={1.5} />}
    </g>
  );
  switch (doll.eyes) {
    case "senang":
      return <>{xs.map((x) => <path key={x} d={`M${x - 5} 49q5-8 10 0`} fill="none" {...line} strokeWidth={2.6} />)}</>;
    case "ngantuk":
      return (
        <>
          {xs.map((x) => (
            <g key={x}>
              <path d={`M${x - 5} 49a5 5 0 0 0 10 0Z`} fill={INK} />
              <path d={`M${x - 6} 48h12`} {...line} />
            </g>
          ))}
        </>
      );
    case "besar":
      return <>{xs.map((x) => round(x, true))}</>;
    case "bintang":
      return <g fill="#facc15" stroke={INK} strokeWidth={1.4}>{xs.map((x) => star(x, 48, 8))}</g>;
    case "hati":
      return <g fill="#ef4444" stroke={INK} strokeWidth={1.2}>{xs.map((x) => heart(x, 43, 1.25))}</g>;
    case "kedip":
      return (
        <>
          {round(40)}
          <path d="M55 49q5-8 10 0" fill="none" {...line} strokeWidth={2.6} />
        </>
      );
    default:
      return <>{xs.map((x) => round(x))}</>;
  }
}

function Brows({ type }: { type: Doll["brows"] }) {
  const style = { fill: "none", stroke: INK, strokeLinecap: "round" } as const;
  switch (type) {
    case "tipis":
      return <path d="M34 38q6-3 12 0M54 38q6-3 12 0" {...style} strokeWidth={1.8} />;
    case "tebal":
      return <path d="M34 38q6-3 12 0M54 38q6-3 12 0" {...style} strokeWidth={4} />;
    case "naik":
      return <path d="M34 36q6-6 12-1M54 35q6-5 12 1" {...style} strokeWidth={2.2} />;
    case "marah":
      return <path d="M34 34l12 5M66 34l-12 5" {...style} strokeWidth={3} />;
    default:
      return null;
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
    case "lidah":
      return (
        <g>
          <path d="M43 57q7 6 14 0" fill="none" {...line} />
          <path d="M47 60v5a3 3 0 0 0 6 0v-5Z" fill="#fb7185" {...line} strokeWidth={1.4} />
        </g>
      );
    case "kucing":
      return <path d="M42 58q4 5 8-1q4 6 8 1" fill="none" {...line} />;
    case "sedih":
      return <path d="M42 63q8-8 16 0" fill="none" {...line} />;
    default:
      return <path d="M42 57q8 8 16 0" fill="none" {...line} />;
  }
}

function FaceExtra({ type }: { type: Doll["face"] }) {
  switch (type) {
    case "bintik":
      return (
        <g fill="#b45309" opacity={0.6}>
          {[[36, 55], [40, 58], [32, 59], [64, 55], [60, 58], [68, 59]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={1.1} />)}
        </g>
      );
    case "plester":
      return (
        <g transform="rotate(-25 66 56)">
          <rect x={58} y={52} width={16} height={7} rx={3} fill="#fcd9a8" {...line} strokeWidth={1.4} />
          <rect x={63} y={52} width={6} height={7} fill="#f2b97a" />
        </g>
      );
    case "bintang":
      return <g fill="#facc15" stroke={INK} strokeWidth={1.1}>{star(67, 55, 5)}</g>;
    case "kumis":
      return <path d="M39 55q5-5 11 0q6-5 11 0q-4 4-11 1q-7 3-11-1Z" fill="#3b2314" {...line} strokeWidth={1.2} />;
    default:
      return null;
  }
}

function GlassesArt({ type }: { type: Doll["glasses"] }) {
  switch (type) {
    case "bulat":
      return (
        <g fill="none" {...line} strokeWidth={1.8}>
          <circle cx={40} cy={48} r={8} />
          <circle cx={60} cy={48} r={8} />
          <path d="M48 48h4" />
        </g>
      );
    case "kotak":
      return (
        <g fill="none" {...line} strokeWidth={1.8}>
          <rect x={32} y={42} width={16} height={12} rx={2} />
          <rect x={52} y={42} width={16} height={12} rx={2} />
          <path d="M48 47h4" />
        </g>
      );
    case "hitam":
      return (
        <g fill="#1f2937" {...line} strokeWidth={1.8}>
          <path d="M31 42h18v7q0 6-9 6t-9-6Z" />
          <path d="M51 42h18v7q0 6-9 6t-9-6Z" />
          <path d="M49 45h2" />
          <path d="M34 45l5-1" stroke="#fff" opacity={0.5} />
        </g>
      );
    default:
      return null;
  }
}

function HairBack({ doll }: { doll: Doll }) {
  const hair = doll.hairColor;
  switch (doll.hair) {
    case "panjang":
      return <path d="M22 40C20 10 80 10 78 40V100Q50 110 22 100Z" fill={hair} {...line} />;
    case "bob":
      return <path d="M21 40C19 8 81 8 79 40V78Q50 86 21 78Z" fill={hair} {...line} />;
    case "kuncir":
      return (
        <>
          {[17, 83].map((x) => (
            <g key={x}>
              <circle cx={x} cy={58} r={11} fill={hair} {...line} />
              <circle cx={x < 50 ? x + 6 : x - 6} cy={50} r={3.4} fill="#ef4444" stroke={INK} strokeWidth={1.2} />
            </g>
          ))}
        </>
      );
    case "sanggul":
      return <circle cx={50} cy={16} r={11} fill={hair} {...line} />;
    case "ekorkuda":
      return <path d="M70 24C102 18 98 74 84 90C84 70 80 54 68 42Z" fill={hair} {...line} />;
    case "kepang":
      return (
        <>
          {[19, 81].map((x) => (
            <g key={x}>
              {[58, 71, 84].map((y, i) => <ellipse key={y} cx={x} cy={y} rx={6.5 - i * 0.6} ry={7} fill={hair} {...line} />)}
              <circle cx={x} cy={97} r={3.5} fill="#ef4444" stroke={INK} strokeWidth={1.2} />
            </g>
          ))}
        </>
      );
    case "keriting":
      return (
        <>
          {[[28, 26], [50, 17], [72, 26], [21, 46], [79, 46]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={12} fill={hair} {...line} />)}
        </>
      );
    default:
      return null;
  }
}

function HairFront({ doll }: { doll: Doll }) {
  const hair = doll.hairColor;
  if (doll.hair === "botak") return null;
  if (doll.hair === "mohawk") {
    return <path d="M40 24L40 8L45 18L50 2L55 18L60 8L60 24Z" fill={hair} {...line} />;
  }
  return (
    <>
      <path d="M23 46C20 12 80 12 77 46C66 28 34 28 23 46Z" fill={hair} {...line} />
      {doll.hair === "jambul" && <path d="M28 26C30 0 66 -4 74 20C58 10 44 14 28 26Z" fill={hair} {...line} />}
    </>
  );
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
    case "rajut":
      return (
        <g>
          <path d="M24 34C22 6 78 6 76 34Z" fill={c} {...line} />
          <rect x={23} y={29} width={54} height={9} rx={4} fill={shade(c, -0.2)} {...line} />
          <path d="M31 29v9M39 29v9M47 29v9M55 29v9M63 29v9M71 29v9" stroke={INK} strokeWidth={1} opacity={0.5} />
          <circle cx={50} cy={8} r={6} fill="#fff" {...line} />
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
    case "koki":
      return (
        <g>
          <path d="M31 32C16 28 18 6 36 10C40-4 62-4 64 10C82 6 84 28 69 32Z" fill={shade(c, 0.7)} {...line} />
          <rect x={31} y={28} width={38} height={9} rx={2} fill={shade(c, 0.5)} {...line} />
        </g>
      );
    case "penyihir":
      return (
        <g>
          <path d="M34 30L52-14L68 30Z" fill={c} {...line} />
          <ellipse cx={50} cy={31} rx={34} ry={6} fill={shade(c, -0.15)} {...line} />
          <path d="M36 25h30" stroke="#facc15" strokeWidth={4} />
          <g fill="#facc15">{star(54, 8, 5)}</g>
        </g>
      );
    case "telinga":
      return (
        <g>
          {[28, 72].map((x) => (
            <g key={x}>
              <circle cx={x} cy={22} r={11} fill={c} {...line} />
              <circle cx={x} cy={23} r={5.5} fill="#fda4af" />
            </g>
          ))}
        </g>
      );
    default:
      return null;
  }
}

function NeckArt({ doll }: { doll: Doll }) {
  const c = doll.accentColor;
  switch (doll.neck) {
    case "dasi":
      return (
        <g>
          <path d="M45 74h10l-2 5l4 18l-7 7l-7-7l4-18Z" fill={c} {...line} strokeWidth={1.6} />
        </g>
      );
    case "syal":
      return (
        <g>
          <path d="M33 72q17 12 34 0v9q-17 9-34 0Z" fill={c} {...line} />
          <path d="M58 80h9l2 24h-11Z" fill={c} {...line} />
          <path d="M60 93h8M60 98h8" stroke="#fff" strokeWidth={1.6} opacity={0.7} />
        </g>
      );
    case "kalung":
      return (
        <g>
          <path d="M37 74q13 18 26 0" fill="none" stroke="#facc15" strokeWidth={2.4} />
          <circle cx={50} cy={87} r={4.2} fill={c} {...line} strokeWidth={1.4} />
        </g>
      );
    default:
      return null;
  }
}

function BackArt({ doll }: { doll: Doll }) {
  const c = doll.accentColor;
  switch (doll.back) {
    case "sayap":
      return (
        <g fill={shade(c, 0.6)} {...line}>
          <path d="M34 82C14 52 -4 62 4 84C8 98 26 100 36 100Z" />
          <path d="M66 82C86 52 104 62 96 84C92 98 74 100 64 100Z" />
          <path d="M34 92C18 90 12 96 18 106C24 114 34 108 36 102Z" />
          <path d="M66 92C82 90 88 96 82 106C76 114 66 108 64 102Z" />
        </g>
      );
    case "jubah":
      return <path d="M34 76h32l16 64Q50 148 18 140Z" fill={c} {...line} />;
    case "ransel":
      return (
        <g>
          <rect x={62} y={80} width={18} height={30} rx={6} fill={c} {...line} />
          <rect x={65} y={96} width={12} height={9} rx={3} fill={shade(c, -0.2)} {...line} strokeWidth={1.4} />
        </g>
      );
    default:
      return null;
  }
}

function Shoes({ doll }: { doll: Doll }) {
  const c = doll.shoeColor;
  return (
    <>
      {[43, 57].map((x) => {
        switch (doll.shoes) {
          case "bot":
            return (
              <g key={x}>
                <rect x={x - 5} y={134} width={10} height={14} rx={3} fill={c} {...line} />
                <ellipse cx={x + (x < 50 ? -1 : 1)} cy={149} rx={9} ry={4.8} fill={c} {...line} />
              </g>
            );
          case "sandal":
            return (
              <g key={x}>
                <ellipse cx={x} cy={150} rx={8.5} ry={3.4} fill={skinOf(doll)} {...line} />
                <ellipse cx={x} cy={152} rx={8.5} ry={2.6} fill={c} {...line} strokeWidth={1.4} />
                <path d={`M${x - 5} 148l10 0`} stroke={c} strokeWidth={2} />
              </g>
            );
          default:
            return <ellipse key={x} cx={x} cy={149} rx={8.5} ry={4.8} fill={c} {...line} />;
        }
      })}
    </>
  );
}
const skinOf = (doll: Doll) => doll.skin;

/** Pakaian: bagian bawah (celana, rok) lalu bagian atas. */
function OutfitArt({ doll }: { doll: Doll }) {
  const a = doll.outfitColor;
  const b = doll.bottomColor;
  const pants = (hem: number, color = b) => <path d={`M34 104h14v${hem - 104}H34ZM52 104h14v${hem - 104}H52Z`} fill={color} {...line} />;
  switch (doll.outfit) {
    case "gaun":
      return <path d={TORSO.gaun} fill={a} {...line} />;
    case "rok":
      return (
        <g>
          <path d="M34 102h32l9 30H25Z" fill={b} {...line} />
          <rect x={34} y={76} width={32} height={30} rx={4} fill={a} {...line} />
        </g>
      );
    case "gaunPesta":
      return (
        <g>
          <path d={TORSO.gaunPesta} fill={a} {...line} />
          <path d="M22 118q8 7 16 0q8 7 16 0q8 7 16 0q6 5 12 0" fill="none" stroke="#fff" strokeWidth={2.4} opacity={0.7} />
          <rect x={35} y={98} width={30} height={6} fill={b} {...line} strokeWidth={1.6} />
          <path d="M50 98l-7-6v12ZM50 98l7-6v12Z" fill={b} {...line} strokeWidth={1.4} />
        </g>
      );
    case "kaos":
      return (
        <g>
          {pants(138)}
          <rect x={34} y={76} width={32} height={32} rx={4} fill={a} {...line} />
        </g>
      );
    case "kemeja":
      return (
        <g>
          {pants(138)}
          <rect x={34} y={76} width={32} height={32} rx={4} fill={a} {...line} />
          <path d="M42 76l8 10l8-10Z" fill="#fff" {...line} strokeWidth={1.6} />
          <path d="M50 86v22" stroke={INK} strokeWidth={1.4} />
          {[92, 99, 106].map((y) => <circle key={y} cx={50} cy={y} r={1.3} fill={INK} />)}
        </g>
      );
    case "overall":
      return (
        <g>
          <rect x={34} y={76} width={32} height={28} rx={4} fill={b} {...line} />
          {pants(136, a)}
          <rect x={34} y={96} width={32} height={10} fill={a} {...line} />
          <path d="M40 98V76M60 98V76" stroke={INK} strokeWidth={2} />
          <rect x={41} y={86} width={18} height={14} rx={2} fill={a} {...line} />
        </g>
      );
    case "jaket":
      return (
        <g>
          {pants(138)}
          <rect x={34} y={76} width={32} height={34} rx={5} fill={a} {...line} />
          <path d="M50 76v34" stroke={INK} strokeWidth={1.8} />
          <path d="M35 74q15 12 30 0l-4 -3q-11 7 -22 0Z" fill={shade(a, -0.2)} {...line} strokeWidth={1.4} />
          <rect x={35} y={104} width={30} height={6} rx={2} fill={shade(a, -0.2)} {...line} strokeWidth={1.4} />
          <circle cx={53} cy={96} r={1.6} fill="#facc15" />
        </g>
      );
    case "jas":
      return (
        <g>
          {pants(138)}
          <rect x={34} y={76} width={32} height={34} rx={4} fill="#fff" {...line} />
          <path d="M34 76h14l5 22l-5 12H34ZM66 76H52l-5 22l5 12h14Z" fill={a} {...line} />
          <path d="M44 76l6 12l6-12Z" fill="#fff" {...line} strokeWidth={1.4} />
          {[98, 104].map((y) => <circle key={y} cx={60} cy={y} r={1.4} fill={INK} />)}
        </g>
      );
    case "jersey":
      return (
        <g>
          <path d="M34 104h14v18H34ZM52 104h14v18H52Z" fill={b} {...line} />
          <rect x={34} y={76} width={32} height={32} rx={4} fill={a} {...line} />
          <path d="M34 84h32" stroke="#fff" strokeWidth={3} opacity={0.8} />
          <text x={50} y={103} textAnchor="middle" fontSize={15} fontWeight={800} fontFamily="sans-serif" fill="#fff" stroke={INK} strokeWidth={0.8}>7</text>
        </g>
      );
  }
}

const SLEEVE: Record<Doll["outfit"], [keyof Doll, number]> = {
  gaun: ["outfitColor", 10],
  rok: ["outfitColor", 13],
  gaunPesta: ["outfitColor", 8],
  kaos: ["outfitColor", 13],
  kemeja: ["outfitColor", 24],
  overall: ["bottomColor", 13],
  jaket: ["outfitColor", 26],
  jas: ["outfitColor", 26],
  jersey: ["outfitColor", 11],
};

function PatternArt({ doll, id }: { doll: Doll; id: string }) {
  if (doll.pattern === "polos") return null;
  const rows = Array.from({ length: 6 }, (_, j) => j);
  return (
    <g>
      <clipPath id={`c${id}`}>
        <path d={TORSO[doll.outfit]} />
      </clipPath>
      <g clipPath={`url(#c${id})`} fill="#fff" opacity={0.55}>
        {doll.pattern === "garis" && Array.from({ length: 8 }, (_, i) => <rect key={i} x={10} y={78 + i * 8} width={80} height={3.5} />)}
        {doll.pattern === "bintik" &&
          Array.from({ length: 30 }, (_, i) => <circle key={i} cx={22 + (i % 6) * 10 + (Math.floor(i / 6) % 2) * 5} cy={80 + Math.floor(i / 6) * 13} r={2.4} />)}
        {doll.pattern === "kotak" && (
          <g stroke="#fff" strokeWidth={2.2}>
            {Array.from({ length: 8 }, (_, i) => <path key={`v${i}`} d={`M${20 + i * 9} 70V140`} />)}
            {rows.map((j) => <path key={`h${j}`} d={`M10 ${80 + j * 10}H90`} />)}
          </g>
        )}
        {doll.pattern === "hati" && rows.flatMap((j) => [0, 1, 2, 3, 4].map((i) => heart(22 + i * 14 + (j % 2) * 7, 78 + j * 11, 0.95)))}
        {doll.pattern === "bintang" && rows.flatMap((j) => [0, 1, 2, 3, 4].map((i) => star(22 + i * 14 + (j % 2) * 7, 82 + j * 11, 4)))}
      </g>
    </g>
  );
}

/** Boneka dalam kotak 100 x 170, titik awal di kiri atas. */
export function DollArt({ doll, anim = "idle" }: { doll: Doll; anim?: Anim }) {
  const id = useId().replace(/:/g, "");
  const [sleeveKey, sleeveLen] = SLEEVE[doll.outfit];
  const sleeve = doll[sleeveKey] as string;
  const face = anim === "happy" ? "tertawa" : doll.mouth;
  const royal = royalOf(doll.royal);
  const tail = royal?.gown === "ekor";

  return (
    <g className={`doll a-${anim}`}>
      <g transform="translate(0,14)">
        {royal ? <RoyalBack def={royal} /> : <BackArt doll={doll} />}
        <HairBack doll={doll} />

        {/* kaki dan sepatu */}
        {!tail && (
          <>
            <rect x={40} y={120} width={8} height={28} rx={3} fill={doll.skin} {...line} />
            <rect x={52} y={120} width={8} height={28} rx={3} fill={doll.skin} {...line} />
            <Shoes doll={doll} />
          </>
        )}

        {/* lengan */}
        {(["arm-l", "arm-r"] as const).map((cls) => {
          const x = cls === "arm-l" ? 25 : 66;
          return (
            <g key={cls} className={cls}>
              <rect x={x} y={78} width={9} height={30} rx={4.5} fill={doll.skin} {...line} />
              <rect x={x} y={78} width={9} height={sleeveLen} rx={4} fill={sleeve} {...line} />
            </g>
          );
        })}

        {royal ? (
          <>
            <RoyalBody def={royal} />
            <RoyalProp def={royal} skin={doll.skin} />
          </>
        ) : (
          <>
            <OutfitArt doll={doll} />
            <PatternArt doll={doll} id={id} />
            <NeckArt doll={doll} />
            {doll.back === "ransel" && (
              <path d="M40 78l-2 20M60 78l2 20" stroke={doll.accentColor} strokeWidth={3} strokeLinecap="round" />
            )}
          </>
        )}

        {/* kepala */}
        <circle cx={23} cy={50} r={4.5} fill={doll.skin} {...line} />
        <circle cx={77} cy={50} r={4.5} fill={doll.skin} {...line} />
        <circle cx={50} cy={46} r={27} fill={doll.skin} {...line} />
        <circle cx={33} cy={57} r={4.5} fill="#fb7185" opacity={0.4} />
        <circle cx={67} cy={57} r={4.5} fill="#fb7185" opacity={0.4} />
        <FaceExtra type={doll.face} />
        <Eyes doll={doll} />
        <Brows type={doll.brows} />
        <Mouth type={face} />
        <GlassesArt type={doll.glasses} />

        <HairFront doll={doll} />
        {royal ? <RoyalCrown def={royal} /> : <HatArt doll={doll} />}
        {royal && <RoyalSparkles def={royal} />}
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
      viewBox={zoom === "head" ? "6 -8 88 100" : `-4 -2 ${DOLL_W + 8} ${DOLL_H + 4}`}
      role="img"
      aria-label={label ?? `Boneka ${doll.name}`}
      className="doll-svg"
    >
      <DollArt doll={doll} />
    </svg>
  );
}
