import type { Look } from "@/components/Monster";
import { an, ANIMALS, CLOTHES, COLORS, FOODS, NUMBERS, PAINTABLE, WORDS } from "./words";

export type Kind = "serve" | "paint" | "count" | "find" | "action" | "dress" | "zoo" | "opposite" | "read" | "feast";

/** Satu pilihan: kata benda, warna (bila diwarnai), dan sifat lawan kata. */
export interface Choice {
  key: string;
  word: string;
  color?: string;
  trait?: string;
}

export interface Order {
  say: string;
  idn: string;
  words: string[];
  choices: Choice[];
  /** Kunci pilihan → jumlah yang diminta. */
  want: Record<string, number>;
}

export interface Chapter {
  title: string;
  icon: string;
  kind: Kind;
  story: string;
  hello: string;
  how: string;
  bg: string;
  monster: Look;
  friend: string;
  decor: string;
  rounds: number;
}

export const CHAPTERS: Chapter[] = [
  { title: "Buka Warung", icon: "🏪", kind: "serve", bg: "#ffedd5", rounds: 7, friend: "Momo", decor: "🪴",
    story: "Warungmu baru buka! Monster pertama datang dengan perut keroncongan.", hello: "Hello! I am hungry!",
    how: "Dengarkan pesanannya, lalu ketuk makanannya.", monster: { color: "#8b7cf6", eyes: 2, top: "horns" } },
  { title: "Dapur Warna", icon: "🎨", kind: "paint", bg: "#fce7f3", rounds: 6, friend: "Pipi", decor: "🎈",
    story: "Monster yang satu ini pilih-pilih warna.", hello: "I love colors!",
    how: "Pilih bendanya, cat warnanya, lalu sajikan.", monster: { color: "#f472b6", eyes: 1, top: "antenna" } },
  { title: "Pesta Monster", icon: "🎉", kind: "count", bg: "#fef9c3", rounds: 6, friend: "Bobo", decor: "🏮",
    story: "Ada pesta! Pesanannya harus dihitung dengan teliti.", hello: "Let's have a party!",
    how: "Ketuk makanan satu per satu sambil berhitung, lalu sajikan.", monster: { color: "#fb923c", eyes: 3, top: "tuft" } },
  { title: "Kulkas Berantakan", icon: "🔍", kind: "find", bg: "#e0f2fe", rounds: 6, friend: "Kiki", decor: "🖼️",
    story: "Si monster jahil menyembunyikan bahan masakan di seluruh dapur!", hello: "Hee hee! Can you find it?",
    how: "Dengarkan tempatnya: in, on, atau under.", monster: { color: "#22c55e", eyes: 2, top: "antenna" } },
  { title: "Monster Sakit", icon: "🤒", kind: "action", bg: "#dcfce7", rounds: 7, friend: "Lulu", decor: "🧸",
    story: "Langgananmu demam. Yuk rawat sampai sembuh!", hello: "Oh no. I am sick.",
    how: "Lakukan yang diminta dengan mengetuk benda di kamar.", monster: { color: "#94c973", eyes: 2, top: "tuft" } },
  { title: "Toko Baju", icon: "👕", kind: "dress", bg: "#ede9fe", rounds: 6, friend: "Nana", decor: "🎏",
    story: "Monster mau tampil keren. Dandani dia!", hello: "Make me beautiful!",
    how: "Ketuk baju yang diminta, lalu tekan Selesai.", monster: { color: "#38bdf8", eyes: 2, top: "tuft" } },
  { title: "Kebun Binatang", icon: "🦁", kind: "zoo", bg: "#ecfccb", rounds: 6, friend: "Gogo", decor: "🪅",
    story: "Hewan-hewan lepas dari kebun binatang!", hello: "Help! Catch the animals!",
    how: "Tangkap hewan yang disebut. Mereka bergerak terus!", monster: { color: "#eab308", eyes: 2, top: "horns" } },
  { title: "Serba Kebalikan", icon: "↔️", kind: "opposite", bg: "#ffe4e6", rounds: 8, friend: "Zuzu", decor: "🌟",
    story: "Monster kembar suka yang serba berlawanan.", hello: "Big or small? Happy or sad?",
    how: "Pilih gambar dengan sifat yang diminta.", monster: { color: "#f87171", eyes: 3, top: "horns" } },
  { title: "Kelas Membaca", icon: "📚", kind: "read", bg: "#cffafe", rounds: 8, friend: "Titi", decor: "🎂",
    story: "Monster kecil baru belajar membaca. Bantu dia!", hello: "What is this? Teach me!",
    how: "Lihat gambarnya, lalu pilih tulisan yang benar.", monster: { color: "#2dd4bf", eyes: 1, top: "tuft" } },
  { title: "Festival Raja Monster", icon: "👑", kind: "feast", bg: "#fef3c7", rounds: 6, friend: "Raja Grum", decor: "👑",
    story: "Raja Monster datang ke warungmu. Pesanannya panjang sekali!", hello: "I am the Monster King! Feed me!",
    how: "Siapkan semua pesanan, lalu sajikan.", monster: { color: "#7c3aed", eyes: 3, top: "crown" } },
];

export const shuffle = <T,>(list: T[]) =>
  list.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const some = <T,>(list: T[], n: number) => shuffle(list).slice(0, n);

const en = (k: string) => WORDS[k].en;
const id = (k: string) => WORDS[k].id;
const many = (k: string, n: number) => (n > 1 ? `${NUMBERS[n]} ${WORDS[k].plural}` : `one ${en(k)}`);
const choice = (word: string, color?: string, trait?: string): Choice => ({ key: [trait, color, word].filter(Boolean).join("-"), word, color, trait });
/** Deret target tanpa pengulangan sampai daftarnya habis. */
const deck = (list: string[], n: number) => Array.from({ length: n }, (_, i) => i).reduce<string[]>((out, i) => (i % list.length ? out : [...out, ...shuffle(list)]), []).slice(0, n);

export const SPOTS: [string, string][] = [["on", "table"], ["under", "table"], ["in", "box"], ["on", "box"], ["on", "bed"], ["under", "bed"], ["on", "chair"], ["under", "chair"]];

export const ACTIONS: Record<string, { say: string; idn: string; words: string[] }> = {
  window: { say: "Open the window, please.", idn: "Buka jendelanya.", words: ["window"] },
  door: { say: "Close the door, please.", idn: "Tutup pintunya.", words: ["door"] },
  hands: { say: "Wash your hands.", idn: "Cuci tanganmu.", words: ["hands"] },
  lamp: { say: "Turn on the lamp.", idn: "Nyalakan lampunya.", words: ["lamp"] },
  book: { say: "Read me a book.", idn: "Bacakan aku buku.", words: ["book"] },
  water: { say: "I want to drink water.", idn: "Aku mau minum air.", words: ["water"] },
  teeth: { say: "Brush your teeth.", idn: "Sikat gigimu.", words: ["teeth"] },
  sleep: { say: "Good night. I want to sleep.", idn: "Selamat malam, aku mau tidur.", words: ["sleep"] },
};

const PAIRS: [string, string, string[]][] = [
  ["big", "small", ["apple", "fish", "cake"]],
  ["happy", "sad", ["monster"]],
  ["hot", "cold", ["milk", "water"]],
  ["long", "short", ["snake"]],
];

export function makeOrders(chapter: Chapter): Order[] {
  const n = chapter.rounds;
  switch (chapter.kind) {
    case "serve": {
      const specials = some(["chili", "icecream", "lemon"], 3);
      const targets = shuffle([...specials, ...some(FOODS.filter((f) => !specials.includes(f)), n - 3)]);
      return targets.map((t) => ({
        say: any([`I want ${an(en(t))}, please!`, `Can I have ${an(en(t))}?`, `Give me ${an(en(t))}!`]),
        idn: `Aku mau ${id(t)}.`, words: [t], want: { [t]: 1 },
        choices: shuffle([t, ...some(FOODS.filter((f) => f !== t), 5)]).map((f) => choice(f)),
      }));
    }
    case "paint":
      return deck(PAINTABLE, n).map((t) => {
        const color = any(Object.keys(COLORS));
        return {
          say: `I want ${an(color)} ${en(t)}, please!`, idn: `Aku mau ${id(t)} warna ${id(color)}.`,
          words: [t, color], want: { [choice(t, color).key]: 1 }, choices: PAINTABLE.map((p) => choice(p)),
        };
      });
    case "count":
      return deck(["apple", "cookie", "egg", "strawberry", "banana", "carrot"], n).map((t, i) => {
        const count = i < 2 ? 1 + Math.floor(Math.random() * 3) : 3 + Math.floor(Math.random() * 4);
        const others = some(["apple", "cookie", "egg", "strawberry", "banana", "carrot"].filter((f) => f !== t), 3);
        return {
          say: `${many(t, count)}, please!`, idn: `${count} ${id(t)}.`, words: [t, NUMBERS[count]],
          want: { [t]: count }, choices: shuffle([t, ...others]).map((f) => choice(f)),
        };
      });
    case "find":
      return some(SPOTS, n).map(([prep, place]) => {
        const item = any(["egg", "milk", "cheese", "carrot", "lemon", "bread"]);
        return {
          say: `Find the ${en(item)} ${prep} the ${en(place)}.`, idn: `Cari ${id(item)} ${id(prep)} ${id(place)}.`,
          words: [item, prep, place], want: { [`${prep}-${place}`]: 1 },
          choices: SPOTS.map(([p, f]) => ({ key: `${p}-${f}`, word: item })),
        };
      });
    case "action":
      return some(Object.keys(ACTIONS), n).map((k) => ({
        say: ACTIONS[k].say, idn: ACTIONS[k].idn, words: ACTIONS[k].words, want: { [k]: 1 },
        choices: Object.keys(ACTIONS).map((a) => choice(a)),
      }));
    case "dress":
      return Array.from({ length: n }, (_, i) => {
        const items = some(CLOTHES, i < 3 ? 1 : 2);
        const palette = some(Object.keys(COLORS), 3);
        const wanted = items.map((item) => choice(item, any(palette)));
        return {
          say: `Put on the ${wanted.map((c) => `${c.color} ${en(c.word)}`).join(" and the ")}.`,
          idn: `Pakaikan ${wanted.map((c) => `${id(c.word)} ${id(c.color!)}`).join(" dan ")}.`,
          words: wanted.flatMap((c) => [c.word, c.color!]),
          want: Object.fromEntries(wanted.map((c) => [c.key, 1])),
          choices: CLOTHES.flatMap((item) => palette.map((color) => choice(item, color))),
        };
      });
    case "zoo":
      return deck(ANIMALS, n).map((t, i) => {
        const count = i < 3 ? 1 : 2 + Math.floor(Math.random() * 2);
        const others = some(ANIMALS.filter((a) => a !== t), 8 - count);
        const flock = shuffle([...Array<string>(count).fill(t), ...others]);
        return {
          say: count > 1 ? `Catch ${many(t, count)}!` : `Catch the ${en(t)}!`, idn: `Tangkap ${count} ${id(t)}.`,
          words: count > 1 ? [t, NUMBERS[count]] : [t], want: { [t]: count }, choices: flock.map((a) => choice(a)),
        };
      });
    case "opposite":
      return shuffle(PAIRS.flatMap(([a, b, items]) => [[a, b, items], [b, a, items]] as const)).slice(0, n).map(([t, o, items]) => {
        const item = any([...items]);
        const right = choice(item, undefined, t);
        const noun = item === "monster" ? "monster" : item === "snake" ? "snake" : en(item);
        return {
          say: `I want the ${t} ${noun}.`, idn: `Aku mau yang ${id(t)}.`, words: [t], want: { [right.key]: 1 },
          choices: shuffle([right, choice(item, undefined, o)]),
        };
      });
    case "read":
      return some([...FOODS, ...ANIMALS], n).map((t) => ({
        say: "What is this?", idn: `Ini ${id(t)}.`, words: [t], want: { [t]: 1 },
        choices: shuffle([t, ...some([...FOODS, ...ANIMALS].filter((f) => f !== t), 2)]).map((f) => choice(f)),
      }));
    case "feast":
      return Array.from({ length: n }, (_, i) => {
        const color = any(Object.keys(COLORS));
        const other = any(Object.keys(COLORS).filter((c) => c !== color));
        const painted = choice(any(["cupcake", "balloon"]), color);
        const trap = choice(painted.word, other);
        const [food, extra1, extra2] = some(["apple", "banana", "egg", "fish", "cake", "carrot", "strawberry"], 3);
        const a = 1 + Math.floor(Math.random() * (i < 3 ? 2 : 3));
        const b = 1 + Math.floor(Math.random() * 3);
        const name = a > 1 ? WORDS[painted.word].plural : en(painted.word);
        return {
          say: `I want ${NUMBERS[a]} ${color} ${name} and ${many(food, b)}, please!`,
          idn: `Aku mau ${a} ${id(painted.word)} ${id(color)} dan ${b} ${id(food)}.`,
          words: [painted.word, color, food, NUMBERS[a], NUMBERS[b]],
          want: { [painted.key]: a, [food]: b },
          choices: shuffle([painted, trap, choice(food), choice(extra1), choice(extra2)]),
        };
      });
  }
}

export const starsFor = (mistakes: number) => (mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1);
