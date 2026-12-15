import type { ReactNode } from "react";
import type { Doll } from "./doll";
import { shade } from "./doll";
import { DOLL_H, DOLL_W, DollArt, type Anim } from "@/components/DollArt";

export type Kind =
  | "balon" | "kue" | "kado" | "bendera" | "meja" | "speaker" | "tanaman"
  | "kompor" | "kulkas" | "jam"
  | "wortel" | "tomat" | "brokoli" | "apel" | "pisang" | "jeruk"
  | "hidangan" | "doll";

export interface ItemState {
  lit?: boolean;
  blown?: boolean;
  on?: boolean;
  open?: boolean;
  pot?: Kind[];
  cooking?: boolean;
  soup?: string;
  anim?: Anim;
  bump?: boolean;
}

export interface Item {
  id: number;
  kind: Kind;
  variant?: string;
  x: number;
  y: number;
  scale: number;
  rot: number;
  state: ItemState;
  doll?: Doll;
}

export type RoomId = "pesta" | "dapur";

export const INGREDIENTS = {
  wortel: { name: "Wortel", color: "#fb923c", veg: true },
  tomat: { name: "Tomat", color: "#ef4444", veg: true },
  brokoli: { name: "Brokoli", color: "#22c55e", veg: true },
  apel: { name: "Apel", color: "#dc2626", veg: false },
  pisang: { name: "Pisang", color: "#fde047", veg: false },
  jeruk: { name: "Jeruk", color: "#f59e0b", veg: false },
} as const;
export type Ingredient = keyof typeof INGREDIENTS;
export const isIngredient = (kind: Kind): kind is Ingredient => kind in INGREDIENTS;

const INK = "#27304a";
const S = { stroke: INK, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

interface Def {
  name: string;
  /** Ukuran kotak gambar. */
  w: number;
  h: number;
  /** Skala awal saat ditaruh di ruangan. */
  start?: number;
  /** Barang dinding digambar di belakang semuanya. */
  wall?: boolean;
  /** Geser urutan gambar (meja: barang di atasnya harus tampil di depan). */
  sortOffset?: number;
  render: (props: { variant?: string; state: ItemState; doll?: Doll }) => ReactNode;
}

const note = (x: number, delay: number) => (
  <text className="note" x={x} y={0} fontSize={16} fill="#ec4899" style={{ animationDelay: `${delay}s` }}>♪</text>
);

function mixHex(colors: string[]) {
  const sum = [0, 0, 0];
  for (const c of colors) {
    const n = parseInt(c.slice(1), 16);
    sum[0] += (n >> 16) & 255;
    sum[1] += (n >> 8) & 255;
    sum[2] += n & 255;
  }
  return `#${sum.map((v) => Math.round(v / colors.length).toString(16).padStart(2, "0")).join("")}`;
}
export const mixColors = mixHex;

export const DEFS: Record<Kind, Def> = {
  doll: {
    name: "Boneka",
    w: DOLL_W,
    h: DOLL_H,
    start: 0.75,
    render: ({ doll, state }) => doll && <DollArt doll={doll} anim={state.anim} />,
  },
  balon: {
    name: "Balon",
    w: 30,
    h: 58,
    start: 1.3,
    render: ({ variant = "#ef4444", state }) => (
      <g className={state.bump ? "a-bounce" : undefined}>
        <path d="M15 35l-4 6h8Z" fill={variant} {...S} />
        <ellipse cx={15} cy={18} rx={13} ry={17} fill={variant} {...S} />
        <ellipse cx={10} cy={11} rx={3} ry={5} fill="#fff" opacity={0.5} />
        <path d="M15 41q-6 6 0 11t0 5" fill="none" stroke={INK} strokeWidth={1.5} />
      </g>
    ),
  },
  kue: {
    name: "Kue",
    w: 64,
    h: 62,
    start: 1.4,
    render: ({ state }) => (
      <g>
        <ellipse cx={32} cy={57} rx={31} ry={5} fill="#e5e7eb" {...S} />
        <rect x={6} y={38} width={52} height={19} rx={5} fill="#f9a8d4" {...S} />
        <rect x={14} y={26} width={36} height={14} rx={4} fill="#fef3c7" {...S} />
        <path d="M6 43q6 8 13 0t13 0t13 0t13 0" fill="none" stroke="#fff" strokeWidth={3} />
        <rect x={29} y={14} width={6} height={13} rx={2} fill="#60a5fa" {...S} />
        {state.lit && (
          <g className="flicker">
            <path d="M32 0q7 8 0 14q-7-6 0-14Z" fill="#fb923c" {...S} strokeWidth={1.4} />
            <path d="M32 6q3 4 0 7q-3-3 0-7Z" fill="#fde047" />
          </g>
        )}
        {state.blown && <path className="smoke" d="M32 13q-6-4 0-8t0-8" fill="none" stroke="#9ca3af" strokeWidth={2} />}
      </g>
    ),
  },
  kado: {
    name: "Kado",
    w: 40,
    h: 40,
    start: 1.4,
    render: ({ variant = "#ef4444" }) => (
      <g>
        <rect x={4} y={14} width={32} height={25} fill={variant} {...S} />
        <rect x={2} y={10} width={36} height={8} rx={2} fill={shade(variant, -0.15)} {...S} />
        <rect x={17} y={10} width={6} height={29} fill="#fde047" {...S} strokeWidth={1.5} />
        <ellipse cx={13} cy={6} rx={8} ry={5} fill="#fde047" {...S} />
        <ellipse cx={27} cy={6} rx={8} ry={5} fill="#fde047" {...S} />
      </g>
    ),
  },
  bendera: {
    name: "Bendera",
    w: 150,
    h: 40,
    start: 1.2,
    wall: true,
    render: () => {
      const colors = ["#ef4444", "#facc15", "#38bdf8", "#4ade80", "#c084fc", "#fb923c", "#f472b6"];
      return (
        <g>
          <path d="M0 4Q75 34 150 4" fill="none" stroke={INK} strokeWidth={2} />
          {colors.map((color, i) => {
            const t = (i + 0.7) / (colors.length + 0.4);
            const x = 150 * t;
            const y = 4 + 2 * (1 - t) * t * 30;
            return <path key={color} d={`M${x - 8} ${y}h16l-8 17Z`} fill={color} {...S} strokeWidth={1.6} />;
          })}
        </g>
      );
    },
  },
  meja: {
    name: "Meja",
    w: 130,
    h: 62,
    start: 1.1,
    sortOffset: -50,
    render: () => (
      <g>
        <rect x={10} y={10} width={10} height={52} fill="#a16a3f" {...S} />
        <rect x={110} y={10} width={10} height={52} fill="#a16a3f" {...S} />
        <rect x={0} y={0} width={130} height={13} rx={5} fill="#c08457" {...S} />
      </g>
    ),
  },
  speaker: {
    name: "Speaker",
    w: 46,
    h: 70,
    start: 1.3,
    render: ({ state }) => (
      <g>
        <rect x={2} y={2} width={42} height={66} rx={8} fill="#374151" {...S} />
        <circle cx={23} cy={20} r={6} fill="#1f2937" {...S} strokeWidth={1.5} />
        <g className={state.on ? "pulse" : undefined}>
          <circle cx={23} cy={46} r={14} fill="#1f2937" {...S} />
          <circle cx={23} cy={46} r={6} fill="#6b7280" {...S} strokeWidth={1.5} />
        </g>
        {state.on && (
          <g>
            <g transform="translate(40,10)">{note(0, 0)}</g>
            <g transform="translate(-6,22)">{note(0, 0.6)}</g>
          </g>
        )}
      </g>
    ),
  },
  tanaman: {
    name: "Tanaman",
    w: 44,
    h: 70,
    start: 1.3,
    render: () => (
      <g>
        <path d="M22 44C10 36 8 18 16 4C26 14 26 34 22 44Z" fill="#22c55e" {...S} />
        <path d="M22 44C34 36 38 20 30 8C20 18 18 34 22 44Z" fill="#16a34a" {...S} />
        <path d="M22 46C4 46 0 34 4 26C14 28 22 36 22 46Z" fill="#4ade80" {...S} />
        <path d="M9 46h26l-4 24H13Z" fill="#c2410c" {...S} />
        <rect x={7} y={42} width={30} height={7} rx={2} fill="#ea580c" {...S} />
      </g>
    ),
  },
  kompor: {
    name: "Kompor",
    w: 100,
    h: 92,
    start: 1.2,
    sortOffset: -10,
    render: ({ state }) => {
      const pot = state.pot ?? [];
      const content = pot.length ? mixHex(pot.map((p) => (isIngredient(p) ? INGREDIENTS[p].color : "#888888"))) : "#374151";
      return (
        <g>
          <rect x={4} y={34} width={92} height={56} rx={6} fill="#e5e7eb" {...S} />
          <rect x={0} y={28} width={100} height={10} rx={4} fill="#9ca3af" {...S} />
          <rect x={18} y={52} width={64} height={30} rx={4} fill="#1f2937" {...S} />
          <rect x={24} y={46} width={52} height={4} rx={2} fill="#6b7280" />
          {[16, 84].map((x) => <circle key={x} cx={x} cy={44} r={3.2} fill="#6b7280" stroke={INK} strokeWidth={1.4} />)}
          {state.cooking && (
            <g className="flicker">
              {[36, 50, 64].map((x) => <path key={x} d={`M${x} 31q4 -7 0 -10q-4 3 0 10Z`} fill="#fb923c" {...S} strokeWidth={1.2} />)}
            </g>
          )}
          <rect x={26} y={6} width={48} height={24} rx={6} fill="#6b7280" {...S} />
          <rect x={18} y={12} width={10} height={6} rx={3} fill="#6b7280" {...S} />
          <rect x={72} y={12} width={10} height={6} rx={3} fill="#6b7280" {...S} />
          <ellipse cx={50} cy={7} rx={24} ry={5} fill={content} {...S} />
          {pot.map((p, i) => (
            <circle key={i} cx={38 + i * 12} cy={4} r={5.5} fill={isIngredient(p) ? INGREDIENTS[p].color : "#999"} stroke={INK} strokeWidth={1.4} />
          ))}
          {state.cooking && (
            <g fill="none" stroke="#9ca3af" strokeWidth={2.4} strokeLinecap="round">
              {[38, 50, 62].map((x, i) => <path key={x} className="steam" style={{ animationDelay: `${i * 0.3}s` }} d={`M${x} -2q-5 -6 0 -12t0 -10`} />)}
            </g>
          )}
        </g>
      );
    },
  },
  kulkas: {
    name: "Kulkas",
    w: 64,
    h: 124,
    start: 1.1,
    render: ({ state }) => (
      <g>
        <rect x={2} y={2} width={60} height={120} rx={8} fill="#dbeafe" {...S} />
        {state.open ? (
          <g>
            <rect x={8} y={8} width={48} height={108} rx={4} fill="#f8fafc" {...S} strokeWidth={1.6} />
            {[38, 68, 96].map((y) => <path key={y} d={`M8 ${y}h48`} stroke="#9ca3af" strokeWidth={2} />)}
            <circle cx={20} cy={30} r={6} fill="#ef4444" /><circle cx={36} cy={60} r={6} fill="#fb923c" /><circle cx={24} cy={88} r={6} fill="#22c55e" />
            <rect x={38} y={76} width={12} height={18} rx={3} fill="#60a5fa" />
          </g>
        ) : (
          <g>
            <path d="M2 46h60" stroke={INK} strokeWidth={2} />
            <rect x={50} y={16} width={4} height={22} rx={2} fill="#6b7280" />
            <rect x={50} y={56} width={4} height={34} rx={2} fill="#6b7280" />
          </g>
        )}
      </g>
    ),
  },
  jam: {
    name: "Jam",
    w: 44,
    h: 44,
    start: 1.3,
    wall: true,
    render: () => (
      <g>
        <circle cx={22} cy={22} r={20} fill="#fff" {...S} />
        {[0, 90, 180, 270].map((a) => <path key={a} d="M22 5v4" stroke={INK} strokeWidth={2} transform={`rotate(${a} 22 22)`} />)}
        <path d="M22 22V11M22 22l8 5" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      </g>
    ),
  },
  wortel: {
    name: "Wortel",
    w: 32,
    h: 46,
    start: 1.4,
    render: () => (
      <g>
        <path d="M16 46L6 14Q16 6 26 14Z" fill="#fb923c" {...S} />
        <path d="M16 10q-9-8-5-10q4 0 5 6q1-6 5-6q4 2-5 10Z" fill="#22c55e" {...S} strokeWidth={1.5} />
      </g>
    ),
  },
  tomat: {
    name: "Tomat",
    w: 32,
    h: 32,
    start: 1.4,
    render: () => (
      <g>
        <circle cx={16} cy={18} r={14} fill="#ef4444" {...S} />
        <path d="M16 6l4 4h-8Zm-6 4l6 2m8-2l-6 2" fill="#22c55e" stroke="#16a34a" strokeWidth={2} strokeLinejoin="round" />
      </g>
    ),
  },
  brokoli: {
    name: "Brokoli",
    w: 34,
    h: 40,
    start: 1.4,
    render: () => (
      <g>
        <rect x={13} y={22} width={8} height={17} rx={2} fill="#86efac" {...S} />
        <circle cx={10} cy={17} r={8.5} fill="#16a34a" {...S} />
        <circle cx={24} cy={17} r={8.5} fill="#16a34a" {...S} />
        <circle cx={17} cy={10} r={8.5} fill="#22c55e" {...S} />
      </g>
    ),
  },
  apel: {
    name: "Apel",
    w: 32,
    h: 34,
    start: 1.4,
    render: () => (
      <g>
        <path d="M16 10C6 2 -2 14 4 24C8 32 13 33 16 31C19 33 24 32 28 24C34 14 26 2 16 10Z" fill="#dc2626" {...S} />
        <path d="M16 10q0-5 3-8" stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />
        <path d="M18 6q6-5 10-1q-4 5-10 1Z" fill="#22c55e" {...S} strokeWidth={1.4} />
      </g>
    ),
  },
  pisang: {
    name: "Pisang",
    w: 40,
    h: 34,
    start: 1.4,
    render: () => (
      <path d="M4 8Q8 30 32 30Q38 30 38 26Q22 26 14 6Q10 2 4 8Z" fill="#fde047" {...S} />
    ),
  },
  jeruk: {
    name: "Jeruk",
    w: 32,
    h: 32,
    start: 1.4,
    render: () => (
      <g>
        <circle cx={16} cy={18} r={14} fill="#fb923c" {...S} />
        <path d="M16 5q6-4 10 0q-4 5-10 0Z" fill="#22c55e" {...S} strokeWidth={1.4} />
      </g>
    ),
  },
  hidangan: {
    name: "Hidangan",
    w: 52,
    h: 40,
    start: 1.3,
    render: ({ state }) => (
      <g>
        <path d="M2 18h48q0 22-24 22T2 18Z" fill="#f3f4f6" {...S} />
        <ellipse cx={26} cy={18} rx={24} ry={6} fill={state.soup ?? "#f59e0b"} {...S} />
        <g fill="none" stroke="#9ca3af" strokeWidth={2} strokeLinecap="round">
          <path className="steam" d="M18 10q-4-5 0-9" />
          <path className="steam" style={{ animationDelay: "0.4s" }} d="M32 10q-4-5 0-9" />
        </g>
      </g>
    ),
  },
};

export interface RackEntry {
  kind: Kind;
  variant?: string;
}

const common: RackEntry[] = [{ kind: "tanaman" }, { kind: "meja" }];

export const RACK: Record<RoomId, RackEntry[]> = {
  pesta: [
    { kind: "balon", variant: "#ef4444" },
    { kind: "balon", variant: "#38bdf8" },
    { kind: "balon", variant: "#facc15" },
    { kind: "balon", variant: "#4ade80" },
    { kind: "kue" },
    { kind: "kado", variant: "#ef4444" },
    { kind: "kado", variant: "#6366f1" },
    { kind: "bendera" },
    { kind: "speaker" },
    ...common,
  ],
  dapur: [
    { kind: "kompor" },
    { kind: "kulkas" },
    { kind: "jam" },
    { kind: "wortel" },
    { kind: "tomat" },
    { kind: "brokoli" },
    { kind: "apel" },
    { kind: "pisang" },
    { kind: "jeruk" },
    ...common,
  ],
};

export const ROOM_NAME: Record<RoomId, string> = { pesta: "Ruang Pesta", dapur: "Dapur" };
