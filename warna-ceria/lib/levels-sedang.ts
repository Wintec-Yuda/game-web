import { circle, ellipse, poly, rect, star } from "./shapes";
import type { Level } from "./types";

const petals = Array.from({ length: 8 }, (_, i) => {
  const a = (Math.PI / 4) * i;
  const x = (r: number) => Math.round(200 + Math.cos(a) * r);
  const y = (r: number) => Math.round(150 + Math.sin(a) * r);
  return {
    d: circle(x(65), y(65), 36),
    color: i % 2 === 0 ? ("pink" as const) : ("ungu" as const),
    at: [x(80), y(80)] as [number, number],
  };
});

export const mediumLevels: Level[] = [
  {
    name: "Kucing",
    emoji: "🐱",
    difficulty: "Sedang",
    palette: ["birumuda", "oranye", "pink", "hijau", "kuning", "ungu"],
    regions: [
      { d: rect(0, 0, 400, 400), color: "birumuda", at: [50, 180] },
      { d: rect(0, 320, 400, 80), color: "hijau", at: [28, 385] },
      { d: ellipse(200, 352, 155, 36), color: "ungu", at: [95, 358] },
      {
        d: "M262 300C340 312 372 250 346 198C334 176 302 190 314 214C334 248 314 272 262 268Z",
        color: "oranye",
        at: [336, 245],
      },
      { d: ellipse(200, 280, 82, 70), color: "oranye", at: [137, 280] },
      { d: ellipse(200, 295, 45, 48), color: "kuning", at: [200, 290] },
      { d: ellipse(165, 345, 30, 19), color: "kuning", at: [165, 345] },
      { d: ellipse(235, 345, 30, 19), color: "kuning", at: [235, 345] },
      { d: poly([105, 150], [100, 25], [192, 85]), color: "oranye", at: [108, 92] },
      { d: poly([295, 150], [300, 25], [208, 85]), color: "oranye", at: [292, 92] },
      { d: poly([116, 100], [113, 46], [162, 76]), color: "pink", at: [129, 69] },
      { d: poly([284, 100], [287, 46], [238, 76]), color: "pink", at: [271, 69] },
      { d: circle(200, 155, 87), color: "oranye", at: [200, 98] },
      { d: ellipse(200, 196, 42, 30), color: "kuning", at: [200, 212] },
      { d: circle(143, 186, 18), color: "pink", at: [143, 186] },
      { d: circle(257, 186, 18), color: "pink", at: [257, 186] },
      { d: circle(45, 300, 32), color: "pink", at: [45, 300] },
      { d: rect(312, 25, 70, 70), color: "ungu", at: [347, 33] },
      { d: rect(327, 40, 40, 40), color: "kuning", at: [347, 60] },
    ],
    details: [
      { d: ellipse(167, 143, 9, 13), fill: true },
      { d: ellipse(233, 143, 9, 13), fill: true },
      { d: "M191 180h18l-9 10Z", fill: true },
      { d: "M200 190q-8 12-18 4M200 190q8 12 18 4" },
      { d: "M125 205l-45 6M128 217l-40 16M275 205l45 6M272 217l40 16" },
    ],
  },
  {
    name: "Roket",
    emoji: "🚀",
    difficulty: "Sedang",
    palette: ["birutua", "merah", "birumuda", "kuning", "oranye", "ungu", "hijau"],
    regions: [
      { d: rect(0, 0, 400, 400), color: "birutua", at: [295, 145] },
      { d: circle(75, 90, 50), color: "ungu", at: [75, 90] },
      { d: circle(330, 80, 42), color: "kuning", at: [350, 62] },
      { d: circle(314, 66, 13), color: "oranye", at: [314, 66] },
      { d: circle(343, 96, 13), color: "oranye", at: [343, 96] },
      { d: star(55, 195, 28), color: "kuning", at: [55, 197] },
      { d: star(345, 195, 28), color: "kuning", at: [345, 197] },
      { d: star(52, 290, 28), color: "kuning", at: [52, 292] },
      { d: star(348, 290, 28), color: "kuning", at: [348, 292] },
      { d: "M0 370Q100 335 200 368T400 358V400H0Z", color: "hijau", at: [70, 385] },
      { d: poly([150, 205], [92, 302], [150, 282]), color: "merah", at: [134, 262] },
      { d: poly([250, 205], [308, 302], [250, 282]), color: "merah", at: [266, 262] },
      { d: "M158 278C135 330 180 352 200 390C220 352 265 330 242 278Z", color: "oranye", at: [200, 366] },
      { d: "M176 278C162 315 190 328 200 350C210 328 238 315 224 278Z", color: "kuning", at: [200, 305] },
      { d: rect(150, 128, 100, 154), color: "birumuda", at: [200, 224] },
      { d: "M150 130C153 75 180 42 200 28C220 42 247 75 250 130Z", color: "merah", at: [200, 95] },
      { d: circle(200, 176, 39), color: "merah", at: [200, 145] },
      { d: circle(200, 176, 24), color: "birumuda", at: [200, 176] },
      { d: rect(150, 244, 100, 30), color: "ungu", at: [200, 259] },
    ],
    details: [{ d: "M186 170q4-10 14-10" }],
  },
  {
    name: "Bunga",
    emoji: "🌸",
    difficulty: "Sedang",
    palette: ["birumuda", "hijau", "pink", "kuning", "ungu", "coklat", "oranye", "putih"],
    regions: [
      { d: rect(0, 0, 400, 400), color: "birumuda", at: [45, 180] },
      { d: rect(0, 352, 400, 48), color: "hijau", at: [55, 376] },
      { d: circle(50, 52, 34), color: "kuning", at: [50, 52] },
      { d: "M300 60c-28-2-20-32 6-26 6-26 46-24 48 2 26-6 34 26 10 24Z", color: "putih", at: [328, 46] },
      { d: rect(189, 210, 22, 110), color: "hijau", at: [200, 282] },
      { d: "M192 292C162 248 115 253 96 270C118 308 165 314 192 292Z", color: "hijau", at: [142, 280] },
      { d: "M208 292C238 248 285 253 304 270C282 308 235 314 208 292Z", color: "hijau", at: [258, 280] },
      { d: poly([150, 332], [250, 332], [235, 392], [165, 392]), color: "coklat", at: [200, 365] },
      { d: rect(138, 308, 124, 26), color: "oranye", at: [200, 321] },
      ...petals,
      { d: circle(200, 150, 40), color: "kuning", at: [200, 150] },
      { d: ellipse(322, 222, 24, 30), color: "ungu", at: [318, 222] },
      { d: ellipse(366, 222, 24, 30), color: "oranye", at: [370, 222] },
    ],
    details: [
      { d: "M344 198v52M344 200l-12-18M344 200l12-18" },
      { d: circle(186, 140, 4), fill: true },
      { d: circle(214, 140, 4), fill: true },
      { d: "M184 164q16 14 32 0" },
    ],
  },
];
