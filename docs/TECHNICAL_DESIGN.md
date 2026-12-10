# PALABUHANRATU LIFE — Rancangan Teknis dan Peta Pengembangan

**Dokumen:** 0.3.1  
**Jenis:** rancangan teknis hidup (living technical design)  
**Status:** fondasi Phase 1 / vertical slice; pengembangan geografis dan fitur simulasi lanjutan masih bertahap.

---

## 1. Ringkasan produk

**PALABUHANRATU LIFE — OPEN WORLD COASTAL ADVENTURE** adalah game simulasi kehidupan pesisir 3D untuk browser PC. Pemain memulai dari rumah sederhana, menjelajahi lingkungan, bertemu warga, dan memulai usaha bakso ikan. Fitur jangka panjang mencakup wisata, perdagangan, pekerjaan, kendaraan, rumah, kebun, kepemilikan tanah, dan kehidupan NPC.

Game menggunakan identitas visual dan aset buatan sendiri. GTA V dan Harvest Moon hanya menjadi referensi tingkat kebebasan atau jenis mekanik, bukan sumber aset, peta, karakter, UI, maupun konten yang disalin.

### Prinsip desain

1. **Lokasi harus jujur.** Nama tempat nyata hanya dipasang ketika posisinya dapat ditautkan ke data peta atau sumber pemerintah. Area yang belum dipetakan diberi label distrik fiktif/prosedural.
2. **Fitur harus bekerja.** Tombol dan menu tidak boleh hanya dekoratif. Fitur yang belum ada ditandai sebagai rencana.
3. **Offline-first.** Gerak, NPC dasar, transaksi, waktu, dan save lokal berjalan tanpa API AI eksternal.
4. **Aset dapat diganti.** Model GLB/GLTF, animasi, tekstur, dan audio harus bisa diganti tanpa membongkar logika game.
5. **Bertahap dan dapat diuji.** Satu fase diterima setelah checklist dan uji browser lulus.

## 2. Sumber geografi dan tingkat kepastian

Sumber acuan yang sudah diperiksa:

- **BPS Kabupaten Sukabumi — Kecamatan Palabuhanratu Dalam Angka 2025.** Rilis 26 September 2025; dipakai sebagai sumber statistik dan konteks administratif, bukan sebagai file mesh 3D. [Publikasi BPS](https://sukabumikab.bps.go.id/id/publication/2025/09/26/e3471adcff34139ce9891840/kecamatan-palabuhanratu-dalam-angka-2025.html)
- **Kementerian Kelautan dan Perikanan — PIPP, profil PPN Palabuhanratu.** Menyebut pelabuhan berada di Teluk Palabuhanratu, bagian perairan Samudera Hindia/WPP-RI 573, serta mencantumkan alamat Jl. Siliwangi No. 57. Ini menjadi jangkar tematik kawasan pelabuhan. [Profil PPN Palabuhanratu](https://pipp.kkp.go.id/profil-pelabuhan/detail/eyJpdiI6IjNFSUM1U2NucUdCcEVuZUc2dGRLN2c9PSIsInZhbHVlIjoibkVqMGZOblFRTzhjQnNHRnpvY2Nrdz09IiwibWFjIjoiZDQ5NmZjZGZhMTBkY2U0Njk0YTI2NTFiZDU2ZWUxNDA5MmNmZTg3MTQ0N2UxNDY2NGFlN2RmYjVkOWE3M2YyZCIsInRhZyI6IiJ9)
- **Kementerian Pariwisata — SISPARnas.** Mencatat Pantai Muara Citepus di Jl. Raya Citepus, Palabuhanratu, serta Pantai Ruang Terbuka Hijau Citepus di Desa Citepus. Data fasilitas dan jam operasional dapat berubah, sehingga hanya dipakai sebagai konteks dan bukan aturan game permanen. [Pantai Muara Citepus](https://sisparnas.kemenpar.go.id/p/79584) · [Pantai RTH Citepus](https://sisparnas.kemenpar.go.id/p/79579)
- **Pemerintah Desa Citepus.** Memuat peta potensi pariwisata desa yang dapat menjadi bahan verifikasi kawasan Citepus. [Portal Desa Citepus](https://pemerintahdesacitepus.com/)
- **OpenStreetMap (OSM).** Akan menjadi sumber geometri jalan, bangunan, garis pantai, penggunaan lahan, dan titik fasilitas; data harus diekspor dari area yang benar, diberi atribusi, serta dicatat tanggal ekstraksinya. [OpenStreetMap](https://www.openstreetmap.org/) · [Copyright & License](https://www.openstreetmap.org/copyright)

### Hal yang belum diklaim sebagai fakta

- Proyek saat ini **belum** memakai hasil ekstraksi jalan/bangunan OSM atau DEM/topografi terverifikasi.
- Koordinat, jarak antar tempat, arah persis pantai, bentuk teluk, batas bidang tanah, dan tinggi bukit belum dipatok ke data survei.
- Distrik pada `src/World.js` saat ini adalah layout prosedural untuk gameplay. Nama seperti “Pasar Pesisir” dan “Pelabuhan Perikanan” adalah penanda area game, bukan bukti bahwa seluruh objek sudah berada di koordinat persis tempat aslinya.
- Foto referensi hanya menjadi acuan tampilan. Foto tidak boleh diambil ulang menjadi tekstur/model tanpa lisensi yang mengizinkan.

### Pipeline peta yang ditetapkan

1. Unduh/kueri data OSM untuk batas area kerja Palabuhanratu dan Citepus; simpan tanggal, query, versi, dan atribusi.
2. Ekspor fitur `highway`, `building`, `landuse`, `natural`, `waterway`, `leisure`, `amenity`, `tourism`, `man_made`, serta `natural=coastline` yang relevan.
3. Simpan data mentah secara terpisah dari data game. Jangan mengubah file mentah; hasil pembersihan masuk ke `public/data/map/processed/`.
4. Proyeksikan koordinat WGS84 ke sistem metrik lokal **UTM zona 48S** sebelum mengubah meter ke world unit Three.js. Jangan menggunakan angka lintang/bujur langsung sebagai posisi meter.
5. Pilih origin lokal pada titik jangkar yang ditetapkan dari data peta, lalu simpan transformasi origin, skala, dan rotasi di `public/data/map/world-config.json`.
6. Bangun jalan, bangunan, dan area pesisir sebagai chunk. Setiap objek mempertahankan `osm_id`, `source`, `source_date`, dan `license` pada metadata.
7. Verifikasi hasil dengan peta administrasi, citra foto berlisensi, serta survei lapangan bila tersedia. Setiap perubahan posisi tempat penting dicatat.

## 3. Rancangan kawasan dunia

Kawasan berikut adalah pembagian konten target. Penempatan final harus mengikuti hasil ekstraksi geometri dan verifikasi lapangan.

| Kode | Kawasan | Konten target | Landasan/verifikasi |
|---|---|---|---|
| Z01 | Pusat Palabuhanratu | ruas jalan, pertokoan, pasar, fasilitas umum, rumah, parkir, angkot | jaringan jalan/bangunan OSM; konteks administratif BPS |
| Z02 | Koridor Citepus | garis pantai, akses pantai, kios, tempat duduk, parkir, pos keselamatan, wisatawan | SISPARnas dan peta potensi Desa Citepus |
| Z03 | Teluk dan pantai | pasir, batu, ombak, perairan dangkal, area larangan berenang, horizon Samudera Hindia | geometri coastline/DEM dan referensi KKP; zona keselamatan perlu konfirmasi otoritas lokal |
| Z04 | PPN Palabuhanratu | dermaga, breakwater, kapal, tempat pelelangan, gudang es, aktivitas nelayan | profil resmi PIPP KKP dan OSM |
| Z05 | Permukiman | gang, rumah, warung, kebun, masjid, ruang komunitas | OSM, BPS, referensi foto berizin |
| Z06 | Perbukitan/akses alam | lereng, vegetasi, jalan menanjak, pandangan ke teluk | DEM terbuka dan verifikasi topografi |

### Urutan pembuatan area

1. **Playable slice:** rumah awal, satu ruas jalan/lingkungan, jalur ke pantai, gerobak bakso, warung, beberapa NPC dan pelanggan.
2. **Kota dan Citepus:** koridor jalan dan pesisir yang saling terhubung, akses/parkir, fasilitas wisata.
3. **PPN:** dermaga, pelelangan, pergerakan kapal dan aktivitas jual beli ikan.
4. **Permukiman dan bukit:** perluasan mengikuti chunk peta, bukan sekadar menambah objek acak.

### Skema koordinat game

Sumber geografis tetap WGS84/OSM. Pipeline GIS mengubah koordinat menjadi UTM 48S (meter), kemudian menerapkan origin lokal. Rumus sederhananya:

```text
worldX = (utmEasting - originEasting) * metersToWorldUnit
worldZ = -(utmNorthing - originNorthing) * metersToWorldUnit
```

Arah sumbu Z boleh dibalik untuk konvensi kamera, tetapi transformasinya harus konsisten pada jalan, NPC, spawn, minimap, dan save game. `originEasting`, `originNorthing`, `metersToWorldUnit`, dan `rotation` harus disimpan dalam konfigurasi, bukan tersebar sebagai angka literal pada kode.

## 4. Arsitektur aplikasi

### Runtime sekarang (0.3.1)

```text
index.html
  └─ src/main.js                 bootstrap renderer, input, loop, UI, gameplay state
      ├─ src/World.js             geometri dan interaksi lingkungan prosedural
      ├─ src/Player.js            GLTFLoader, animasi pemain, fallback karakter
      ├─ src/NPCManager.js        NPC prosedural, waypoint, rutinitas sederhana
      ├─ src/SaveManager.js       IndexedDB, fallback localStorage, import/export
      └─ src/style.css            HUD, menu, dialog, pause, loading, responsive

public/
  ├─ assets/characters/           GLB karakter
  ├─ assets/reference/             gambar referensi karakter
  └─ data/                         (ruang untuk data map/NPC/misi)
```

### Arsitektur target (modular bertahap)

```text
src/
  app/           bootstrap, konfigurasi, dependency wiring
  game/          Game, GameLoop, SceneManager, PerformanceManager
  world/         MapLoader, Terrain, Roads, Buildings, Beaches, Ocean, Weather
  character/     Player, Controller, Animation, CameraController
  npc/           NPC, NPCManager, NPCBrain, Schedule, Dialogue, Navigation
  vehicles/      VehicleManager, VehicleController, vehicle types, traffic
  economy/       Wallet, Inventory, Shop, FoodBusiness, Trading
  housing/       House, Land, Building, Farming
  missions/      MissionManager, MissionDatabase
  save/          SaveManager, SaveDatabase, SaveMigration, ImportExport
  input/         KeyboardInput, GamepadInput, InputBindings
  ui/            MainMenu, HUD, MapUI, InventoryUI, MissionUI, SettingsUI
  audio/         AudioManager, Ambience, SFX
```

Refaktor ke struktur target dilakukan per modul dan disertai uji regresi. Jangan memindahkan semua file dalam satu perubahan besar.

### Batas tanggung jawab

- **Renderer/Scene:** hanya menyiapkan Three.js, kamera, cahaya, shadow, resize, dan render.
- **WorldManager:** membaca data peta, streaming chunk, collision dan titik interaksi.
- **PlayerController:** mengubah input menjadi gerak; tidak mengelola uang atau misi.
- **CharacterAnimation:** memilih clip dan blending; asset GLB tetap eksternal.
- **NPCBrain:** menentukan tujuan/keadaan; NPCNavigation menjalankan pathfinding dan avoidance.
- **Economy:** transaksi menggunakan fungsi yang divalidasi, tidak diubah langsung oleh tombol UI.
- **SaveManager:** serialisasi state dengan schema version dan migrasi.
- **UI:** menampilkan state dan mengirim command, bukan menjadi pemilik state dunia.

## 5. Sistem gameplay dan data

### Loop inti pemain

Jelajah → temui NPC → tawarkan bakso → transaksi tervalidasi → uang/stok/reputasi berubah → simpan → buka peluang usaha berikutnya.

### State target

```js
{
  schemaVersion: 1,
  player: { position, rotation, outfit, stamina },
  wallet: { cash },
  inventory: { items: [] },
  missions: { active: [], completed: [] },
  business: { baksoCart: { stock, price, reputation } },
  housing: { ownedLots: [], buildings: [], crops: [] },
  vehicles: { owned: [], activeVehicleId: null },
  npcs: { relationships: {} },
  world: { mapVersion, day, minutes, weather },
  camera: { yaw, pitch, distance }
}
```

Skema di atas adalah target. Save sekarang masih menyimpan uang, stok, jumlah terjual, hari/waktu, posisi/rotasi pemain, dan kamera; belum menyimpan seluruh domain target. Perubahan schema wajib menambah migrasi.

### NPC dan simulasi

Tahapan AI: waypoint lokal → state machine (idle/walk/work/rest/talk) → schedule harian → navigation mesh/graph dan obstacle avoidance → utility scoring untuk memilih tujuan. Behavior harus deterministic enough untuk tes dan tetap berjalan tanpa koneksi. AI generatif menjadi pilihan tambahan dengan proxy server, rate limit, timeout, dan moderasi; jangan menaruh API key di browser.

### Ekonomi

Setiap pembelian/penjualan harus melalui satu fungsi transaksi yang memeriksa saldo, stok, harga, dan batas nilai. Uang hanya berubah setelah transaksi sukses. Gunakan Rupiah sebagai integer, bukan floating-point. Catat event transaksi agar gampang di-debug dan di-save.

## 6. Kontrol default

| Input | Fungsi |
|---|---|
| W / ↑ | maju relatif kamera |
| S / ↓ | mundur relatif kamera |
| A / ← | kiri relatif kamera |
| D / → | kanan relatif kamera |
| Shift | lari |
| Space | lompat |
| E | interaksi |
| Mouse drag | putar kamera |
| Scroll | zoom kamera |
| Esc | jeda/tutup dialog |
| Gamepad analog kiri | bergerak |
| Gamepad analog kanan | kamera |
| Gamepad A | lompat (layout standar) |
| Gamepad X | interaksi (layout standar) |
| LB/RB/RT | lari (bergantung controller) |

Tombol `F`, `C`, `I`, `M`, dan `J` dari konsep awal belum dipasang sebagai fitur aktif pada versi ini. Menu remapping controls belum tersedia. Jangan tampilkan tombol tersebut sebagai fungsi siap pakai sampai implementasinya selesai.

## 7. Daftar aset 3D dan pipeline

| Kategori | Aset target | Status 0.3.1 | Prioritas |
|---|---|---|---|
| Karakter utama | Razka GLB, rig humanoid, idle/walk/run | GLB tersedia; loader punya fallback; belum ada scan wajah/mocap | P1 |
| NPC | warga, pedagang, nelayan, turis, anak/orang tua, variasi pakaian | prosedural; belum karakter GLB individual | P1/P3 |
| Bangunan | rumah bilik, rumah permanen, warung, toko, masjid, pasar, TPI, fasilitas pantai | sebagian besar geometri prosedural | P2 |
| Kendaraan | angkot, motor, mobil, pickup, bus wisata, delman/kuda | belum tersedia sebagai sistem kendaraan playable | P5 |
| Vegetasi | kelapa, pisang, mangga, pepaya, semak, rumput, pohon pantai | objek prosedural sederhana | P2 |
| Hewan | kuda/delman, hewan ternak jika gameplay dibutuhkan | belum ada | P5/P6 |
| Lingkungan | laut, foam, pasir, jalan, beton, kayu, genteng, bukit | material dan mesh prosedural | P2 |
| Animasi | idle, walk, run, jump, sit, work, handover, vehicle, swim | pemain memiliki tiga clip; aksi lanjutan belum ada | P1/P3/P5 |
| Audio | ombak, angin, burung, pasar, mesin, UI, dialog | belum ada paket audio gameplay | P7 |

### Standar aset

- Karakter/objek bergerak: GLB/GLTF 2.0, skala meter, pivot jelas, nama node konsisten, material PBR, animasi teruji.
- Tekstur: ukuran power-of-two bila sesuai, kompresi KTX2/Basis untuk produksi, mipmap, batas ukuran dan lisensi dicatat.
- LOD: minimal LOD0/LOD1 untuk objek besar/berulang; impostor atau billboard untuk vegetasi jauh bila perlu.
- Nama file lowercase-kebab-case atau snake_case secara konsisten; path case-sensitive harus diuji di Linux/Vercel.
- Simpan daftar aset pada `ASSET_NOTES.md` dan catat URL sumber, author, lisensi, tanggal unduh, perubahan yang dilakukan.

## 8. Kualitas visual dan performa

Target pendekatan: PBR yang terukur, pencahayaan matahari, shadow map sesuai kelas perangkat, material air dengan gerakan, kabut jarak jauh, vegetasi tropis dan siklus waktu. Hindari memaksakan efek mahal ke semua perangkat.

- Low: shadow dimatikan atau resolusi kecil, pixel ratio mendekati 1, draw distance pendek.
- Medium: shadow moderat, pixel ratio dibatasi, chunk radius sedang.
- High: shadow lebih tinggi, jarak pandang lebih jauh, efek tambahan bila GPU mendukung.
- Batasi jumlah draw calls dengan instancing/merged static meshes.
- Hindari `computeVertexNormals()` untuk mesh laut beresolusi tinggi setiap frame jika profiling menunjukkan bottleneck; gunakan shader displacement/normal texture pada fase optimasi.
- Terapkan frustum culling, LOD, chunk streaming, disposal geometry/material/texture ketika chunk dilepas.
- Uji di GPU kelas entry-level dan laptop terintegrasi; jangan hanya memakai mesin pengembang kelas tinggi.

## 9. Roadmap dan kriteria penerimaan

| Fase | Isi | Kriteria sebelum dinyatakan selesai |
|---|---|---|
| Phase 1 — Core | menu, renderer, slice dunia, pemain, kamera, kontrol, interaksi, jam, HUD, save/load | semua kontrol inti lolos tes; save/load pulih di reload; tidak ada error fatal; model GLB atau fallback tampil |
| Phase 2 — Peta | OSM/DEM, jalan, pantai, PPN, permukiman, bukit, minimap | posisi anchor ditelusuri ke sumber; attribution tersedia; area terhubung dan bisa dilalui |
| Phase 3 — NPC | ragam GLB, FSM, jadwal, dialog, nav dan avoidance | NPC punya state/tujuan berbeda; tidak menembus bangunan; percakapan dua bahasa diuji |
| Phase 4 — Ekonomi | bakso ikan, stok, bahan, transaksi, reputasi, buah | saldo/stok konsisten; transaksi gagal tidak mengubah state; misi dapat diselesaikan |
| Phase 5 — Kendaraan | angkot, motor, mobil, delman, dealer, garasi | masuk/keluar kendaraan, kendali, collision, ongkos/ownership dan save/load diuji |
| Phase 6 — Rumah | interior, tidur, dapur, kebun, lahan, upgrade | interior dapat dimasuki; tanaman tumbuh; perubahan bangunan tetap ada sesudah load |
| Phase 7 — Polish | audio, cuaca, animasi tambahan, optimasi, UI, QA | test suite, profiling, usability, accessibility dan perangkat target lolos |

## 10. Status implementasi pada paket 0.3.1

### Sudah tersedia pada kode

- Three.js renderer, kamera third-person, loop render, pencahayaan dan kualitas grafis Low/Medium/High.
- Dunia pesisir prosedural, jalan, rumah, pertokoan, pasar, masjid, warung, pantai, vegetasi, laut/foam, area pelabuhan visual.
- Gerak keyboard WASD, Shift, Space, E; kamera mouse; gamepad melalui Gamepad API.
- Model pemain GLB dengan idle/walk/run; hotfix pemuatan model dan fallback sementara.
- NPC prosedural dengan waypoint, variasi visual, dialog sederhana, pelanggan bakso.
- Interaksi rumah, gerobak bakso, warung dan pasar; transaksi sederhana.
- Jam/hari, uang, stok, progres misi pertama.
- Save autosave IndexedDB dengan fallback localStorage; continue; ekspor dan impor JSON.

### Belum tersedia / parsial

- Peta koordinat nyata berbasis OSM/DEM, batas wilayah, minimap/peta besar.
- Interior rumah yang dapat dimasuki, sistem pintu/jendela, dapur/kamar mandi, storage dan aktivitas penuh.
- NPC schedule harian, navigation mesh, behavior tree/utility AI, relationship, dialog generatif.
- Inventory general purpose, reputasi bisnis yang lengkap, supply chain dan harga dinamis.
- Sistem kendaraan playable, traffic, dealer, garasi, bahan bakar dan delman.
- Pembelian tanah, konstruksi modular, tanaman yang tumbuh dan panen.
- Multi-slot save UI, migrasi schema lanjutan, backup/restore lintas browser.
- Cuaca dinamis, audio lingkungan, facial animation/lip sync, swimming.
- Remapping kontrol dan seluruh shortcut dari konsep awal.

## 11. Pengujian dan cara menjalankan

Persyaratan: Node.js LTS, browser desktop WebGL2, npm, dan internet saat pemasangan dependency pertama kali.

```bash
npm install
npm run dev
```

Buka URL Vite yang ditampilkan terminal. Untuk produksi:

```bash
npm run build
npm run preview
```

### Checklist smoke test browser

- [ ] Halaman selesai loading dan menu utama tampil.
- [ ] Klik Mulai Permainan; scene dan HUD terlihat.
- [ ] Model GLB Razka tampil; bila gagal, fallback tampil dan tidak menghentikan game.
- [ ] W/A/S/D bergerak sesuai arah kamera; A kiri dan D kanan.
- [ ] Shift lari, Space lompat, E berinteraksi, Esc jeda.
- [ ] Drag mouse dan scroll mengendalikan kamera.
- [ ] Gamepad menggerakkan karakter dan kamera bila tersedia.
- [ ] NPC terlihat bergerak dan dialog terbuka.
- [ ] Transaksi bakso menambah uang dan mengurangi stok.
- [ ] Simpan, reload browser, lanjutkan permainan.
- [ ] Ekspor JSON, lalu impor kembali dari menu utama.
- [ ] Console tidak memiliki error fatal.

### Pemeriksaan asset GLB di deployment

Buka URL berikut pada domain deployment:

```text
https://DOMAIN-GAME/assets/characters/razka_humanoid.glb
```

Harus merespons `200 OK` dan mengirim berkas biner GLB, bukan HTML 404. File harus ikut dilacak pada branch yang di-build Vercel:

```bash
git ls-files public/assets/characters/razka_humanoid.glb
```

Jika path tidak muncul, jalankan `git add public/assets/characters/razka_humanoid.glb`, commit, dan push ke branch deployment.

---

## 12. Catatan rilis 0.3.1

Versi ini adalah hotfix pemuatan GLB dan penambahan dokumen rancangan. Pemeriksaan sintaks JavaScript dan integritas ZIP sudah dilakukan. File GLB diverifikasi memiliki header `glTF` dan berhasil disajikan sebagai aset statis pada simulasi struktur output Vite (`200 OK`, `model/gltf-binary`). **Build Vite dan uji browser penuh belum dapat dinyatakan lulus** karena dependency belum dipasang pada lingkungan perakitan. Browser deployment pengguna juga belum dapat diperiksa langsung dari screenshot saja.
