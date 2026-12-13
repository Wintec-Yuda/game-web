import type { Difficulty } from "./levels";

export const SETTINGS = {
  // lanes: jumlah jalur (jumlah balon = 2 x jalur), seconds: lama naik, guide: huruf terlihat samar di kotak.
  Mudah: { lanes: 4, seconds: 11, guide: true },
  Sedang: { lanes: 5, seconds: 9, guide: false },
  Sulit: { lanes: 6, seconds: 8, guide: false },
};

export const BALLOON_COLORS = ["#ef4444", "#fb923c", "#facc15", "#4ade80", "#60a5fa", "#c084fc", "#f472b6"];
const ALPHABET = "ABCDEGHIJKLMNOPRSTUWY";

export interface Balloon {
  lane: number;
  /** Geser sedikit dari tengah jalur (dalam lebar jalur). */
  shift: number;
  /** Urutan naik (0..1); menentukan jarak tegak antar balon. */
  phase: number;
  letter: string;
  color: string;
  /** Sudah pecah: tersembunyi sampai putaran berikutnya. */
  popped: boolean;
}

const random = <T>(list: ArrayLike<T>) => list[Math.floor(Math.random() * list.length)];

/** Huruf pengecoh: tidak sama dengan huruf yang dicari. */
const decoy = (needed: string) => random([...ALPHABET].filter((c) => c !== needed));

const randomShift = () => Math.random() * 0.2 - 0.1;

/** Jarak naik (bagian dari satu putaran) supaya dua balon sejalur tidak bertumpuk. */
const GAP = 0.3;

/** Jalur acak untuk balon di urutan `phase`, menjauhi balon lain yang tingginya berdekatan. */
function pickLane(others: Balloon[], lanes: number, phase: number, current?: number) {
  const room = Array.from({ length: lanes }, (_, lane) =>
    Math.min(
      GAP,
      ...others
        .filter((b) => b.lane === lane)
        .map((b) => {
          const d = Math.abs(b.phase - phase);
          return Math.min(d, 1 - d);
        }),
    ),
  );
  const best = Math.max(...room);
  let choices = room.flatMap((r, lane) => (r === best ? [lane] : []));
  // Usahakan pindah dari posisi sebelumnya.
  if (choices.length > 1) choices = choices.filter((lane) => lane !== current);
  return choices[Math.floor(Math.random() * choices.length)];
}

export function startBalloons(difficulty: Difficulty, needed: string): Balloon[] {
  const { lanes } = SETTINGS[difficulty];
  const balloons: Balloon[] = [];
  for (let i = 0; i < lanes * 2; i++) {
    const phase = i / (lanes * 2);
    balloons.push({
      lane: pickLane(balloons, lanes, phase),
      shift: randomShift(),
      phase,
      letter: decoy(needed),
      color: random(BALLOON_COLORS),
      popped: false,
    });
  }
  // Huruf yang dicari tidak selalu langsung ada.
  if (Math.random() < 0.4) balloons[Math.floor(Math.random() * balloons.length)].letter = needed;
  return balloons;
}

/**
 * Balon yang sampai di atas muncul lagi dari bawah dengan huruf baru.
 * `waited` = berapa balon baru yang sudah muncul tanpa huruf yang dicari.
 */
export function recycle(balloons: Balloon[], index: number, needed: string, waited: number) {
  const exists = balloons.some((b, i) => i !== index && !b.popped && b.letter === needed);
  const give = exists ? Math.random() < 0.05 : waited >= 3 || Math.random() < 0.3;
  const old = balloons[index];
  const others = balloons.filter((_, i) => i !== index);
  const next: Balloon = {
    ...old,
    lane: pickLane(others, balloons.length / 2, old.phase, old.lane),
    shift: randomShift(),
    letter: give ? needed : decoy(needed),
    color: random(BALLOON_COLORS),
    popped: false,
  };
  return {
    balloons: balloons.map((b, i) => (i === index ? next : b)),
    waited: give || exists ? 0 : waited + 1,
  };
}
