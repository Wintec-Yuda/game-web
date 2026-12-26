/** Angka hidup: makin besar nilainya, makin besar badannya. */
export default function Ball({ value, mood = "ok", gold }: { value: number | string; mood?: "ok" | "happy" | "stuck"; gold?: boolean }) {
  const n = typeof value === "number" ? value : 0;
  const size = 50 + Math.min(20, n / 3);
  const hue = (n * 37) % 360;
  const background = gold === undefined ? `hsl(${hue} 85% 78%)` : gold ? "#fcd34d" : "#cbd5e1";
  return (
    <span className={`ball ${mood}`} style={{ width: size, height: size, background }}>
      <i className="eyes">{mood === "happy" ? "^ ^" : mood === "stuck" ? "x x" : "• •"}</i>
      <b>{value}</b>
    </span>
  );
}
