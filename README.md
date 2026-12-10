# PALABUHANRATU LIFE — Coastal District Upgrade

**Versi 0.3.0 — Three.js world/detail upgrade**

Game simulasi kehidupan 3D berbasis browser. Proyek memakai HTML, CSS, JavaScript ES Modules, Three.js, Vite dan model pemain GLB.

Versi ini merupakan peningkatan besar dari vertical slice 0.2: geometri pantai dan laut diperluas, lingkungan permukiman dan pusat usaha dibuat lebih bervariasi, material permukaan mendapat tekstur procedural, palm tree dan kapal diperinci, NPC memiliki anatomi wajah serta pakaian yang lebih lengkap, kamera memiliki pemeriksaan tabrakan sederhana, dan pengaturan kualitas grafis ditambahkan.

> **Penting tentang realisme:** dunia 3D ini masih merupakan kawasan procedural yang terinspirasi lingkungan pesisir Palabuhanratu. Ia belum menjadi fotogrametri atau replika akurat seluruh kota Palabuhanratu. NPC procedural sekarang memiliki lebih banyak bagian anatomi dan variasi, tetapi belum setara manusia hasil scan/fotogrametri. Karakter Razka masih memakai GLB yang sudah ada di proyek; GLB itu belum diganti dengan hasil scan wajah baru. Panduan penggantian aset GLB disediakan di `ASSET_PIPELINE.md`.

## Yang ditingkatkan pada 0.3.0

### Lingkungan dan permukaan
- Terrain pesisir lebih luas dengan elevasi bukit/area belakang yang berubah halus.
- Hamparan pasir pantai bertekstur granular, variasi warna, butiran dan kerang kecil.
- Aspal bertekstur agregat, bercak dan retakan procedural.
- Tekstur rumput, beton, kayu dan genteng dibuat lokal saat runtime; tidak memerlukan request eksternal.
- Jalan utama dan cabang jalan lingkungan, marka, bahu jalan, trotoar, saluran drainase serta lampu jalan.
- Rumah warga dengan pondasi, dinding berwarna berbeda, jendela, pintu panel, teras, atap genteng, talang dan sebagian unit AC.
- Deretan toko/warung, pasar pesisir, masjid, balai warga, pos pantai, gerobak bakso ikan, warung pantai, pohon buah dan kebun.
- Kawasan pelabuhan ikan dengan area bongkar muat, bangunan pelelangan, peti ikan dan kapal nelayan bercadik.
- Pohon kelapa dengan batang meruncing, pelepah dan anak daun; vegetasi pantai dan perbukitan.
- Laut PBR dengan beberapa gelombang, garis buih dan buih pecah yang bergerak.

### Karakter dan NPC
- Karakter utama Razka tetap dimuat dari `public/assets/characters/razka_humanoid.glb` melalui GLTFLoader.
- Pivot model Razka dinormalisasi berdasarkan bounding box supaya kaki berada di permukaan tanah dan tinggi mendekati 1,72 m.
- Material GLB diproses untuk tekstur anisotropic filtering, roughness dan metalness yang lebih sesuai.
- NPC procedural memiliki bentuk kepala, telinga, mata, iris, pupil, alis, hidung, mulut, rambut dengan beberapa gaya, hijab/topi, kerah, plaket, kancing, saku, lengan atas/bawah, tangan, jari sederhana, kaki terartikulasi dan sepatu.
- Variasi warna kulit, bentuk tubuh, rambut, pakaian, dan aktivitas. Rutinitas waypoint dan percakapan dua bahasa tetap tersedia.

### Kontrol, kamera, dan performa
- `A` atau panah kiri = bergerak ke kiri relatif kamera.
- `D` atau panah kanan = bergerak ke kanan relatif kamera.
- `W` maju, `S` mundur, `Shift` berlari, `Space` melompat, `E` interaksi, `Esc` jeda.
- Analog kiri gamepad bergerak dan analog kanan menggerakkan kamera.
- Tombol gamepad standar: A melompat, X interaksi, B menutup dialog, bumper/trigger untuk berlari.
- Dead-zone analog berbasis radius agar karakter tidak bergerak sendiri ketika stick sedikit drift.
- Input gamepad memakai deteksi tepi tombol agar jump/interaksi tidak berulang setiap frame selama tombol ditekan.
- Kamera third-person melakukan pemeriksaan tabrakan sederhana terhadap footprint bangunan.
- Pilihan kualitas grafis Rendah/Sedang/Tinggi untuk mengatur pixel ratio dan bayangan. Sedang menjadi nilai awal.

### Aktivitas game
- Rumah Razka: istirahat dan simpan permainan.
- Gerobak bakso: tambah stok dan jual kepada NPC.
- Warung pantai: beli kopi atau mi instan.
- Pasar pesisir: beli stok bakso.
- Save/Load IndexedDB dengan fallback localStorage dan ekspor/impor JSON tetap tersedia.

## Dokumen proyek

- `docs/TECHNICAL_DESIGN.md` — rancangan teknis, sumber geografi, peta target, arsitektur, aset, roadmap, dan status fitur.
- `docs/PHASE1_STATUS.md` — daftar fitur Phase 1 serta checklist uji.

## Menjalankan di Windows

Persyaratan:
- Windows 10/11 64-bit.
- Node.js LTS (disarankan Node 20 atau lebih baru).
- Browser desktop modern yang mendukung WebGL 2.
- Koneksi internet untuk pemasangan dependensi npm pertama kali.

1. Ekstrak ZIP proyek.
2. Buka folder `palabuhanratu-life` di VS Code atau Command Prompt.
3. Jalankan:

   ```bash
   npm install
   npm run dev
   ```

4. Buka alamat Vite yang muncul, biasanya `http://localhost:5173`.
5. Klik **MULAI PERMAINAN**.

Build produksi lokal:

```bash
npm run build
npm run preview
```

Hasil build ada di `dist/`.

## Kontrol

| Input | Fungsi |
|---|---|
| W / Panah atas | Maju mengikuti arah kamera |
| S / Panah bawah | Mundur |
| A / Panah kiri | Kiri |
| D / Panah kanan | Kanan |
| Shift kiri/kanan | Berlari |
| Space | Melompat |
| E | Interaksi |
| Drag mouse kiri/kanan | Putar kamera |
| Scroll mouse | Zoom kamera |
| Esc | Jeda / tutup dialog |
| Gamepad analog kiri | Bergerak |
| Gamepad analog kanan | Kamera |
| Gamepad A | Melompat |
| Gamepad X | Interaksi |
| Gamepad B | Tutup dialog |
| LB/RB atau RT | Berlari |

Gerakan A/D adalah relatif terhadap arah kamera, bukan sumbu dunia tetap. Ketika kamera diputar, A tetap bergerak ke kiri layar dan D ke kanan layar.

## GitHub + Vercel

File `vercel.json` sudah menyiapkan project sebagai Vite static build:

- Framework: Vite
- Install: `npm install`
- Build: `npm run build`
- Output: `dist`

Jika repository sudah terhubung ke Vercel, ekstrak isi folder proyek, lalu commit dan push ke branch yang menjadi production branch (umumnya `main`). Vercel akan menjalankan build otomatis.

Contoh dari Command Prompt di folder proyek:

```bash
git add .
git commit -m "Upgrade coastal environment, NPC detail and controls v0.3.0"
git push origin main
```

Jangan menghapus `public/assets/characters/razka_humanoid.glb`; file tersebut dimuat dari URL `/assets/characters/razka_humanoid.glb`.

## Struktur folder

```text
palabuhanratu-life/
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
├── README.md
├── ASSET_NOTES.md
├── ASSET_PIPELINE.md
├── UPGRADE_REPORT.md
├── public/
│   └── assets/
│       ├── characters/
│       │   └── razka_humanoid.glb
│       ├── npcs/
│       │   └── README.md
│       └── reference/
│           └── razka-reference.png
└── src/
    ├── main.js
    ├── World.js
    ├── Player.js
    ├── NPCManager.js
    ├── SaveManager.js
    └── style.css
```

## Batasan yang perlu diketahui

1. Model bangunan, pantai, pohon, kapal, jalan dan NPC pada versi ini dihasilkan procedural oleh Three.js. Itu meningkatkan kepadatan visual, tetapi belum menggantikan hasil pemodelan manual/fotogrametri.
2. Tata letak dunia belum diturunkan dari survey koordinat atau data OSM aktual; tempat dan jarak di dalam game tidak boleh dianggap sebagai navigasi geografis resmi.
3. Citra Google Earth tidak diekstrak atau disalin. Untuk replika geografis yang akurat, gunakan data OpenStreetMap/elevasi/foto yang lisensinya mengizinkan penggunaan tersebut dan validasi titik koordinatnya.
4. NPC procedural lebih detail daripada mannequin sederhana, tetapi belum fotorealistis. Untuk hasil mendekati manusia asli dibutuhkan GLB terpisah dengan mesh wajah berkualitas tinggi, tekstur kulit PBR, rambut strand/card, pakaian dengan simulasi/normal map, skeleton, dan animasi mocap. Panduan penggantian aset ada di `ASSET_PIPELINE.md`.
5. Model Razka yang disertakan tetap aset prosedural sebelumnya; versi ini memperbaiki penempatan dan penanganan materialnya, bukan membuat wajah hasil scan baru.
6. Tidak semua sistem dalam master plan sudah dibuat. Kendaraan yang bisa dinaiki, renang, dealer, farming penuh, beli tanah, konstruksi modular, traffic simulation, multiplayer dan generative AI NPC belum tersedia.

## Sumber dan lisensi

- Three.js: MIT; digunakan sebagai renderer dan runtime 3D.
- Vite: MIT; digunakan untuk dev server dan static build.
- Model Razka GLB dan gambar referensinya merupakan aset proyek dari percakapan ini.
- Tekstur procedural dibuat saat runtime dari kode proyek.
- Tidak ada file citra Google Earth yang dibundel.

Simpan informasi lisensi pada setiap GLB/tekstur pihak ketiga baru sebelum menambahkan ke folder `public/assets/`.

## Hotfix 0.3.1 — pemuatan karakter

- URL model Razka sekarang mengikuti `import.meta.env.BASE_URL`, lalu mencoba alamat alternatif yang aman untuk deployment root maupun subfolder.
- Loader memeriksa status HTTP dan signature GLB sebelum mem-parsing model, sehingga pesan diagnosa lebih jelas daripada error generik.
- Jika GLB tidak bisa diambil, permainan tetap berjalan memakai karakter sementara procedural bergaya kemeja batik biru-kuning. Karakter sementara bukan pengganti final model 3D Razka.

### Pemeriksaan khusus deployment Vercel

Setelah deployment, buka alamat berikut pada domain game (ganti domain dengan domain deployment):

```text
https://DOMAIN-GAME/assets/characters/razka_humanoid.glb
```

Berkas GLB seharusnya terunduh atau tampil sebagai berkas biner, bukan halaman HTML/404. Jika hasilnya 404, pastikan file ini ikut masuk ke branch GitHub yang dipakai Vercel dan nama folder/huruf besar-kecilnya persis sama:

```text
public/assets/characters/razka_humanoid.glb
```

Di komputer pengembang, periksa apakah aset ikut dilacak Git:

```bash
git ls-files public/assets/characters/razka_humanoid.glb
```

Jika perintah tersebut tidak menampilkan path, tambahkan file dan push ulang:

```bash
git add public/assets/characters/razka_humanoid.glb
git commit -m "Add Razka GLB character asset"
git push origin main
```
