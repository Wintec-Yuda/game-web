import { shade } from "@/lib/doll";
import type { Royal } from "@/lib/royal";

const INK = "#27304a";
const line = { stroke: INK, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const thin = { stroke: INK, strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const star = (x: number, y: number, r: number, key?: string) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * d).toFixed(1)},${(y + Math.sin(a) * d).toFixed(1)}`;
  });
  return <polygon key={key ?? `${x}${y}`} points={pts.join(" ")} />;
};

const ermine = (y: number) => (
  <g>
    <path d={`M14 ${y}Q50 ${y + 10} 86 ${y}L88 ${y + 7}Q50 ${y + 18} 12 ${y + 7}Z`} fill="#fff" {...thin} />
    {[24, 38, 50, 62, 76].map((x) => (
      <circle key={x} cx={x} cy={y + 8 + (Math.abs(x - 50) > 20 ? -2 : 1)} r={1.3} fill={INK} />
    ))}
  </g>
);

/** Jubah dan sayap, digambar di belakang boneka. */
export function RoyalBack({ def }: { def: Royal }) {
  return (
    <>
      {def.wings && (
        <g {...line} opacity={0.95}>
          <path d="M34 80C4 36 -8 68 6 92C14 106 28 106 36 98Z" fill={shade(def.wings, 0.4)} />
          <path d="M66 80C96 36 108 68 94 92C86 106 72 106 64 98Z" fill={shade(def.wings, 0.4)} />
          <path d="M34 94C16 92 8 100 16 112C24 120 34 110 36 102Z" fill={def.wings} />
          <path d="M66 94C84 92 92 100 84 112C76 120 66 110 64 102Z" fill={def.wings} />
          <path d="M30 84C20 70 12 70 10 80M70 84C80 70 88 70 90 80" fill="none" stroke="#fff" strokeWidth={1.6} opacity={0.8} />
        </g>
      )}
      {def.cape && (
        <g>
          <path d="M34 76h32l24 68Q50 156 10 144Z" fill={def.cape} {...line} />
          <path d="M40 82h20l12 56Q50 146 28 138Z" fill={shade(def.cape, -0.3)} opacity={0.5} />
          {ermine(140)}
        </g>
      )}
    </>
  );
}

function Gem({ x, y, r = 3, color }: { x: number; y: number; r?: number; color: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} stroke={INK} strokeWidth={1.2} />
      <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#fff" opacity={0.8} />
    </g>
  );
}

/** Pakaian kerajaan: gaun, ekor duyung, tutu peri, jas raja, atau jas pangeran. */
export function RoyalBody({ def }: { def: Royal }) {
  const { main, sub, trim, gem } = def;
  switch (def.gown) {
    case "besar":
      return (
        <g>
          <path d="M30 100Q50 108 70 100L96 148Q50 160 4 148Z" fill={sub} {...line} />
          <path d="M34 102Q50 110 66 102L90 148Q50 158 10 148Z" fill={main} {...line} />
          <path d="M26 128q8 7 16 0q8 7 16 0q8 7 16 0q6 5 12 0" fill="none" stroke={trim} strokeWidth={2.6} opacity={0.9} />
          <path d="M10 148Q50 158 90 148" fill="none" stroke={trim} strokeWidth={4} strokeLinecap="round" />
          <g fill={trim} opacity={0.9}>{[[24, 140, 3], [74, 138, 3], [50, 146, 3.4], [38, 118, 2.4], [62, 116, 2.4]].map(([x, y, r]) => star(x, y, r))}</g>
          <path d="M36 76h28l3 28q-17 8-34 0Z" fill={main} {...line} />
          <path d="M40 76q10 9 20 0" fill="none" stroke={trim} strokeWidth={2.4} />
          <rect x={35} y={98} width={30} height={5.5} rx={2} fill={trim} {...thin} />
          <Gem x={50} y={89} color={gem} />
        </g>
      );
    case "anggun":
      return (
        <g>
          <path d="M36 76h28l4 30Q80 128 78 148Q50 156 22 148Q20 128 32 106Z" fill={main} {...line} />
          <path d="M48 104L58 150Q50 152 42 150Z" fill={sub} opacity={0.75} />
          <path d="M22 148Q50 156 78 148" fill="none" stroke={trim} strokeWidth={4} strokeLinecap="round" />
          <path d="M40 76l10 14l10-14" fill="none" stroke={trim} strokeWidth={2.4} />
          <rect x={34} y={98} width={32} height={5.5} rx={2} fill={trim} {...thin} />
          <Gem x={50} y={92} r={3.2} color={gem} />
          <g fill={trim} opacity={0.9}>{[[34, 128, 2.6], [66, 126, 2.6], [50, 136, 3], [44, 116, 2]].map(([x, y, r]) => star(x, y, r))}</g>
        </g>
      );
    case "ekor":
      return (
        <g>
          <path d="M36 96q14 6 28 0C74 124 66 140 60 148L74 156Q60 158 50 150Q40 158 26 156L40 148C34 140 26 124 36 96Z" fill={sub} {...line} />
          <g fill="none" stroke="#fff" strokeWidth={1.6} opacity={0.55}>
            {[104, 116, 128, 140].map((y, i) => <path key={y} d={`M${36 + i * 1.5} ${y}q7 6 14 0q7 6 14 0`} />)}
          </g>
          <path d="M36 76h28v18q-14 8-28 0Z" fill={main} {...line} />
          <path d="M36 84q7 6 14 0q7 6 14 0" fill="none" stroke={trim} strokeWidth={2} />
          <path d="M36 94q14 8 28 0" fill="none" stroke={trim} strokeWidth={3.4} />
          <Gem x={50} y={89} color={gem} />
        </g>
      );
    case "tutu":
      return (
        <g>
          <path d="M28 104Q50 94 72 104L88 126Q50 138 12 126Z" fill={sub} {...line} />
          <path d="M32 106Q50 98 68 106L80 124Q50 132 20 124Z" fill={shade(sub, 0.35)} {...thin} />
          <g fill="#fff" opacity={0.75}>{[[24, 124], [38, 128], [50, 129], [62, 128], [76, 124]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.6} />)}</g>
          <path d="M36 76h28l2 28H34Z" fill={main} {...line} />
          <path d="M40 76q10 8 20 0" fill="none" stroke={trim} strokeWidth={2.2} />
          <rect x={33} y={100} width={34} height={5} rx={2} fill={trim} {...thin} />
          <Gem x={50} y={90} r={3} color={gem} />
        </g>
      );
    case "raja":
      return (
        <g>
          <path d="M32 76h36l4 56H28Z" fill={main} {...line} />
          <path d="M44 76h12v56H44Z" fill={trim} {...thin} />
          <g fill="#fff" opacity={0.85}>{[88, 98, 108, 118].map((y) => <circle key={y} cx={50} cy={y} r={1.8} fill={sub} />)}</g>
          <path d="M28 132h44" stroke={trim} strokeWidth={4} strokeLinecap="round" />
          <rect x={32} y={102} width={36} height={6} rx={2} fill={sub} {...thin} />
          <Gem x={50} y={105} r={3.4} color={gem} />
          <path d="M33 77q17 14 34 0v9q-17 12-34 0Z" fill="#fff" {...thin} />
          {[40, 46, 54, 60].map((x) => <circle key={x} cx={x} cy={84 + (x === 46 || x === 54 ? 2 : 0)} r={1.2} fill={INK} />)}
        </g>
      );
    default:
      return (
        <g>
          <path d="M34 104h14v34H34ZM52 104h14v34H52Z" fill={sub} {...line} />
          <rect x={34} y={76} width={32} height={34} rx={4} fill={main} {...line} />
          <path d="M34 78L66 108" stroke={trim} strokeWidth={5} />
          <path d="M34 78L66 108" stroke={sub} strokeWidth={1.6} opacity={0.6} />
          <rect x={34} y={104} width={32} height={5} fill={trim} {...thin} />
          <Gem x={50} y={106.5} r={2.6} color={gem} />
          {[88, 96].map((y) => <circle key={y} cx={56} cy={y - 4} r={1.6} fill={trim} stroke={INK} strokeWidth={0.8} />)}
          {[35, 65].map((x) => <ellipse key={x} cx={x} cy={78} rx={6} ry={3.2} fill={trim} {...thin} />)}
          <path d="M42 76l8 8l8-8Z" fill="#fff" {...thin} />
        </g>
      );
  }
}

/** Mahkota atau tiara, digambar di atas rambut. */
export function RoyalCrown({ def }: { def: Royal }) {
  const c = def.crownColor;
  const g = def.gem;
  const arc = (n: number) => Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    return { x: 29 + 42 * t, y: 30 - 13 * Math.sin(Math.PI * t), a: -62 + 124 * t, i };
  });
  switch (def.crown) {
    case "raja":
      return (
        <g>
          <path d="M27 31L28 4L39 17L50 -2L61 17L72 4L73 31Z" fill={c} {...line} />
          <rect x={27} y={27} width={46} height={6} rx={2} fill={shade(c, -0.2)} {...thin} />
          {[36, 50, 64].map((x) => <Gem key={x} x={x} y={30} r={2.6} color={g} />)}
          {[[28, 4], [50, -2], [72, 4]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={3} fill="#fff" stroke={INK} strokeWidth={1.2} />)}
        </g>
      );
    case "ratu":
      return (
        <g>
          <path d="M28 31L29 10Q40 12 40 22Q50 0 60 22Q60 12 71 10L72 31Z" fill={c} {...line} />
          <rect x={28} y={27} width={44} height={6} rx={2} fill={shade(c, -0.2)} {...thin} />
          <Gem x={50} y={16} r={3.6} color={g} />
          {[[29, 10], [71, 10], [50, 2]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.8} fill="#fff" stroke={INK} strokeWidth={1.1} />)}
          {[36, 64].map((x) => <Gem key={x} x={x} y={30} r={2.2} color={g} />)}
        </g>
      );
    case "bulan":
      return (
        <g>
          <path d="M28 31Q50 17 72 31" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <path d="M28 31Q50 17 72 31" fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" />
          <path d="M52 3a11 11 0 1 0 0 22a8.5 8.5 0 1 1 0-22Z" fill={c} {...line} />
          <g fill={g} stroke={INK} strokeWidth={0.8}>{star(62, 12, 4)}{star(38, 20, 3)}</g>
        </g>
      );
    case "bintang":
      return (
        <g>
          <path d="M28 31Q50 17 72 31" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <path d="M28 31Q50 17 72 31" fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" />
          <g fill={c} stroke={INK} strokeWidth={1.6} strokeLinejoin="round">{star(50, 12, 13)}</g>
          <Gem x={50} y={13} r={3} color={g} />
          {[33, 67].map((x) => <Gem key={x} x={x} y={27} r={2.2} color={g} />)}
        </g>
      );
    case "daun":
      return (
        <g>
          {arc(7).map(({ x, y, a, i }) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={6.5} ry={3.2} transform={`rotate(${a} ${x} ${y})`} fill={c} stroke={INK} strokeWidth={1.4} />
              {i % 2 === 1 && <circle cx={x} cy={y - 4} r={2.6} fill={g} stroke={INK} strokeWidth={1} />}
            </g>
          ))}
        </g>
      );
    case "kerang":
      return (
        <g>
          {arc(5).map(({ x, y, a, i }) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${a * 0.55})`}>
              <path d={i === 2 ? "M0 4L-9-12Q0-18 9-12Z" : "M0 4L-6-8Q0-12 6-8Z"} fill={c} {...thin} />
              <path d={i === 2 ? "M0 4L-3-13M0 4L3-13M0 4V-14" : "M0 4L-2-9M0 4L2-9"} stroke={INK} strokeWidth={0.9} opacity={0.5} fill="none" />
            </g>
          ))}
          <circle cx={50} cy={22} r={3.4} fill="#fff" stroke={INK} strokeWidth={1.2} />
        </g>
      );
    case "bunga":
      return (
        <g>
          {arc(6).map(({ x, y, i }) => (
            <g key={i}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 4.4} cy={y + Math.sin((a * Math.PI) / 180) * 4.4} r={3.3} fill={i % 2 ? g : c} stroke={INK} strokeWidth={1} />
              ))}
              <circle cx={x} cy={y} r={2.4} fill="#fde047" stroke={INK} strokeWidth={0.9} />
            </g>
          ))}
        </g>
      );
    default:
      return (
        <g>
          <path d="M30 31L34 18L42 26L50 12L58 26L66 18L70 31Q50 24 30 31Z" fill={c} {...line} />
          <Gem x={50} y={21} r={3.2} color={g} />
          {[36, 64].map((x) => <Gem key={x} x={x} y={26} r={1.8} color={g} />)}
        </g>
      );
  }
}

/** Tongkat atau pedang di tangan kanan boneka. */
export function RoyalProp({ def, skin }: { def: Royal; skin: string }) {
  if (def.prop === "none") return null;
  const gold = "#facc15";
  const staff = (color: string, top = 52) => (
    <path d={`M78 ${top}V150`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
  );
  return (
    <g>
      {def.prop === "pedang" ? (
        <g>
          <path d="M76 38h4v60h-4Z" fill="#e2e8f0" {...thin} />
          <path d="M76 38l2-6l2 6Z" fill="#e2e8f0" {...thin} />
          <rect x={71} y={98} width={14} height={4} rx={2} fill={gold} {...thin} />
          <rect x={76} y={102} width={4} height={10} rx={1.5} fill="#b45309" {...thin} />
        </g>
      ) : (
        <>
          {staff(gold)}
          <path d="M78 52V150" stroke={gold} strokeWidth={2.6} strokeLinecap="round" />
          {def.prop === "tongkatBintang" && <g fill={def.gem} stroke={INK} strokeWidth={1.6} strokeLinejoin="round">{star(78, 44, 11)}</g>}
          {def.prop === "tongkatBunga" && (
            <g>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={78 + Math.cos((a * Math.PI) / 180) * 6.5} cy={46 + Math.sin((a * Math.PI) / 180) * 6.5} r={5} fill={def.crownColor} stroke={INK} strokeWidth={1.2} />
              ))}
              <circle cx={78} cy={46} r={3.6} fill="#fde047" stroke={INK} strokeWidth={1.2} />
            </g>
          )}
          {def.prop === "orb" && (
            <g>
              <circle cx={78} cy={44} r={7} fill={def.gem} stroke={INK} strokeWidth={1.6} />
              <circle cx={75.5} cy={41.5} r={2} fill="#fff" opacity={0.8} />
              <path d="M78 30v6M75 33h6" stroke={gold} strokeWidth={2.4} strokeLinecap="round" />
            </g>
          )}
          {def.prop === "trisula" && (
            <path d="M70 34V46Q78 52 86 46V34M78 28V52M70 34l0-3M86 34l0-3" fill="none" stroke={gold} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          )}
        </>
      )}
      <circle cx={75} cy={106} r={4.6} fill={skin} {...line} />
    </g>
  );
}

/** Kilau bintang kecil di sekitar boneka kerajaan. */
export function RoyalSparkles({ def }: { def: Royal }) {
  return (
    <g fill={def.trim === "#fff" ? "#fde047" : def.trim} stroke={INK} strokeWidth={0.8} className="kilau">
      {star(9, 32, 5, "a")}
      {star(92, 74, 4, "b")}
      {star(14, 118, 3.4, "c")}
    </g>
  );
}
