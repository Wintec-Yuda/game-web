import { COLORS } from "@/lib/words";

export interface Look {
  color: string;
  eyes: 1 | 2 | 3;
  top: "horns" | "antenna" | "tuft" | "crown";
}
export type Mood = "idle" | "talk" | "eat" | "yum" | "hot" | "cold" | "sour" | "no" | "sick";

const EYES = { 1: [[100, 82, 26]], 2: [[75, 84, 19], [125, 84, 19]], 3: [[62, 90, 14], [100, 72, 17], [138, 90, 14]] };
const BODY: Partial<Record<Mood, string>> = { hot: "#ef6c4a", cold: "#93c5fd", sour: "#c3d94e", sick: "#a7c4a0" };

export default function Monster({ look, mood = "idle", size = 200, wear = {} }: { look: Look; mood?: Mood; size?: number; wear?: Record<string, string> }) {
  const body = BODY[mood] ?? look.color;
  const open = mood === "eat" || mood === "hot" ? 22 : mood === "yum" ? 17 : mood === "sour" ? 5 : mood === "talk" ? 14 : 9;
  const happy = mood === "yum";
  const c = (k: string) => COLORS[wear[k]];
  return (
    <svg className={`monster m-${mood}`} width={size} height={size * 1.1} viewBox="0 0 200 220" aria-hidden="true">
      <g className="m-body">
        {look.top === "horns" && <path d="M50 55L32 12l46 28zM150 55l18-43-46 28z" fill="#f59e0b" />}
        {look.top === "antenna" && <g stroke={look.color} strokeWidth="6"><path d="M78 45L60 12M122 45l18-33" /><circle cx="60" cy="12" r="8" fill="#facc15" stroke="none" /><circle cx="140" cy="12" r="8" fill="#facc15" stroke="none" /></g>}
        {look.top === "tuft" && <path d="M80 42L74 14l18 18 8-28 8 28 18-18-6 28z" fill={look.color} />}
        <ellipse cx="70" cy="202" rx="28" ry="13" fill={look.color} />
        <ellipse cx="130" cy="202" rx="28" ry="13" fill={look.color} />
        <ellipse className="m-arm l" cx="22" cy="130" rx="14" ry="30" fill={body} />
        <ellipse className="m-arm r" cx="178" cy="130" rx="14" ry="30" fill={body} />
        <ellipse cx="100" cy="118" rx="80" ry="84" fill={body} />
        <ellipse cx="100" cy="162" rx="46" ry="30" fill="#ffffff55" />
        {EYES[look.eyes].map(([x, y, r]) =>
          happy ? (
            <path key={x} d={`M${x - r} ${y + 4}Q${x} ${y - r} ${x + r} ${y + 4}`} fill="none" stroke="#27304a" strokeWidth="6" strokeLinecap="round" />
          ) : (
            <g key={x} className="m-eye">
              <circle cx={x} cy={y} r={r} fill="#fff" />
              <circle cx={x} cy={y + 3} r={r * 0.45} fill="#27304a" />
              <circle cx={x + r * 0.18} cy={y - r * 0.05} r={r * 0.14} fill="#fff" />
            </g>
          ),
        )}
        <ellipse className="m-mouth" cx="100" cy="135" rx={mood === "sour" ? 8 : 28} ry={open} fill="#3b1d4a" />
        {open > 8 && mood !== "sour" && <path d={`M84 ${136 - open * 0.8}l7 8 7-9M105 ${135 - open * 0.8}l7 9 7-8`} fill="#fff" />}
        {wear.shirt && <path d="M34 160q66 20 132 0l-8 26q-58 34-116 0z" fill={c("shirt")} stroke="#27304a" strokeWidth="3" />}
        {wear.glasses && <g fill="none" stroke={c("glasses")} strokeWidth="7"><circle cx="74" cy="84" r="27" /><circle cx="126" cy="84" r="27" /></g>}
        {wear.hat && <g fill={c("hat")} stroke="#27304a" strokeWidth="3"><rect x="68" y="4" width="64" height="44" /><rect x="48" y="42" width="104" height="13" rx="6" /></g>}
        {wear.shoes && <g fill={c("shoes")} stroke="#27304a" strokeWidth="3"><ellipse cx="70" cy="204" rx="32" ry="14" /><ellipse cx="130" cy="204" rx="32" ry="14" /></g>}
        {look.top === "crown" && !wear.hat && <path d="M62 48V8l19 18 19-24 19 24 19-18v40z" fill="#facc15" stroke="#b45309" strokeWidth="4" />}
        {mood === "sick" && <g><rect x="112" y="136" width="50" height="9" rx="4" fill="#fff" stroke="#27304a" strokeWidth="2" transform="rotate(18 112 136)" /><path d="M40 60q10 16 0 20-10-4 0-20z" fill="#60a5fa" /></g>}
        {mood === "hot" && <path className="m-fire" d="M108 140q50-10 90-34-18 28 6 34-30 8-8 36-52-14-88-36z" fill="#f97316" />}
        {mood === "cold" && <g fill="#fff" fontSize="26"><text x="8" y="60">❄</text><text x="170" y="70">❄</text></g>}
      </g>
    </svg>
  );
}
