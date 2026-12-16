import { normalize } from "@/lib/doll";
import type { AlbumEntry } from "@/lib/store";
import { DollSvg } from "./DollArt";

export default function Album({ album, onBack }: { album: AlbumEntry[]; onBack: () => void }) {
  const rare = album.filter((e) => e.rare).length;
  return (
    <main className="screen">
      <header className="bar">
        <button className="btn" onClick={onBack}>← Kembali</button>
        <strong>📖 Album Boneka</strong>
        <span />
      </header>
      <p className="total">{album.length} boneka · ✨ {rare} langka</p>
      {album.length === 0 ? (
        <p className="msg">Albumnya masih kosong. Ayo capit boneka pertamamu!</p>
      ) : (
        <div className="album">
          {[...album].reverse().map((entry, i) => (
            <div key={i} className={`album-card${entry.rare ? " rare" : ""}`}>
              {entry.rare && <span className="badge">✨</span>}
              <DollSvg doll={normalize(entry.doll)} />
              <span>{entry.doll.name}</span>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
