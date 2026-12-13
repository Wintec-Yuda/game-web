import type { ColorName } from "./colors";
import { circle, ellipse, poly, rect, star } from "./shapes";
import type { Difficulty } from "./soal";

export interface Region {
  color: ColorName;
  d: string;
  /** Posisi soal. Harus berada di bagian area yang terlihat. */
  at: [number, number];
}

export interface Level {
  name: string;
  emoji: string;
  difficulty: Difficulty;
  /** Digambar berurutan: yang belakangan menimpa yang duluan. */
  regions: Region[];
  /** Garis hiasan yang tidak bisa diwarnai. */
  details?: string[];
}

const r = (color: ColorName, d: string, x: number, y: number): Region => ({ color, d, at: [x, y] });
const sky = (x: number, y: number, color: ColorName = "birutua") => r(color, rect(0, 0, 400, 400), x, y);

export const LEVELS: Level[] = [
  {
    name: "Roket",
    emoji: "🚀",
    difficulty: "Mudah",
    regions: [
      sky(55, 110),
      r("merah", poly([140, 190], [55, 335], [140, 300]), 112, 285),
      r("merah", poly([260, 190], [345, 335], [260, 300]), 288, 285),
      r("kuning", "M155 290C135 345 180 360 200 395C220 360 265 345 245 290Z", 200, 325),
      r("birumuda", rect(140, 130, 120, 165), 200, 258),
      r("merah", "M140 130C145 70 175 35 200 20C225 35 255 70 260 130Z", 200, 95),
      r("kuning", circle(200, 180, 40), 200, 180),
    ],
  },
  {
    name: "Planet",
    emoji: "🪐",
    difficulty: "Mudah",
    regions: [
      sky(55, 340),
      r("oranye", circle(200, 210, 110), 200, 145),
      r("kuning", ellipse(200, 225, 180, 42), 200, 225),
      r("ungu", circle(200, 292, 25), 200, 292),
      r("ungu", circle(70, 70, 45), 70, 70),
      r("kuning", star(330, 80, 55), 330, 82),
    ],
  },
  {
    name: "Astronot",
    emoji: "🧑‍🚀",
    difficulty: "Mudah",
    regions: [
      sky(55, 110),
      r("ungu", "M0 325Q200 285 400 325V400H0Z", 55, 372),
      r("merah", rect(85, 185, 230, 95), 108, 232),
      r("putih", ellipse(200, 265, 68, 70), 200, 265),
      r("putih", circle(200, 128, 85), 200, 65),
      r("birumuda", ellipse(200, 140, 60, 45), 200, 140),
      r("merah", ellipse(160, 350, 36, 23), 160, 350),
      r("merah", ellipse(240, 350, 36, 23), 240, 350),
    ],
  },
  {
    name: "Piring Terbang",
    emoji: "🛸",
    difficulty: "Sedang",
    regions: [
      sky(40, 150),
      r("hijautua", "M0 340Q200 310 400 340V400H0Z", 40, 378),
      r("kuning", poly([150, 220], [250, 220], [330, 378], [70, 378]), 200, 320),
      r("birumuda", "M120 195C120 65 280 65 280 195Z", 148, 160),
      r("hijau", circle(200, 148, 32), 200, 150),
      r("abu", ellipse(200, 208, 155, 40), 85, 208),
      r("merah", circle(148, 222, 25), 148, 222),
      r("merah", circle(200, 232, 25), 200, 232),
      r("merah", circle(252, 222, 25), 252, 222),
      r("kuning", circle(60, 62, 38), 60, 62),
      r("oranye", circle(335, 68, 45), 335, 68),
    ],
  },
  {
    name: "Alien",
    emoji: "👽",
    difficulty: "Sedang",
    regions: [
      sky(40, 180, "ungu"),
      r("abu", "M0 340Q200 310 400 340V400H0Z", 45, 378),
      r("hijau", ellipse(200, 300, 80, 65), 141, 300),
      r("hijau", ellipse(200, 170, 130, 90), 200, 225),
      r("putih", circle(150, 160, 35), 150, 160),
      r("putih", circle(250, 160, 35), 250, 160),
      r("merah", circle(130, 45, 28), 130, 45),
      r("merah", circle(270, 45, 28), 270, 45),
      r("kuning", ellipse(200, 315, 42, 32), 200, 315),
      r("oranye", ellipse(135, 365, 42, 22), 135, 365),
      r("oranye", ellipse(265, 365, 42, 22), 265, 365),
      r("birumuda", circle(355, 285, 35), 355, 285),
    ],
    details: ["M145 69L165 90M255 69L235 90", "M175 195q25 18 50 0"],
  },
  {
    name: "Robot",
    emoji: "🤖",
    difficulty: "Sedang",
    regions: [
      sky(50, 100, "birumuda"),
      r("coklat", rect(0, 345, 400, 55), 50, 375),
      r("abu", rect(130, 60, 140, 102), 200, 140),
      r("kuning", circle(165, 100, 26), 165, 100),
      r("kuning", circle(235, 100, 26), 235, 100),
      r("biru", rect(115, 172, 170, 142), 130, 290),
      r("putih", rect(145, 190, 110, 65), 200, 222),
      r("merah", circle(172, 285, 23), 172, 285),
      r("hijau", circle(230, 285, 23), 230, 285),
      r("oranye", rect(60, 180, 52, 115), 86, 238),
      r("oranye", rect(288, 180, 52, 115), 314, 238),
      r("merah", rect(122, 314, 66, 45), 155, 337),
      r("merah", rect(212, 314, 66, 45), 245, 337),
      r("merah", circle(200, 30, 23), 200, 30),
    ],
    details: ["M200 53v7"],
  },
  {
    name: "Stasiun Angkasa",
    emoji: "🛰️",
    difficulty: "Sulit",
    regions: [
      sky(105, 50),
      r("biru", "M0 320Q200 235 400 320V400H0Z", 75, 355),
      r("hijau", ellipse(265, 355, 62, 28), 265, 355),
      r("birumuda", rect(15, 105, 110, 68), 70, 139),
      r("ungu", rect(15, 188, 110, 68), 70, 222),
      r("birumuda", rect(275, 105, 110, 68), 330, 139),
      r("ungu", rect(275, 188, 110, 68), 330, 222),
      r("putih", rect(145, 90, 110, 190), 200, 254),
      r("merah", rect(145, 188, 110, 40), 200, 208),
      r("kuning", circle(200, 140, 36), 200, 140),
      r("merah", poly([145, 90], [200, 25], [255, 90]), 200, 70),
      r("abu", circle(48, 50, 34), 48, 50),
      r("kuning", star(340, 55, 46), 340, 57),
    ],
    details: ["M125 139h20M125 222h20M255 139h20M255 222h20"],
  },
  {
    name: "Tata Surya",
    emoji: "☀️",
    difficulty: "Sulit",
    regions: [
      sky(250, 280),
      r("oranye", circle(0, 200, 112), 55, 175),
      r("kuning", circle(48, 242, 27), 48, 242),
      r("merah", circle(65, 48, 35), 65, 48),
      r("abu", circle(165, 95, 40), 165, 95),
      r("biru", circle(215, 200, 48), 215, 175),
      r("hijau", ellipse(215, 214, 32, 20), 215, 214),
      r("merah", circle(120, 335, 40), 120, 335),
      r("kuning", circle(325, 85, 56), 325, 52),
      r("coklat", ellipse(325, 90, 70, 18), 325, 90),
      r("ungu", circle(338, 318, 48), 338, 318),
      r("ungu", circle(228, 360, 30), 228, 360),
      r("putih", ellipse(345, 195, 30, 45), 345, 195),
    ],
  },
  {
    name: "Mendarat di Bulan",
    emoji: "🌕",
    difficulty: "Sulit",
    regions: [
      sky(210, 45),
      r("biru", circle(75, 80, 55), 75, 52),
      r("hijau", ellipse(82, 96, 38, 22), 82, 96),
      r("abu", "M0 275Q200 225 400 275V400H0Z", 200, 375),
      r("putih", ellipse(62, 362, 45, 22), 62, 362),
      r("putih", ellipse(335, 355, 48, 24), 335, 355),
      r("kuning", rect(235, 150, 110, 92), 290, 224),
      r("birumuda", circle(290, 180, 28), 290, 180),
      r("oranye", poly([242, 150], [265, 102], [315, 102], [338, 150]), 290, 128),
      r("merah", ellipse(130, 288, 40, 45), 130, 295),
      r("putih", circle(130, 218, 40), 130, 218),
      r("merah", rect(182, 122, 55, 40), 210, 142),
      r("kuning", star(348, 58, 46), 348, 60),
    ],
    details: ["M182 122v135", "M248 242l-22 52M332 242l22 52M216 294h20M344 294h20"],
  },
];
