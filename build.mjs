// Membangun semua game lalu menyatukannya dengan halaman menu di folder dist/.
import { execSync } from "node:child_process";
import { cpSync, rmSync } from "node:fs";

const games = ["warna-ceria", "kuas-ajaib", "roket-hitung", "balon-huruf", "lab-warna", "dunia-boneka", "capit-boneka", "jalan-hitung", "warung-monster", "pabrik-angka"];

rmSync("dist", { recursive: true, force: true });
cpSync("menu", "dist", { recursive: true });
for (const game of games) {
  execSync("npm run build", {
    cwd: game,
    stdio: "inherit",
    env: { ...process.env, BASE_PATH: `/${game}`, NEXT_PUBLIC_MENU: "1" },
  });
  cpSync(`${game}/out`, `dist/${game}`, { recursive: true });
}
console.log("Selesai. Game ada di http://localhost:3002");
