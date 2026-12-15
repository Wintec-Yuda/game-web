export type HairStyle = "pendek" | "panjang" | "kuncir" | "sanggul" | "keriting" | "botak";
export type Eyes = "bulat" | "senang" | "besar" | "ngantuk";
export type Mouth = "senyum" | "tertawa" | "o" | "nyengir";
export type Outfit = "gaun" | "kaos" | "overall";
export type Pattern = "polos" | "garis" | "bintik";
export type Hat = "none" | "topi" | "mahkota" | "pita" | "pesta" | "bunga";

export interface Doll {
  id: string;
  name: string;
  skin: string;
  hair: HairStyle;
  hairColor: string;
  eyes: Eyes;
  mouth: Mouth;
  glasses: boolean;
  outfit: Outfit;
  outfitColor: string;
  pattern: Pattern;
  hat: Hat;
  hatColor: string;
  shoeColor: string;
}

export const SKINS = ["#fde2c8", "#f6c9a0", "#e0a979", "#c4885a", "#8d5a3b", "#5e3a24"];
export const HAIR_COLORS = ["#2b1b12", "#6b3f1f", "#b4651e", "#f2c94c", "#e5e7eb", "#ef4444", "#ec4899", "#8b5cf6"];
export const OUTFIT_COLORS = ["#ef4444", "#fb923c", "#facc15", "#4ade80", "#38bdf8", "#6366f1", "#c084fc", "#f472b6"];

export const HAIRS: HairStyle[] = ["pendek", "panjang", "kuncir", "sanggul", "keriting", "botak"];
export const EYES: Eyes[] = ["bulat", "senang", "besar", "ngantuk"];
export const MOUTHS: Mouth[] = ["senyum", "tertawa", "o", "nyengir"];
export const OUTFITS: Outfit[] = ["gaun", "kaos", "overall"];
export const PATTERNS: Pattern[] = ["polos", "garis", "bintik"];
export const HATS: Hat[] = ["none", "topi", "mahkota", "pita", "pesta", "bunga"];

export const LABEL: Record<string, string> = {
  pendek: "Pendek", panjang: "Panjang", kuncir: "Kuncir", sanggul: "Sanggul", keriting: "Keriting", botak: "Tanpa",
  bulat: "Bulat", senang: "Senang", besar: "Besar", ngantuk: "Ngantuk",
  senyum: "Senyum", tertawa: "Tertawa", o: "Kaget", nyengir: "Nyengir",
  gaun: "Gaun", kaos: "Kaos", overall: "Overall",
  polos: "Polos", garis: "Garis", bintik: "Bintik",
  none: "Tanpa", topi: "Topi", mahkota: "Mahkota", pita: "Pita", pesta: "Topi Pesta", bunga: "Bunga",
};

const NAMES = ["Mimi", "Dodo", "Nana", "Bubu", "Titi", "Koko", "Lulu", "Popo", "Kiki", "Gigi"];
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

export function randomDoll(name?: string): Doll {
  return {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: name ?? pick(NAMES),
    skin: pick(SKINS),
    hair: pick(HAIRS),
    hairColor: pick(HAIR_COLORS),
    eyes: pick(EYES),
    mouth: pick(MOUTHS),
    glasses: Math.random() < 0.2,
    outfit: pick(OUTFITS),
    outfitColor: pick(OUTFIT_COLORS),
    pattern: pick(PATTERNS),
    hat: pick(HATS),
    hatColor: pick(OUTFIT_COLORS),
    shoeColor: pick(["#27304a", "#ef4444", "#6b3f1f", "#f472b6", "#38bdf8"]),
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
