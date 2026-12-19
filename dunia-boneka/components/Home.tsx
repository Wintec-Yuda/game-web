import type { Doll } from "@/lib/doll";
import { MAX_DOLLS } from "@/lib/store";
import { MISSIONS } from "@/lib/missions";
import { ROOM_NAME, type RoomId } from "@/lib/items";
import { DollSvg } from "./DollArt";
import SoundButton from "./SoundButton";

interface Props {
  dolls: Doll[];
  stars: Record<number, number>;
  onNewDoll: () => void;
  onEditDoll: (doll: Doll) => void;
  onDeleteDoll: (doll: Doll) => void;
  onFree: (room: RoomId) => void;
  onMission: (index: number) => void;
}

export default function Home({ dolls, stars, onNewDoll, onEditDoll, onDeleteDoll, onFree, onMission }: Props) {
  const total = Object.values(stars).reduce((a, b) => a + b, 0);
  const noDoll = dolls.length === 0;
  return (
    <main className="screen">
      {process.env.NEXT_PUBLIC_MENU && <a className="btn home" href="/">🏠 Menu</a>}
      <h1 className="title">🧸 Dunia Boneka</h1>
      <SoundButton />

      <section>
        <h2>Kotak Boneka</h2>
        <div className="box">
          {dolls.map((doll) => (
            <div key={doll.id} className="doll-card">
              <button className="doll-pick" disabled={!!doll.royal} onClick={() => onEditDoll(doll)} aria-label={doll.royal ? doll.name : `Ubah ${doll.name}`}>
                {doll.royal && <span className="royal-badge" aria-hidden>👑</span>}
                <DollSvg doll={doll} />
                <span>{doll.name}</span>
              </button>
              <button className="x" aria-label={`Hapus ${doll.name}`} onClick={() => confirm(`Hapus ${doll.name}?`) && onDeleteDoll(doll)}>✕</button>
            </div>
          ))}
          {dolls.length < MAX_DOLLS && (
            <button className="doll-card add" onClick={onNewDoll}>
              <span className="plus">➕</span>
              <span>Boneka baru</span>
            </button>
          )}
        </div>
        {noDoll && <p className="note-text">Buat boneka dulu, lalu ajak ia bermain!</p>}
      </section>

      <section>
        <h2>Main Bebas</h2>
        <div className="levels two">
          {(Object.keys(ROOM_NAME) as RoomId[]).map((room) => (
            <button key={room} className="level" disabled={noDoll} onClick={() => onFree(room)}>
              <span className="emoji">{room === "pesta" ? "🎈" : "🍳"}</span>
              <span>{ROOM_NAME[room]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Misi ⭐ {total} / {MISSIONS.length * 3}</h2>
        {(["Mudah", "Sedang", "Sulit"] as const).map((level) => (
          <div key={level}>
            <h3>{level}</h3>
            <div className="levels">
              {MISSIONS.map((mission, i) => {
                if (mission.level !== level) return null;
                const open = !noDoll && (i === 0 || (stars[i - 1] ?? 0) > 0);
                const got = stars[i] ?? 0;
                return (
                  <button key={mission.name} className="level" disabled={!open} onClick={() => onMission(i)}>
                    <span className="emoji">{open ? (mission.room === "pesta" ? "🎈" : "🍳") : "🔒"}</span>
                    <span>{i + 1}. {mission.name}</span>
                    <span className="stars">{"★".repeat(got)}{"☆".repeat(3 - got)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
