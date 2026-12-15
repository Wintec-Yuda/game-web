# game-web

Kumpulan game web untuk anak-anak (sekitar 5–7 tahun), berbahasa Indonesia.

| Game | Cara main |
|---|---|
| Warna Ceria | Mewarnai sesuai nomor |
| Kuas Ajaib | Gosok gambar untuk membangunkan hewan |
| Roket Hitung | Mewarnai sambil berhitung tambah dan kurang |
| Balon Huruf | Pecahkan balon huruf untuk menyusun kata |
| Lab Warna | Campur warna di kuali lalu hidupkan gambar |
| Dunia Boneka | Buat boneka, lalu tata ruang pesta dan dapur |

Tiap game punya 9 level. Dibuat dengan Next.js dan TypeScript.

## Menjalankan

Butuh Node.js dan Python 3.

```bash
# sekali saja: pasang dependensi tiap game
for g in warna-ceria kuas-ajaib roket-hitung balon-huruf lab-warna dunia-boneka; do npm install --prefix "$g"; done

# build semua game dan jalankan di http://localhost:3002
npm start
```

Hasil build statis ada di folder `dist/`.
