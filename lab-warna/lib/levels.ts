import type { ColorName, Tube } from "./mix";
import { arc, circle, cloud, ellipse, poly, rect, star } from "./shapes";

export interface Region {
  color: ColorName;
  d: string;
  /** Posisi tetesan penanda warna. Harus di bagian area yang terlihat. */
  at: [number, number];
}

export interface Level {
  name: string;
  emoji: string;
  difficulty: "Mudah" | "Sedang" | "Sulit";
  tubes: Tube[];
  /** Digambar berurutan: yang belakangan menimpa yang duluan. */
  regions: Region[];
  details?: string[];
}

const r = (color: ColorName, d: string, x: number, y: number): Region => ({ color, d, at: [x, y] });
const bg = (color: ColorName, x: number, y: number) => r(color, rect(0, 0, 400, 400), x, y);

const EASY: Tube[] = ["m", "k", "b"];
const MEDIUM: Tube[] = ["m", "k", "b", "p"];
const HARD: Tube[] = ["m", "k", "b", "p", "h"];

export const LEVELS: Level[] = [
  {
    name: "Wortel",
    emoji: "🥕",
    difficulty: "Mudah",
    tubes: EASY,
    regions: [
      bg("biru", 55, 180),
      r("kuning", circle(330, 70, 42), 330, 70),
      r("hijau", "M0 320Q200 280 400 320V400H0Z", 55, 365),
      r("hijau", ellipse(160, 92, 25, 55), 160, 75),
      r("hijau", ellipse(240, 92, 25, 55), 240, 75),
      r("oranye", "M135 135Q200 105 265 135Q250 260 200 370Q150 260 135 135Z", 200, 200),
    ],
    details: ["M160 210h35M215 250h25M175 290h25"],
  },
  {
    name: "Anggur",
    emoji: "🍇",
    difficulty: "Mudah",
    tubes: EASY,
    regions: [
      bg("kuning", 55, 200),
      r("merah", rect(0, 345, 400, 55), 55, 372),
      r("hijau", "M205 85C240 20 320 30 345 60C320 130 240 125 205 85Z", 285, 70),
      ...[[140, 140], [200, 140], [260, 140], [170, 195], [230, 195], [200, 250]].map(([x, y]) =>
        r("ungu", circle(x, y, 36), x, y),
      ),
    ],
    details: ["M200 108Q190 60 160 40"],
  },
  {
    name: "Pelangi",
    emoji: "🌈",
    difficulty: "Mudah",
    tubes: EASY,
    regions: [
      bg("biru", 40, 60),
      r("merah", arc(200, 300, 190, 164), 200, 123),
      r("oranye", arc(200, 300, 164, 138), 200, 149),
      r("kuning", arc(200, 300, 138, 112), 200, 175),
      r("hijau", arc(200, 300, 112, 86), 200, 201),
      r("ungu", arc(200, 300, 86, 60), 200, 227),
      r("hijau", "M0 300Q200 270 400 300V400H0Z", 200, 355),
      r("kuning", circle(345, 58, 34), 345, 58),
    ],
  },
  {
    name: "Es Krim",
    emoji: "🍦",
    difficulty: "Sedang",
    tubes: MEDIUM,
    regions: [
      bg("krem", 50, 60),
      r("birumuda", "M0 330Q200 300 400 330V400H0Z", 55, 372),
      r("oranye", poly([135, 230], [265, 230], [200, 385]), 200, 325),
      r("pink", circle(200, 215, 72), 200, 232),
      r("birumuda", circle(200, 140, 62), 200, 150),
      r("lavender", circle(200, 78, 50), 200, 78),
      r("merah", circle(200, 28, 20), 200, 28),
      r("pink", circle(65, 180, 32), 65, 180),
      r("lavender", circle(338, 130, 36), 338, 130),
    ],
    details: ["M160 255l60 75M240 255l-60 75"],
  },
  {
    name: "Kupu-kupu",
    emoji: "🦋",
    difficulty: "Sedang",
    tubes: MEDIUM,
    regions: [
      bg("birumuda", 200, 45),
      r("hijau", "M0 335Q200 300 400 335V400H0Z", 200, 372),
      r("pink", ellipse(118, 140, 80, 68), 105, 118),
      r("pink", ellipse(282, 140, 80, 68), 295, 118),
      r("lavender", ellipse(135, 245, 62, 55), 128, 248),
      r("lavender", ellipse(265, 245, 62, 55), 272, 248),
      r("kuning", circle(105, 162, 22), 105, 162),
      r("kuning", circle(295, 162, 22), 295, 162),
      r("ungu", ellipse(200, 195, 24, 105), 200, 195),
      r("oranye", circle(50, 345, 30), 50, 345),
      r("merah", circle(350, 345, 30), 350, 345),
    ],
    details: ["M188 95Q170 55 145 58M212 95Q230 55 255 58"],
  },
  {
    name: "Kue Ulang Tahun",
    emoji: "🎂",
    difficulty: "Sedang",
    tubes: MEDIUM,
    regions: [
      bg("lavender", 50, 60),
      r("hijau", ellipse(200, 355, 180, 34), 45, 355),
      r("pink", rect(75, 255, 250, 100), 200, 315),
      r("krem", rect(105, 175, 190, 80), 135, 225),
      r("birumuda", rect(140, 115, 120, 60), 200, 150),
      r("merah", rect(188, 60, 24, 55), 200, 90),
      r("oranye", "M200 12Q230 45 200 60Q170 45 200 12Z", 200, 42),
      r("merah", circle(200, 222, 24), 200, 222),
      r("kuning", star(330, 120, 45), 330, 122),
    ],
    details: ["M75 280q25 25 50 0t50 0t50 0t50 0t50 0"],
  },
  {
    name: "Bunglon",
    emoji: "🦎",
    difficulty: "Sulit",
    tubes: HARD,
    regions: [
      bg("birumuda", 60, 45),
      r("coklat", rect(0, 280, 400, 36), 45, 298),
      r("hijautua", ellipse(75, 345, 55, 28), 75, 345),
      r("hijautua", ellipse(330, 345, 55, 28), 330, 345),
      r("hijaumuda", "M265 225C350 230 385 150 325 135C285 130 290 190 325 180C335 195 300 215 265 195Z", 345, 170),
      r("tosca", rect(130, 245, 30, 45), 145, 275),
      r("tosca", rect(225, 245, 30, 45), 240, 275),
      r("hijaumuda", ellipse(190, 205, 100, 60), 190, 240),
      r("hijaumuda", circle(100, 160, 62), 100, 205),
      r("emas", circle(90, 145, 28), 90, 145),
      r("jingga", circle(165, 190, 22), 165, 190),
      r("anggur", circle(222, 215, 24), 222, 215),
      r("nila", poly([140, 160], [175, 90], [205, 152]), 174, 130),
      r("nila", poly([205, 152], [240, 90], [262, 165]), 237, 130),
      r("emas", circle(340, 55, 38), 340, 55),
    ],
    details: ["M42 178q25 15 55 8"],
  },
  {
    name: "Rumah Pohon",
    emoji: "🌳",
    difficulty: "Sulit",
    tubes: HARD,
    regions: [
      bg("birumuda", 30, 30),
      r("hijaumuda", "M0 340Q200 300 400 340V400H0Z", 60, 375),
      r("coklat", rect(170, 210, 60, 165), 200, 320),
      r("hijautua", circle(95, 135, 80), 60, 135),
      r("hijautua", circle(305, 135, 80), 340, 135),
      r("hijaumuda", circle(200, 85, 72), 200, 35),
      r("emas", rect(128, 140, 144, 105), 150, 165),
      r("marun", poly([108, 145], [200, 65], [292, 145]), 200, 115),
      r("tosca", circle(200, 180, 25), 200, 180),
      r("jingga", rect(178, 208, 44, 37), 200, 228),
      r("abu", ellipse(335, 355, 45, 25), 335, 355),
      r("anggur", circle(75, 180, 18), 75, 180),
      r("anggur", circle(325, 185, 18), 325, 185),
    ],
    details: ["M150 245v130M165 245v130M150 270h15M150 300h15M150 330h15M150 360h15"],
  },
  {
    name: "Harta Karun",
    emoji: "🐙",
    difficulty: "Sulit",
    tubes: HARD,
    regions: [
      bg("nila", 40, 100),
      r("emas", "M0 320Q200 285 400 320V400H0Z", 200, 385),
      r("tosca", "M30 345C5 280 65 250 35 180C90 230 45 290 70 345Z", 47, 300),
      r("hijautua", "M330 345C305 280 365 250 335 190C390 230 345 290 370 345Z", 347, 300),
      r("anggur", ellipse(125, 215, 24, 62), 125, 245),
      r("anggur", ellipse(200, 228, 24, 65), 200, 262),
      r("anggur", ellipse(275, 215, 24, 62), 275, 245),
      r("anggur", circle(200, 135, 85), 200, 90),
      r("birumuda", circle(168, 135, 24), 168, 135),
      r("birumuda", circle(232, 135, 24), 232, 135),
      r("coklat", rect(215, 320, 95, 55), 262, 362),
      r("marun", "M215 322Q262 270 310 322Z", 262, 306),
      r("abu", ellipse(110, 355, 48, 26), 110, 355),
      r("jingga", ellipse(345, 75, 38, 24), 345, 75),
      r("jingga", poly([310, 75], [282, 52], [282, 98]), 293, 75),
    ],
    details: ["M182 172q18 14 36 0", "M262 340v14"],
  },
];
