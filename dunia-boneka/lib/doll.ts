export type Gender = "perempuan" | "laki";
export type HairStyle =
  | "pendek" | "panjang" | "kuncir" | "sanggul" | "keriting" | "botak"
  | "bob" | "jambul" | "mohawk" | "kepang" | "ekorkuda";
export type Eyes = "bulat" | "senang" | "besar" | "ngantuk" | "bintang" | "hati" | "kedip";
export type Brows = "none" | "tipis" | "tebal" | "naik" | "marah";
export type Mouth = "senyum" | "tertawa" | "o" | "nyengir" | "lidah" | "kucing" | "sedih";
export type FaceExtra = "none" | "bintik" | "plester" | "bintang" | "kumis";
export type Glasses = "none" | "bulat" | "kotak" | "hitam";
export type Outfit = "gaun" | "rok" | "gaunPesta" | "kaos" | "kemeja" | "overall" | "jaket" | "jas" | "jersey";
export type Pattern = "polos" | "garis" | "bintik" | "kotak" | "hati" | "bintang";
export type Hat = "none" | "topi" | "mahkota" | "pita" | "pesta" | "bunga" | "rajut" | "koki" | "penyihir" | "telinga";
export type Neck = "none" | "dasi" | "syal" | "kalung";
export type Back = "none" | "sayap" | "ransel" | "jubah";
export type Shoes = "sepatu" | "bot" | "sandal";

export interface Doll {
  id: string;
  name: string;
  gender: Gender;
  skin: string;
  hair: HairStyle;
  hairColor: string;
  eyes: Eyes;
  brows: Brows;
  mouth: Mouth;
  face: FaceExtra;
  glasses: Glasses;
  outfit: Outfit;
  outfitColor: string;
  /** Warna kedua: rok, celana, atau kemeja di balik overall. */
  bottomColor: string;
  pattern: Pattern;
  hat: Hat;
  hatColor: string;
  neck: Neck;
  back: Back;
  /** Warna aksesori: syal, sayap, jubah, dan sebagainya. */
  accentColor: string;
  shoes: Shoes;
  shoeColor: string;
  /** Boneka kerajaan hadiah: gambarnya khusus dan tidak bisa dibuat di pembuat boneka. */
  royal?: string;
}

export const SKINS = [
  "#fde2c8", "#f6c9a0", "#e8b88a", "#c98e5c", "#a8693f", "#7a4a2b", "#4f3020",
  "#bfe3a8", "#a5c8ff", "#e0b0ff",
];
export const HAIR_COLORS = [
  "#2b1b12", "#6b3f1f", "#b4651e", "#e3b341", "#f5e6b8", "#e5e7eb",
  "#ef4444", "#ec4899", "#8b5cf6", "#3b82f6", "#22c55e", "#fb923c",
];
export const COLORS = [
  "#ef4444", "#fb923c", "#facc15", "#4ade80", "#14b8a6", "#38bdf8",
  "#6366f1", "#c084fc", "#f472b6", "#92582f", "#f8fafc", "#374151",
];
export const SHOE_COLORS = ["#27304a", "#ef4444", "#6b3f1f", "#f472b6", "#38bdf8", "#facc15", "#f8fafc", "#22c55e"];

export const HAIRS: HairStyle[] = ["pendek", "panjang", "bob", "kuncir", "sanggul", "kepang", "ekorkuda", "keriting", "jambul", "mohawk", "botak"];
export const EYES: Eyes[] = ["bulat", "besar", "senang", "ngantuk", "bintang", "hati", "kedip"];
export const BROWS: Brows[] = ["none", "tipis", "tebal", "naik", "marah"];
export const MOUTHS: Mouth[] = ["senyum", "tertawa", "nyengir", "o", "lidah", "kucing", "sedih"];
export const FACES: FaceExtra[] = ["none", "bintik", "plester", "bintang", "kumis"];
export const GLASSES: Glasses[] = ["none", "bulat", "kotak", "hitam"];
export const OUTFITS: Outfit[] = ["gaun", "rok", "gaunPesta", "kaos", "kemeja", "overall", "jaket", "jas", "jersey"];
export const PATTERNS: Pattern[] = ["polos", "garis", "bintik", "kotak", "hati", "bintang"];
export const HATS: Hat[] = ["none", "topi", "rajut", "mahkota", "pita", "bunga", "pesta", "koki", "penyihir", "telinga"];
export const NECKS: Neck[] = ["none", "dasi", "syal", "kalung"];
export const BACKS: Back[] = ["none", "sayap", "jubah", "ransel"];
export const SHOES: Shoes[] = ["sepatu", "bot", "sandal"];

/** Pakaian yang disarankan untuk tiap jenis (bisa dibuka semua lewat pilihan "Semua"). */
export const OUTFITS_FOR: Record<Gender, Outfit[]> = {
  perempuan: ["gaun", "rok", "gaunPesta", "kaos", "overall", "jaket"],
  laki: ["kaos", "kemeja", "jas", "jersey", "overall", "jaket"],
};

export const LABEL: Record<string, string> = {
  perempuan: "Perempuan", laki: "Laki-laki",
  pendek: "Pendek", panjang: "Panjang", bob: "Bob", kuncir: "Kuncir", sanggul: "Sanggul", kepang: "Kepang",
  ekorkuda: "Ekor Kuda", keriting: "Keriting", jambul: "Jambul", mohawk: "Mohawk", botak: "Tanpa",
  bulat: "Bulat", besar: "Besar", senang: "Senang", ngantuk: "Ngantuk", bintang: "Bintang", hati: "Hati", kedip: "Kedip",
  none: "Tanpa", tipis: "Tipis", tebal: "Tebal", naik: "Naik", marah: "Marah",
  senyum: "Senyum", tertawa: "Tertawa", nyengir: "Nyengir", o: "Kaget", lidah: "Lidah", kucing: "Kucing", sedih: "Sedih",
  bintik: "Bintik", plester: "Plester", kumis: "Kumis",
  kotak: "Kotak",
  gaun: "Gaun", rok: "Rok", gaunPesta: "Gaun Pesta", kaos: "Kaos", kemeja: "Kemeja", overall: "Overall",
  jaket: "Jaket", jas: "Jas", jersey: "Jersey",
  polos: "Polos", garis: "Garis",
  topi: "Topi", rajut: "Kupluk", mahkota: "Mahkota", pita: "Pita", bunga: "Bunga", pesta: "Topi Pesta",
  koki: "Topi Koki", penyihir: "Penyihir", telinga: "Telinga",
  dasi: "Dasi", syal: "Syal", kalung: "Kalung",
  sayap: "Sayap", jubah: "Jubah", ransel: "Ransel",
  sepatu: "Sepatu", bot: "Bot", sandal: "Sandal",
};

const GIRL_NAMES = ["Mimi", "Nana", "Titi", "Lulu", "Kiki", "Gigi", "Sasa", "Dina"];
const BOY_NAMES = ["Dodo", "Bubu", "Koko", "Popo", "Roni", "Beni", "Toto", "Adi"];

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

export function randomDoll(gender: Gender = Math.random() < 0.5 ? "perempuan" : "laki", name?: string): Doll {
  const girl = gender === "perempuan";
  return {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: name ?? pick(girl ? GIRL_NAMES : BOY_NAMES),
    gender,
    skin: pick(SKINS.slice(0, 7)),
    hair: pick(girl ? HAIRS.filter((h) => !["jambul", "mohawk"].includes(h)) : ["pendek", "jambul", "mohawk", "keriting", "botak", "pendek", "jambul"] as HairStyle[]),
    hairColor: pick(HAIR_COLORS),
    eyes: pick(EYES),
    brows: pick(BROWS),
    mouth: pick(MOUTHS.filter((m) => m !== "sedih")),
    face: pick<FaceExtra>(["none", "none", "bintik", "plester", "bintang"]),
    glasses: pick<Glasses>(["none", "none", "none", "bulat", "kotak", "hitam"]),
    outfit: pick(OUTFITS_FOR[gender]),
    outfitColor: pick(COLORS),
    bottomColor: pick(COLORS),
    pattern: pick(PATTERNS),
    hat: pick(girl ? HATS : HATS.filter((h) => !["pita", "bunga"].includes(h))),
    hatColor: pick(COLORS),
    neck: pick<Neck>(["none", "none", "dasi", "syal", "kalung"]),
    back: pick<Back>(["none", "none", "none", "sayap", "jubah", "ransel"]),
    accentColor: pick(COLORS),
    shoes: pick(SHOES),
    shoeColor: pick(SHOE_COLORS),
  };
}

/** Terangkan (amount > 0) atau gelapkan (amount < 0) warna hex. */
export function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const mixed = [16, 8, 0].map((shift) => {
    const c = (n >> shift) & 255;
    return Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount));
  });
  return `#${mixed.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/** Lengkapi boneka tersimpan versi lama dengan pilihan yang baru. */
export function normalize(saved: Omit<Partial<Doll>, "glasses"> & { glasses?: Glasses | boolean }): Doll {
  const outfitColor = saved.outfitColor ?? "#ef4444";
  const glasses: Glasses = saved.glasses === true ? "bulat" : !saved.glasses ? "none" : saved.glasses;
  return {
    id: saved.id ?? `${Date.now().toString(36)}`,
    name: saved.name ?? "Boneka",
    gender: saved.gender ?? (["pendek", "botak", "mohawk"].includes(saved.hair ?? "") ? "laki" : "perempuan"),
    skin: saved.skin ?? SKINS[0],
    hair: saved.hair ?? "pendek",
    hairColor: saved.hairColor ?? HAIR_COLORS[0],
    eyes: saved.eyes ?? "bulat",
    brows: saved.brows ?? "tipis",
    mouth: saved.mouth ?? "senyum",
    face: saved.face ?? "none",
    glasses,
    outfit: saved.outfit ?? "kaos",
    outfitColor,
    bottomColor: saved.bottomColor ?? shade(outfitColor, -0.3),
    pattern: saved.pattern ?? "polos",
    hat: saved.hat ?? "none",
    hatColor: saved.hatColor ?? COLORS[0],
    neck: saved.neck ?? "none",
    back: saved.back ?? "none",
    accentColor: saved.accentColor ?? "#facc15",
    shoes: saved.shoes ?? "sepatu",
    shoeColor: saved.shoeColor ?? SHOE_COLORS[0],
    ...(saved.royal ? { royal: saved.royal } : {}),
  };
}
