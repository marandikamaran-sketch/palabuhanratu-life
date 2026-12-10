# Upgrade Report — v0.3.0

## Area yang diperbarui

- World generation dirombak menjadi distrik pesisir lebih luas.
- Terrain procedural dengan elevasi perbukitan di area belakang.
- Material sand, asphalt, grass, concrete, wood, dan roof memakai texture procedural yang dibuat lokal.
- Permukaan laut memakai material PBR, beberapa arah gelombang, shelf air dangkal, foam lines dan whitewater patches.
- Jalan utama dan jalan cabang, marka, curb, trotoar, saluran air, lampu dan kabel utilitas.
- Rumah warga dan pertokoan punya variasi fasad, jendela, kusen, pintu, teras, atap, talang dan detail kecil.
- Fasilitas: rumah awal, pasar, masjid, balai warga, pos pantai, warung, gerobak bakso dan kawasan pelabuhan ikan.
- Vegetasi: pohon kelapa dengan anak daun, pohon buah, semak, bukit dan batu pantai.
- NPC punya wajah dan anggota badan lebih berartikulasi, ragam baju/rambut dan gerak berjalan.
- Kontrol A/D relatif kamera diperjelas; gamepad punya dead zone dan edge detection.
- Kamera mengurangi clipping sederhana terhadap area bangunan.
- Tambah menu kualitas grafis Low/Medium/High.
- Tambah interaksi warung pantai dan pasar pesisir.

## Validasi yang dijalankan

- Pemeriksaan sintaks Node.js untuk `src/main.js`, `src/World.js`, `src/Player.js`, dan `src/NPCManager.js`.
- Struktur folder dan paket aset diperiksa.
- Build Vite belum dapat diverifikasi pada lingkungan pembuatan karena dependensi `node_modules` tidak terpasang dan koneksi ke npm registry tidak tersedia. Jalankan `npm install` lalu `npm run build` pada komputer atau pipeline GitHub/Vercel untuk pemeriksaan build final.

## Belum termasuk

- Foto tekstur lokasi asli / fotogrametri.
- Data jalan/terrain hasil survey koordinat tervalidasi.
- NPC GLB fotorealistis hasil scan atau MakeHuman high detail.
- Animasi facial mocap/lip-sync.
- Traffic dan kendaraan yang dapat dikendarai.
- Renang, AI NPC generatif, farming penuh dan konstruksi modular.


## Hotfix 0.3.1 — GLB loading resilience

- Model Razka dimuat dengan `fetch` lalu diparsing oleh `GLTFLoader`, menggunakan URL berbasis Vite `BASE_URL` dan jalur alternatif.
- Validasi HTTP, ukuran minimum, dan signature `glTF` ditambahkan sebelum parsing.
- Jika aset tak tersedia atau parsing gagal, karakter cadangan procedural muncul dan permainan tetap dapat dimulai. Penyebab kegagalan dicatat di console dengan URL dan pesan yang lebih spesifik.
- Pengecekan sintaks dan integritas arsip dilakukan; build Vite tetap perlu dijalankan setelah `npm install` pada mesin/pipeline yang memiliki akses ke npm registry.
