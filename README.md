# game-web

Kumpulan game web untuk anak-anak (sekitar 5–7 tahun), berbahasa Indonesia.

| Game | Cara main |
|---|---|
| Warna Ceria | Mewarnai sesuai nomor |
| Kuas Ajaib | Gosok gambar untuk membangunkan hewan; Level 3 senter malam, mandi lumpur, kuas kembar |
| Roket Hitung | Mewarnai sambil berhitung tambah dan kurang |
| Balon Huruf | Pecahkan balon huruf untuk menyusun kata |
| Lab Warna | Campur warna di kuali lalu hidupkan gambar; Level 2 bunglon, naga jahil, kembang api ingatan |
| Dunia Boneka | Buat boneka, lalu tata ruang pesta dan dapur |
| Capit Ajaib | Mesin capit boneka kejutan, hadiah masuk ke Kotak Boneka |
| Jalan Hitung | Jalur tambah-kurang di tiga dunia, Level 2 berupa papan labirin ular tangga (30 boneka kerajaan sebagai hadiah) |
| Warung Monster | Belajar bahasa Inggris: 20 chapter (2 musim) melayani monster, dengan suara, animasi, dan Buku Kata |
| Pabrik Angka Ajaib | Teka-teki matematika 3 Level: rakit mesin, bongkar mesin rahasia, gerbang aturan, dan tantangan tanpa akhir |

Tiap game punya 9 level (Warna Ceria dan Kuas Ajaib punya 2 Level, 18 gambar). Dibuat dengan Next.js dan TypeScript.

## Menjalankan

Butuh Node.js 22.18 atau lebih baru.

```bash
# sekali saja: pasang dependensi tiap game
for g in warna-ceria kuas-ajaib roket-hitung balon-huruf lab-warna dunia-boneka capit-boneka jalan-hitung warung-monster pabrik-angka; do npm install --prefix "$g"; done

# build semua game dan jalankan di http://localhost:3002
npm start
```

Hasil build statis ada di folder `dist/`.

## Penyimpanan

Boneka, bintang, dan pengaturan suara disimpan di database SQLite `data/game.db`
(dibuat otomatis, tidak ikut ke Git). Server kecil di `server/server.ts` menyajikan
game sekaligus menyimpan data, jadi data tetap ada walau peramban dibersihkan dan
sama di `localhost` maupun `127.0.0.1`. Data lama di peramban diunggah otomatis
sekali saat pertama dibuka. Jika server tidak tersedia, game memakai
`localStorage` seperti biasa. Cadangan cukup menyalin file `data/game.db`.

Setelah `npm run build`, server saja bisa dijalankan dengan `npm run serve`.
