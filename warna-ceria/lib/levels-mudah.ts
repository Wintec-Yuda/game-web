import { circle, ellipse, poly, rect } from "./shapes";
import type { Level } from "./types";

export const easyLevels: Level[] = [
  {
    name: "Apel",
    emoji: "🍎",
    difficulty: "Mudah",
    palette: ["merah", "hijau", "birumuda", "coklat"],
    regions: [
      { d: rect(0, 0, 400, 400), color: "birumuda", at: [55, 60] },
      { d: "M0 315Q200 285 400 315V400H0Z", color: "hijau", at: [60, 370] },
      { d: rect(186, 55, 28, 90), color: "coklat", at: [200, 85] },
      {
        d: "M200 130C160 95 80 110 80 200C80 280 140 340 200 320C260 340 320 280 320 200C320 110 240 95 200 130Z",
        color: "merah",
        at: [200, 220],
      },
      { d: "M214 100C240 45 310 50 335 72C300 125 245 122 214 100Z", color: "hijau", at: [275, 85] },
    ],
    details: [{ d: "M115 190Q118 155 148 143" }],
  },
  {
    name: "Ikan",
    emoji: "🐟",
    difficulty: "Mudah",
    palette: ["birumuda", "oranye", "merah", "kuning"],
    regions: [
      { d: rect(0, 0, 400, 400), color: "birumuda", at: [50, 55] },
      { d: "M0 345Q100 325 200 345T400 345V400H0Z", color: "kuning", at: [80, 375] },
      { d: poly([270, 200], [375, 115], [375, 285]), color: "merah", at: [342, 200] },
      { d: poly([130, 150], [230, 60], [260, 150]), color: "merah", at: [212, 105] },
      { d: poly([150, 250], [200, 335], [250, 250]), color: "merah", at: [200, 300] },
      { d: ellipse(190, 200, 115, 82), color: "oranye", at: [210, 200] },
    ],
    details: [
      { d: circle(130, 178, 11), fill: true },
      { d: "M85 220Q105 240 130 228" },
      { d: circle(60, 140, 9) },
      { d: circle(45, 110, 6) },
    ],
  },
  {
    name: "Rumah",
    emoji: "🏠",
    difficulty: "Mudah",
    palette: ["birumuda", "hijau", "merah", "kuning"],
    regions: [
      { d: rect(0, 0, 400, 400), color: "birumuda", at: [200, 40] },
      { d: rect(0, 300, 400, 100), color: "hijau", at: [50, 370] },
      { d: circle(60, 70, 38), color: "kuning", at: [60, 70] },
      { d: rect(265, 88, 40, 95), color: "merah", at: [285, 112] },
      { d: poly([65, 192], [200, 78], [335, 192]), color: "merah", at: [200, 150] },
      { d: rect(92, 190, 216, 132), color: "kuning", at: [200, 210] },
      { d: rect(174, 238, 52, 84), color: "merah", at: [196, 280] },
      { d: rect(108, 218, 50, 50), color: "birumuda", at: [133, 243] },
      { d: rect(242, 218, 50, 50), color: "birumuda", at: [267, 243] },
    ],
    details: [{ d: circle(215, 282, 4), fill: true }],
  },
];
