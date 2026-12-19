import { normalize, SKINS, type Doll } from "./doll";

export type Gown = "besar" | "anggun" | "ekor" | "tutu" | "raja" | "pangeran";
export type Crown = "tiara" | "raja" | "ratu" | "bulan" | "bintang" | "daun" | "kerang" | "bunga";
export type Prop = "none" | "tongkatBintang" | "tongkatBunga" | "orb" | "trisula" | "pedang";

export interface Royal {
  id: string;
  title: string;
  gender: Doll["gender"];
  gown: Gown;
  /** Warna utama pakaian, warna kedua, hiasan emas/perak, dan permata. */
  main: string;
  sub: string;
  trim: string;
  gem: string;
  crown: Crown;
  crownColor: string;
  cape?: string;
  wings?: string;
  prop: Prop;
  hair: Doll["hair"];
  hairColor: string;
  skin: number;
  eyes: Doll["eyes"];
}

const GOLD = "#facc15";
const SILVER = "#e5e7eb";
const INKY = "#27304a";

type Spec = Omit<Royal, "id" | "title" | "gender" | "eyes"> & { eyes?: Doll["eyes"] };
const girl = (id: string, title: string, s: Spec): Royal => ({ id, title, gender: "perempuan", eyes: "besar", ...s });
const boy = (id: string, title: string, s: Spec): Royal => ({ id, title, gender: "laki", eyes: "senang", ...s });

export const ROYALS: Royal[] = [
  girl("putri-bunga", "Putri Bunga", { gown: "besar", main: "#f9a8d4", sub: "#fbcfe8", trim: "#fff", gem: "#ec4899", crown: "bunga", crownColor: "#fb7185", prop: "tongkatBunga", hair: "panjang", hairColor: "#f5c542", skin: 0 }),
  girl("putri-duyung", "Putri Duyung", { gown: "ekor", main: "#c084fc", sub: "#2dd4bf", trim: "#fde68a", gem: "#38bdf8", crown: "kerang", crownColor: "#fbcfe8", prop: "none", hair: "panjang", hairColor: "#f87171", skin: 1 }),
  girl("putri-bintang", "Putri Bintang", { gown: "besar", main: "#312e81", sub: "#4338ca", trim: GOLD, gem: "#fde047", crown: "bintang", crownColor: GOLD, prop: "tongkatBintang", hair: "panjang", hairColor: INKY, skin: 3 }),
  girl("putri-es", "Putri Es", { gown: "anggun", main: "#bae6fd", sub: "#e0f2fe", trim: SILVER, gem: "#38bdf8", crown: "tiara", crownColor: SILVER, cape: "#7dd3fc", prop: "none", hair: "panjang", hairColor: "#f1f5f9", skin: 0 }),
  girl("putri-madu", "Putri Madu", { gown: "besar", main: "#fde047", sub: "#fbbf24", trim: "#fff", gem: "#f97316", crown: "tiara", crownColor: GOLD, prop: "none", hair: "kepang", hairColor: "#92400e", skin: 2 }),
  girl("putri-permata", "Putri Permata", { gown: "anggun", main: "#10b981", sub: "#34d399", trim: GOLD, gem: "#fde047", crown: "tiara", crownColor: GOLD, prop: "none", hair: "bob", hairColor: INKY, skin: 4 }),
  girl("putri-mawar", "Putri Mawar", { gown: "besar", main: "#ef4444", sub: "#b91c1c", trim: GOLD, gem: "#fff", crown: "tiara", crownColor: GOLD, prop: "none", hair: "keriting", hairColor: "#7c2d12", skin: 5 }),
  girl("peri-bunga", "Peri Bunga", { gown: "tutu", main: "#f472b6", sub: "#f9a8d4", trim: "#fff", gem: GOLD, crown: "bunga", crownColor: "#f472b6", wings: "#fbcfe8", prop: "tongkatBunga", hair: "kuncir", hairColor: "#fbbf24", skin: 1 }),
  girl("peri-bulan", "Peri Bulan", { gown: "tutu", main: "#a78bfa", sub: "#c4b5fd", trim: SILVER, gem: "#fde047", crown: "bulan", crownColor: SILVER, wings: "#ddd6fe", prop: "tongkatBintang", hair: "ekorkuda", hairColor: "#c7d2fe", skin: 0 }),
  girl("ratu-mawar", "Ratu Mawar", { gown: "anggun", main: "#9f1239", sub: "#e11d48", trim: GOLD, gem: "#fff", crown: "ratu", crownColor: GOLD, cape: "#9f1239", prop: "orb", hair: "sanggul", hairColor: INKY, skin: 3 }),
  girl("ratu-bulan", "Ratu Bulan", { gown: "anggun", main: "#6366f1", sub: "#a5b4fc", trim: SILVER, gem: "#fde047", crown: "bulan", crownColor: SILVER, cape: "#312e81", prop: "tongkatBintang", hair: "panjang", hairColor: SILVER, skin: 2 }),
  girl("ratu-peri", "Ratu Peri", { gown: "besar", main: "#86efac", sub: "#4ade80", trim: GOLD, gem: "#ec4899", crown: "daun", crownColor: "#16a34a", wings: "#bbf7d0", prop: "tongkatBunga", hair: "panjang", hairColor: "#a16207", skin: 1 }),
  girl("ratu-samudra", "Ratu Samudra", { gown: "ekor", main: "#fcd34d", sub: "#2563eb", trim: GOLD, gem: "#fff", crown: "kerang", crownColor: GOLD, prop: "trisula", hair: "panjang", hairColor: "#0f766e", skin: 4 }),
  boy("raja-singa", "Raja Singa", { gown: "raja", main: "#dc2626", sub: "#7f1d1d", trim: GOLD, gem: "#2563eb", crown: "raja", crownColor: GOLD, cape: "#dc2626", prop: "orb", hair: "pendek", hairColor: "#92400e", skin: 2 }),
  boy("raja-laut", "Raja Laut", { gown: "raja", main: "#0ea5e9", sub: "#0369a1", trim: GOLD, gem: "#fff", crown: "raja", crownColor: GOLD, cape: "#0369a1", prop: "trisula", hair: "keriting", hairColor: SILVER, skin: 3 }),
  boy("raja-galaksi", "Raja Galaksi", { gown: "raja", main: "#7c3aed", sub: "#4c1d95", trim: GOLD, gem: "#fde047", crown: "raja", crownColor: GOLD, cape: "#1e1b4b", prop: "tongkatBintang", hair: "pendek", hairColor: INKY, skin: 0 }),
  boy("pangeran-kebun", "Pangeran Kebun", { gown: "pangeran", main: "#16a34a", sub: "#f8fafc", trim: GOLD, gem: "#fff", crown: "daun", crownColor: "#15803d", cape: "#166534", prop: "pedang", hair: "jambul", hairColor: "#92400e", skin: 1 }),
  boy("pangeran-mutiara", "Pangeran Mutiara", { gown: "pangeran", main: "#f8fafc", sub: "#bae6fd", trim: GOLD, gem: "#fff", crown: "kerang", crownColor: "#fbcfe8", cape: "#38bdf8", prop: "pedang", hair: "jambul", hairColor: "#fbbf24", skin: 0 }),
  boy("pangeran-bintang", "Pangeran Bintang", { gown: "pangeran", main: "#1e3a8a", sub: "#1e293b", trim: GOLD, gem: "#fde047", crown: "bintang", crownColor: GOLD, cape: "#312e81", prop: "tongkatBintang", hair: "pendek", hairColor: INKY, skin: 4 }),
  boy("pangeran-naga", "Pangeran Naga", { gown: "pangeran", main: "#b91c1c", sub: INKY, trim: GOLD, gem: "#fde047", crown: "raja", crownColor: GOLD, cape: INKY, prop: "pedang", hair: "keriting", hairColor: INKY, skin: 5 }),
  girl("peri-hutan", "Peri Hutan", { gown: "tutu", main: "#4ade80", sub: "#86efac", trim: "#fff", gem: "#f472b6", crown: "daun", crownColor: "#16a34a", wings: "#d9f99d", prop: "tongkatBunga", hair: "kepang", hairColor: "#a16207", skin: 2 }),
  girl("putri-karang", "Putri Karang", { gown: "ekor", main: "#f472b6", sub: "#fb7185", trim: "#fde68a", gem: "#fff", crown: "kerang", crownColor: "#fda4af", prop: "none", hair: "keriting", hairColor: "#7c2d12", skin: 5 }),
  girl("putri-komet", "Putri Komet", { gown: "besar", main: "#5eead4", sub: "#14b8a6", trim: "#fff", gem: "#fde047", crown: "bintang", crownColor: "#e5e7eb", prop: "tongkatBintang", hair: "ekorkuda", hairColor: "#312e81", skin: 3 }),
  girl("putri-lotus", "Putri Lotus", { gown: "anggun", main: "#fbcfe8", sub: "#f9a8d4", trim: "#fff", gem: "#ec4899", crown: "bunga", crownColor: "#f9a8d4", prop: "tongkatBunga", hair: "sanggul", hairColor: "#27304a", skin: 0 }),
  girl("ratu-salju", "Ratu Salju", { gown: "anggun", main: "#e0f2fe", sub: "#7dd3fc", trim: "#e5e7eb", gem: "#38bdf8", crown: "ratu", crownColor: "#e5e7eb", cape: "#38bdf8", prop: "orb", hair: "panjang", hairColor: "#f8fafc", skin: 0 }),
  girl("ratu-matahari", "Ratu Matahari", { gown: "anggun", main: "#fb923c", sub: "#fdba74", trim: GOLD, gem: "#fff", crown: "ratu", crownColor: GOLD, cape: "#ea580c", prop: "orb", hair: "panjang", hairColor: "#7c2d12", skin: 4 }),
  boy("raja-hutan", "Raja Hutan", { gown: "raja", main: "#15803d", sub: "#14532d", trim: GOLD, gem: "#f87171", crown: "daun", crownColor: "#22c55e", cape: "#166534", prop: "orb", hair: "keriting", hairColor: "#92400e", skin: 5 }),
  boy("raja-naga", "Raja Naga", { gown: "raja", main: "#991b1b", sub: "#27304a", trim: GOLD, gem: "#4ade80", crown: "raja", crownColor: GOLD, cape: "#27304a", prop: "pedang", hair: "pendek", hairColor: "#27304a", skin: 1 }),
  boy("pangeran-awan", "Pangeran Awan", { gown: "pangeran", main: "#bae6fd", sub: "#f8fafc", trim: SILVER, gem: "#38bdf8", crown: "bintang", crownColor: SILVER, cape: "#e0f2fe", prop: "tongkatBintang", hair: "jambul", hairColor: "#e5e7eb", skin: 0 }),
  boy("pangeran-es", "Pangeran Es", { gown: "pangeran", main: "#38bdf8", sub: "#e0f2fe", trim: SILVER, gem: "#fff", crown: "bulan", crownColor: SILVER, cape: "#0ea5e9", prop: "pedang", hair: "pendek", hairColor: "#bae6fd", skin: 2 }),
];

export const ROYAL_IDS = ROYALS.map((r) => r.id);
export const royalOf = (id: string | undefined) => ROYALS.find((r) => r.id === id);

/** Boneka kerajaan lengkap, siap disimpan di Kotak Boneka. */
export function royalDoll(id: string): Doll {
  const r = royalOf(id);
  if (!r) throw new Error(`Boneka kerajaan tidak dikenal: ${id}`);
  const longGown = r.gown === "raja" || r.gown === "pangeran";
  return normalize({
    id: `${r.id}-${Date.now().toString(36)}`,
    name: r.title,
    gender: r.gender,
    skin: SKINS[r.skin % SKINS.length],
    hair: r.hair,
    hairColor: r.hairColor,
    eyes: r.eyes,
    brows: "tipis",
    mouth: "senyum",
    face: "none",
    glasses: "none",
    outfit: longGown ? "jas" : "gaun",
    outfitColor: r.main,
    bottomColor: r.sub,
    pattern: "polos",
    hat: "none",
    hatColor: r.crownColor,
    neck: "none",
    back: "none",
    accentColor: r.trim,
    shoes: longGown ? "bot" : "sepatu",
    shoeColor: longGown ? INKY : r.trim,
    royal: r.id,
  });
}
