export interface Word {
  en: string;
  id: string;
  pic: string;
  plural?: string;
}

const w = (en: string, id: string, pic: string, plural = `${en}s`): Word => ({ en, id, pic, plural });

export const WORDS: Record<string, Word> = {
  apple: w("apple", "apel", "🍎"),
  banana: w("banana", "pisang", "🍌"),
  bread: w("bread", "roti", "🍞"),
  egg: w("egg", "telur", "🥚"),
  milk: w("milk", "susu", "🥛"),
  cheese: w("cheese", "keju", "🧀"),
  carrot: w("carrot", "wortel", "🥕"),
  fish: w("fish", "ikan", "🐟", "fish"),
  cake: w("cake", "kue", "🍰"),
  chili: w("chili", "cabai", "🌶️"),
  icecream: w("ice cream", "es krim", "🍦"),
  lemon: w("lemon", "lemon", "🍋"),
  strawberry: w("strawberry", "stroberi", "🍓", "strawberries"),
  cookie: w("cookie", "biskuit", "🍪"),

  red: w("red", "merah", "🔴"),
  blue: w("blue", "biru", "🔵"),
  yellow: w("yellow", "kuning", "🟡"),
  green: w("green", "hijau", "🟢"),
  purple: w("purple", "ungu", "🟣"),
  orange: w("orange", "oranye", "🟠"),
  pink: w("pink", "merah muda", "🌸"),

  one: w("one", "satu", "1️⃣"),
  two: w("two", "dua", "2️⃣"),
  three: w("three", "tiga", "3️⃣"),
  four: w("four", "empat", "4️⃣"),
  five: w("five", "lima", "5️⃣"),
  six: w("six", "enam", "6️⃣"),

  cupcake: w("cupcake", "kue mangkuk", "🧁"),
  juice: w("juice", "jus", "🧃"),
  balloon: w("balloon", "balon", "🎈"),
  heart: w("heart", "hati", "❤️"),

  table: w("table", "meja", "🍽️"),
  box: w("box", "kotak", "📦", "boxes"),
  bed: w("bed", "tempat tidur", "🛏️"),
  chair: w("chair", "kursi", "🪑"),
  in: w("in", "di dalam", "📥"),
  on: w("on", "di atas", "⬆️"),
  under: w("under", "di bawah", "⬇️"),

  window: w("window", "jendela", "🪟"),
  door: w("door", "pintu", "🚪"),
  hands: w("hands", "tangan", "👐", "hands"),
  lamp: w("lamp", "lampu", "💡"),
  book: w("book", "buku", "📖"),
  water: w("water", "air", "💧", "water"),
  teeth: w("teeth", "gigi", "🦷", "teeth"),
  sleep: w("sleep", "tidur", "😴"),

  hat: w("hat", "topi", "🎩"),
  shirt: w("shirt", "baju", "👕"),
  shoes: w("shoes", "sepatu", "👟", "shoes"),
  glasses: w("glasses", "kacamata", "👓", "glasses"),

  lion: w("lion", "singa", "🦁"),
  cat: w("cat", "kucing", "🐱"),
  dog: w("dog", "anjing", "🐶"),
  duck: w("duck", "bebek", "🦆"),
  frog: w("frog", "katak", "🐸"),
  monkey: w("monkey", "monyet", "🐵"),
  elephant: w("elephant", "gajah", "🐘"),
  rabbit: w("rabbit", "kelinci", "🐰"),
  horse: w("horse", "kuda", "🐴"),
  bird: w("bird", "burung", "🐦"),

  big: w("big", "besar", "🐘"),
  small: w("small", "kecil", "🐜"),
  happy: w("happy", "senang", "😀"),
  sad: w("sad", "sedih", "😢"),
  hot: w("hot", "panas", "🔥"),
  cold: w("cold", "dingin", "❄️"),
  long: w("long", "panjang", "📏"),
  short: w("short", "pendek", "🤏"),

  umbrella: w("umbrella", "payung", "☂️"),
  boots: w("boots", "sepatu bot", "👢", "boots"),
  sunglasses: w("sunglasses", "kacamata hitam", "🕶️", "sunglasses"),
  jacket: w("jacket", "jaket", "🧥"),
  gloves: w("gloves", "sarung tangan", "🧤", "gloves"),
  kite: w("kite", "layang-layang", "🪁"),
  sunny: w("sunny", "cerah", "☀️"),
  rainy: w("rainy", "hujan", "🌧️"),
  snowy: w("snowy", "bersalju", "🌨️"),
  windy: w("windy", "berangin", "🌬️"),

  thirsty: w("thirsty", "haus", "🥤"),
  hungry: w("hungry", "lapar", "😋"),
  sleepy: w("sleepy", "mengantuk", "🥱"),
  dirty: w("dirty", "kotor", "🫣"),
  scared: w("scared", "takut", "😨"),
  bored: w("bored", "bosan", "😑"),
  soap: w("soap", "sabun", "🧼"),
  teddy: w("teddy bear", "boneka beruang", "🧸"),
  ball: w("ball", "bola", "⚽"),

  head: w("head", "kepala", "🙂"),
  eyes: w("eyes", "mata", "👀", "eyes"),
  nose: w("nose", "hidung", "👃"),
  mouth: w("mouth", "mulut", "👄"),
  ears: w("ears", "telinga", "👂", "ears"),
  tummy: w("tummy", "perut", "🫃"),
  feet: w("feet", "kaki", "🦶", "feet"),

  school: w("school", "sekolah", "🏫"),
  park: w("park", "taman", "🏞️"),
  house: w("house", "rumah", "🏠"),
  hospital: w("hospital", "rumah sakit", "🏥"),
  bike: w("bike", "sepeda", "🚲"),
  bus: w("bus", "bus", "🚌", "buses"),
  car: w("car", "mobil", "🚗"),
  boat: w("boat", "perahu", "⛵"),

  wash: w("wash", "cuci", "🚿"),
  cut: w("cut", "potong", "🔪"),
  mix: w("mix", "aduk", "🥣"),
  bake: w("bake", "panggang", "🔥"),
  pour: w("pour", "tuang", "🫗"),
  eat: w("eat", "makan", "🍽️"),
};

export const COLORS: Record<string, string> = {
  red: "#ef4444",
  blue: "#3b82f6",
  yellow: "#facc15",
  green: "#22c55e",
  purple: "#a855f7",
  orange: "#fb923c",
  pink: "#f472b6",
};

export const NUMBERS = ["", "one", "two", "three", "four", "five", "six"];
/** "a/an" di depan kata; benda tak terhitung tanpa keduanya. */
export const an = (word: string) => (/(milk|bread|cheese)$/.test(word) ? word : `${/^[aeiou]/i.test(word) ? "an" : "a"} ${word}`);
export const FOODS = ["apple", "banana", "bread", "egg", "milk", "cheese", "carrot", "fish", "cake", "chili", "icecream", "lemon"];
export const PAINTABLE = ["cupcake", "juice", "balloon", "heart"];
export const ANIMALS = ["lion", "cat", "dog", "duck", "frog", "monkey", "elephant", "rabbit", "horse", "bird"];
export const CLOTHES = ["hat", "shirt", "shoes", "glasses"];
