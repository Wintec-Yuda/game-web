import { arc, circle, cloud, ellipse, poly, rect, star } from "./shapes";
import type { Level, Region } from "./types";
import type { ColorName } from "./colors";

const flower = (x: number, color: ColorName): Region[] => [
  { d: circle(x, 348, 24), color, at: [x, 332] },
  { d: circle(x, 348, 11), color: "kuning", at: [x, 348] },
];

const smallFish = (x: number, y: number, body: ColorName, tail: ColorName): Region[] => [
  { d: poly([x + 26, y], [x + 60, y - 24], [x + 60, y + 24]), color: tail, at: [x + 48, y] },
  { d: ellipse(x, y, 36, 23), color: body, at: [x + 6, y] },
];

const weed = (x: number, top: number, color: ColorName): Region => ({
  d: `M${x - 13} 362C${x - 36} 320 ${x + 10} 295 ${x - 10} ${top}C${x + 32} ${top + 40} ${x - 4} 320 ${x + 15} 362Z`,
  color,
  at: [x - 4, 327],
});

const tentacle = (x: number): Region => ({
  d: `M${x} 255h20v62a10 10 0 0 1-20 0Z`,
  color: "ungu",
  at: [x + 10, 305],
});

const building = (x: number, top: number, color: ColorName): Region[] => [
  { d: rect(x, top, 68, 302 - top), color, at: [x + 34, top + 50] },
  ...[0, 1, 2, 3].map((i): Region => {
    const wx = x + 9 + (i % 2) * 29;
    const wy = top + 14 + Math.floor(i / 2) * 47;
    return { d: rect(wx, wy, 21, 25), color: "kuning", at: [wx + 10, wy + 13] };
  }),
];

export const hardLevels: Level[] = [
  {
    name: "Taman",
    emoji: "🌳",
    difficulty: "Sulit",
    palette: ["birumuda", "merah", "oranye", "kuning", "ungu", "putih", "hijau", "hijautua", "coklat", "pink"],
    regions: [
      { d: rect(0, 0, 400, 400), color: "birumuda", at: [200, 175] },
      { d: arc(200, 250, 200, 178), color: "merah", at: [200, 61] },
      { d: arc(200, 250, 178, 156), color: "oranye", at: [200, 83] },
      { d: arc(200, 250, 156, 134), color: "kuning", at: [200, 105] },
      { d: arc(200, 250, 134, 112), color: "ungu", at: [200, 127] },
      { d: circle(352, 48, 33), color: "kuning", at: [352, 48] },
      { d: cloud(60, 62), color: "putih", at: [60, 62] },
      { d: cloud(335, 135), color: "putih", at: [335, 135] },
      { d: "M0 250Q100 165 230 262V400H0Z", color: "hijautua", at: [145, 275] },
      { d: "M170 265Q300 150 400 235V400H170Z", color: "hijau", at: [345, 260] },
      { d: "M0 318Q200 285 400 318V400H0Z", color: "hijau", at: [80, 385] },
      { d: poly([184, 302], [216, 302], [262, 400], [138, 400]), color: "coklat", at: [200, 362] },
      { d: rect(55, 225, 30, 92), color: "coklat", at: [70, 280] },
      { d: circle(45, 208, 38), color: "hijautua", at: [24, 214] },
      { d: circle(95, 208, 38), color: "hijautua", at: [116, 214] },
      { d: circle(70, 172, 42), color: "hijautua", at: [70, 150] },
      { d: circle(52, 190, 13), color: "merah", at: [52, 190] },
      { d: circle(90, 180, 13), color: "merah", at: [90, 180] },
      { d: circle(73, 221, 13), color: "merah", at: [73, 221] },
      ...flower(36, "pink"),
      ...flower(104, "merah"),
      ...flower(296, "ungu"),
      ...flower(364, "oranye"),
      { d: rect(324, 298, 18, 24), color: "putih", at: [333, 310] },
      { d: "M300 302Q333 248 366 302Z", color: "merah", at: [333, 287] },
      { d: ellipse(276, 192, 20, 26), color: "pink", at: [272, 192] },
      { d: ellipse(312, 192, 20, 26), color: "oranye", at: [316, 192] },
    ],
    details: [{ d: "M294 170v46M294 172l-10-16M294 172l10-16" }],
  },
  {
    name: "Bawah Laut",
    emoji: "🐙",
    difficulty: "Sulit",
    palette: ["biru", "birumuda", "kuning", "hijau", "hijautua", "oranye", "merah", "putih", "ungu", "pink"],
    regions: [
      { d: rect(0, 0, 400, 400), color: "biru", at: [200, 75] },
      { d: "M0 0H400V35Q350 58 300 35T200 35T100 35T0 35Z", color: "birumuda", at: [150, 20] },
      { d: "M0 345Q100 318 200 348T400 338V400H0Z", color: "kuning", at: [160, 385] },
      weed(26, 220, "hijau"),
      weed(60, 262, "hijautua"),
      weed(374, 205, "hijau"),
      weed(340, 258, "hijautua"),
      { d: poly([195, 128], [255, 82], [255, 174]), color: "merah", at: [236, 128] },
      { d: ellipse(140, 128, 74, 48), color: "oranye", at: [103, 145] },
      { d: ellipse(142, 128, 13, 44), color: "putih", at: [142, 128] },
      { d: ellipse(178, 128, 11, 37), color: "putih", at: [178, 128] },
      ...smallFish(312, 90, "ungu", "pink"),
      ...smallFish(316, 176, "kuning", "oranye"),
      ...smallFish(58, 214, "merah", "kuning"),
      tentacle(166),
      tentacle(192),
      tentacle(218),
      tentacle(244),
      { d: ellipse(215, 240, 52, 44), color: "pink", at: [215, 218] },
      { d: circle(78, 328, 16), color: "merah", at: [78, 328] },
      { d: circle(148, 328, 16), color: "merah", at: [148, 328] },
      { d: ellipse(110, 353, 37, 23), color: "merah", at: [110, 362] },
      { d: star(306, 357, 34), color: "oranye", at: [306, 359] },
      { d: "M196 385Q226 322 256 385Z", color: "pink", at: [226, 370] },
      { d: circle(40, 90, 19), color: "birumuda", at: [40, 90] },
      { d: circle(45, 147, 14), color: "birumuda", at: [45, 147] },
      { d: circle(248, 52, 16), color: "birumuda", at: [248, 52] },
      { d: circle(378, 134, 15), color: "birumuda", at: [378, 134] },
      { d: circle(146, 207, 15), color: "birumuda", at: [146, 207] },
    ],
    details: [
      { d: circle(92, 116, 8), fill: true },
      { d: "M72 138q10 12 24 6" },
      { d: circle(296, 85, 4), fill: true },
      { d: circle(300, 171, 4), fill: true },
      { d: circle(42, 209, 4), fill: true },
      { d: circle(198, 243, 6), fill: true },
      { d: circle(232, 243, 6), fill: true },
      { d: "M203 260q12 10 24 0" },
      { d: circle(100, 345, 4), fill: true },
      { d: circle(120, 345, 4), fill: true },
    ],
  },
  {
    name: "Kota",
    emoji: "🏙️",
    difficulty: "Sulit",
    palette: ["birumuda", "kuning", "putih", "merah", "ungu", "oranye", "hijau", "pink", "abu", "coklat"],
    regions: [
      { d: rect(0, 0, 400, 400), color: "birumuda", at: [200, 30] },
      { d: circle(357, 48, 31), color: "kuning", at: [357, 48] },
      { d: cloud(68, 50), color: "putih", at: [68, 50] },
      { d: cloud(270, 46), color: "putih", at: [270, 46] },
      ...building(10, 140, "merah"),
      ...building(88, 90, "ungu"),
      ...building(166, 162, "oranye"),
      ...building(244, 105, "hijau"),
      ...building(322, 134, "pink"),
      { d: rect(0, 300, 400, 22), color: "coklat", at: [30, 311] },
      { d: rect(0, 320, 400, 80), color: "abu", at: [30, 386] },
      { d: rect(16, 352, 48, 17), color: "putih", at: [40, 361] },
      { d: rect(76, 352, 40, 17), color: "putih", at: [96, 361] },
      { d: rect(318, 352, 52, 17), color: "putih", at: [344, 361] },
      { d: poly([160, 340], [180, 306], [240, 306], [265, 340]), color: "oranye", at: [210, 323] },
      { d: rect(130, 336, 164, 37), color: "merah", at: [210, 354] },
      { d: circle(166, 374, 19), color: "coklat", at: [166, 374] },
      { d: circle(256, 374, 19), color: "coklat", at: [256, 374] },
    ],
  },
];
