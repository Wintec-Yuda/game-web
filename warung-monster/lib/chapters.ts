import type { Look } from "@/components/Monster";
import { an, ANIMALS, CLOTHES, COLORS, FOODS, NUMBERS, PAINTABLE, WORDS } from "./words";

export type Kind = "serve" | "paint" | "count" | "find" | "action" | "dress" | "zoo" | "opposite" | "read" | "feast"
  | "stack" | "weather" | "body" | "need" | "deliver" | "cook" | "memory" | "spell" | "yesno" | "party";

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
  /** Cara main khusus babak ini (pesta terakhir mencampur semuanya). */
  kind?: Kind;
  /** Urutan yang harus diikuti (susun, masak, eja). */
  steps?: string[];
  /** Gambar yang ditanyakan. */
  show?: { word: string; color?: string };
  scene?: string;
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
  { title: "Burger Raksasa", icon: "🍔", kind: "stack", bg: "#ffe4c4", rounds: 6, friend: "Bubu", decor: "🍟",
    story: "Musim baru! Monster mau burger tinggi, urutannya harus tepat.", hello: "First, second, third!",
    how: "Dengarkan first, then, last. Ketuk sesuai urutan.", monster: { color: "#d97706", eyes: 2, top: "horns" } },
  { title: "Cuaca Ajaib", icon: "🌦️", kind: "weather", bg: "#dbeafe", rounds: 7, friend: "Awan", decor: "🌈",
    story: "Cuaca di kota monster berubah-ubah terus!", hello: "Look at the sky!",
    how: "Berikan benda yang dibutuhkan untuk cuacanya.", monster: { color: "#60a5fa", eyes: 1, top: "antenna" } },
  { title: "Geli-geli Tubuh", icon: "🤣", kind: "body", bg: "#d1fae5", rounds: 7, friend: "Gigi", decor: "🪞",
    story: "Monster raksasa ini gampang geli.", hello: "Don't tickle me!",
    how: "Sentuh bagian tubuh yang disebut.", monster: { color: "#34d399", eyes: 2, top: "tuft" } },
  { title: "Perasaan Monster", icon: "💗", kind: "need", bg: "#fbcfe8", rounds: 7, friend: "Mimi", decor: "💐",
    story: "Teman-temanmu butuh pertolongan. Dengarkan perasaannya.", hello: "I need help!",
    how: "Pilih benda yang bisa membantu.", monster: { color: "#c084fc", eyes: 2, top: "antenna" } },
  { title: "Kurir Kilat", icon: "🛵", kind: "deliver", bg: "#e2e8f0", rounds: 6, friend: "Ngeng", decor: "🚲",
    story: "Warungmu sekarang bisa antar pesanan!", hello: "Please deliver my food!",
    how: "Pilih tempat tujuan dan kendaraannya, lalu antar.", monster: { color: "#f43f5e", eyes: 1, top: "horns" } },
  { title: "Koki Cilik", icon: "👨‍🍳", kind: "cook", bg: "#fef9c3", rounds: 6, friend: "Sendok", decor: "🍳",
    story: "Saatnya memasak sendiri, langkah demi langkah.", hello: "Let's cook!",
    how: "Lakukan langkah memasak sesuai urutan.", monster: { color: "#84cc16", eyes: 3, top: "tuft" } },
  { title: "Kartu Rahasia", icon: "🃏", kind: "memory", bg: "#e9d5ff", rounds: 3, friend: "Poki", decor: "🎪",
    story: "Monster pesulap menantang daya ingatmu.", hello: "Can you remember?",
    how: "Buka dua kartu: cari gambar dan tulisannya.", monster: { color: "#6366f1", eyes: 3, top: "antenna" } },
  { title: "Balon Huruf Monster", icon: "🔤", kind: "spell", bg: "#cffafe", rounds: 6, friend: "Abece", decor: "🪁",
    story: "Huruf-huruf terbang jadi balon!", hello: "Let's spell!",
    how: "Pecahkan balon huruf satu per satu sampai jadi kata.", monster: { color: "#0ea5e9", eyes: 2, top: "tuft" } },
  { title: "Detektif Ya atau Tidak", icon: "🕵️", kind: "yesno", bg: "#f5f5f4", rounds: 8, friend: "Intel", decor: "🔭",
    story: "Monster detektif suka bertanya, kadang menjebak!", hello: "Yes or no?",
    how: "Lihat gambarnya, jawab Yes atau No.", monster: { color: "#78716c", eyes: 1, top: "antenna" } },
  { title: "Pesta Ulang Tahun", icon: "🥳", kind: "party", bg: "#fde68a", rounds: 8, friend: "Ratu Lala", decor: "🎆",
    story: "Ulang tahun warung! Semua permainan musim ini jadi satu.", hello: "Happy birthday to us!",
    how: "Setiap babak permainannya berbeda. Dengarkan baik-baik!", monster: { color: "#ec4899", eyes: 3, top: "crown" } },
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

const WEATHER: [string, string, string][] = [
  ["rainy", "It is raining! I need an umbrella.", "umbrella"], ["rainy", "My feet are wet. I need boots.", "boots"],
  ["sunny", "It is very sunny! I need sunglasses.", "sunglasses"], ["snowy", "It is snowing. I need a jacket.", "jacket"],
  ["snowy", "My hands are cold. I need gloves.", "gloves"], ["windy", "It is windy! I want to fly a kite.", "kite"],
  ["hot", "It is so hot! I want ice cream.", "icecream"],
];
const NEEDS: [string, string][] = [
  ["thirsty", "water"], ["hungry", "bread"], ["sleepy", "bed"], ["dirty", "soap"],
  ["scared", "teddy"], ["bored", "ball"], ["cold", "jacket"],
];
const BODY_PARTS = ["head", "eyes", "nose", "mouth", "ears", "tummy", "hands", "feet"];
const PLACES_TO = ["school", "park", "house", "hospital"];
const RIDES = ["bike", "bus", "car", "boat"];
const VERBS = ["wash", "cut", "mix", "bake", "pour", "eat"];
const SPELLING = ["cat", "dog", "egg", "bed", "box", "cake", "fish", "milk", "duck", "frog"];
const THINGS = [...FOODS.slice(0, 8), ...ANIMALS, ...PAINTABLE];

const sequenceOrder = (pool: string[], length: number, lead: string): Order => {
  const steps = some(pool, length);
  const spoken = steps.map((k, i) => `${i === 0 ? "first" : i === steps.length - 1 ? "last" : "then"}, ${lead}${en(k)}`);
  return {
    say: `${spoken.join(". ")}.`.replace(/(^|\. )([a-z])/g, (_, a, b) => a + b.toUpperCase()),
    idn: `Urutannya: ${steps.map(id).join(", ")}.`, words: steps, steps, want: {},
    choices: shuffle([...steps, ...some(pool.filter((p) => !steps.includes(p)), Math.min(2, pool.length - steps.length))]).map((k) => choice(k)),
  };
};

/** Satu babak untuk permainan musim kedua; `i` menentukan tingkat kesulitan. */
function round2(kind: Kind, n: number): Order[] {
  const list = (make: (i: number) => Order) => Array.from({ length: n }, (_, i) => make(i));
  switch (kind) {
    case "stack":
      return list((i) => sequenceOrder(["bread", "cheese", "egg", "carrot", "fish", "lemon", "chili"], i < 2 ? 2 : i < 4 ? 3 : 4, "the "));
    case "cook":
      return list((i) => sequenceOrder(VERBS, i < 3 ? 2 : 3, ""));
    case "weather":
      return some(WEATHER, n).map(([scene, say, item]) => ({
        say, scene, idn: `Cuaca ${scene === "hot" ? "panas" : id(scene)}: berikan ${id(item)}.`, words: [item, ...(scene === "hot" ? [] : [scene])], want: { [item]: 1 },
        choices: shuffle([item, ...some(["umbrella", "boots", "sunglasses", "jacket", "gloves", "kite", "icecream"].filter((x) => x !== item), 3)]).map((k) => choice(k)),
      }));
    case "need":
      return some(NEEDS, n).map(([feel, item]) => ({
        say: `I am ${feel}.`, idn: `Aku ${id(feel)}.`, words: [feel, item], want: { [item]: 1 },
        choices: shuffle([item, ...some(NEEDS.map((x) => x[1]).filter((x) => x !== item), 3)]).map((k) => choice(k)),
      }));
    case "body":
      return some(BODY_PARTS, n).map((part) => ({
        say: `Touch my ${part}!`, idn: `Sentuh ${id(part)} aku!`, words: [part], want: { [part]: 1 }, choices: [],
      }));
    case "deliver":
      return list(() => {
        const place = any(PLACES_TO);
        const ride = any(RIDES);
        const food = any(["cake", "bread", "milk", "banana"]);
        return {
          say: `Take the ${en(food)} to the ${en(place)} by ${en(ride)}.`,
          idn: `Antar ${id(food)} ke ${id(place)} naik ${id(ride)}.`, words: [food, place, ride], want: { [place]: 1, [ride]: 1 },
          choices: [...shuffle(PLACES_TO).map((p) => choice(p, undefined, "place")), ...shuffle(RIDES).map((r) => choice(r, undefined, "ride"))],
        };
      });
    case "memory":
      return list((i) => {
        const words = some([...FOODS, ...ANIMALS], 4 + Math.min(i, 2));
        return {
          say: "Find the pairs!", idn: "Pasangkan gambar dengan tulisannya.", words, want: {},
          choices: shuffle(words.flatMap((w) => [choice(w), choice(w, undefined, "text")])),
        };
      });
    case "spell":
      return some(SPELLING, n).map((w) => {
        const steps = en(w).split("");
        const extra = some("abcdefghijklmnoprstuw".split("").filter((l) => !steps.includes(l)), 2);
        return {
          say: `Spell: ${en(w)}.`, idn: `Eja kata untuk ${id(w)}.`, words: [w], steps, show: { word: w }, want: {},
          choices: shuffle([...steps, ...extra]).map((l) => ({ key: l, word: l })),
        };
      });
    default: {
      const truths = shuffle(Array.from({ length: n }, (_, i) => i % 2 === 0));
      return some(THINGS, n).map((t, i) => {
        const color = PAINTABLE.includes(t) ? any(Object.keys(COLORS)) : undefined;
        const wrongColor = color && i % 2 ? any(Object.keys(COLORS).filter((c) => c !== color)) : color;
        const asked = truths[i] || color ? t : any(THINGS.filter((x) => x !== t && !PAINTABLE.includes(x)));
        const askedColor = truths[i] ? color : color ? (wrongColor === color ? any(Object.keys(COLORS).filter((c) => c !== color)) : wrongColor) : undefined;
        const phrase = askedColor ? `${askedColor} ${en(asked)}` : en(asked);
        return {
          say: `Is it ${an(phrase)}?`, idn: `Apakah ini ${id(asked)}${askedColor ? ` ${id(askedColor)}` : ""}?`,
          words: [t, ...(color ? [color] : [])], show: { word: t, color }, want: { [truths[i] ? "yes" : "no"]: 1 },
          choices: [{ key: "yes", word: "yes" }, { key: "no", word: "no" }],
        };
      });
    }
  }
}

export function makeOrders(chapter: Chapter): Order[] {
  const n = chapter.rounds;
  if (chapter.kind === "party") {
    const kinds = shuffle<Kind>(["stack", "weather", "body", "need", "deliver", "cook", "spell", "yesno"]);
    return kinds.slice(0, n).map((kind) => ({ ...round2(kind, 2)[1], kind }));
  }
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
    default:
      return round2(chapter.kind, n);
  }
}

export const starsFor = (mistakes: number) => (mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1);
