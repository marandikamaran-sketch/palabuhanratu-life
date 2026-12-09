# PALABUHANRATU LIFE — Open World Coastal Adventure

**Versi 0.2.0 — playable vertical slice**

Proyek game browser 3D berbasis HTML, CSS, JavaScript, Three.js, Vite dan GLB. Karakter utama `Razka` telah diganti dari karakter prosedural prototype sebelumnya ke model humanoid `razka_humanoid.glb` dengan skeleton/skin dan klip animasi dari paket Blender.

## Yang sudah terhubung dan dapat dimainkan

- Model pemain GLB di `public/assets/characters/razka_humanoid.glb`, dimuat memakai Three.js `GLTFLoader`.
- Skeleton humanoid 19 joint dan tiga animasi yang tersedia pada file model: `Idle_Breathing`, `Walk_Cycle`, `Run_Cycle`.
- Kamera third-person dengan kendali arah kamera melalui drag mouse dan zoom scroll.
- Kontrol keyboard WASD/panah, Shift untuk lari, Space untuk melompat, E untuk interaksi, Esc untuk jeda.
- Dukungan Gamepad API: analog kiri untuk bergerak, tombol A untuk lompat, B untuk interaksi, bumper kanan/klik stik untuk lari (pemetaan controller standar).
- Area awal pesisir bergaya Palabuhanratu: rumah bilik sederhana, jalan kampung, jalan aspal, warung, gerobak bakso ikan, pantai berpasir, laut bergelombang, pohon kelapa, payung pantai, perahu, dan bukit latar.
- NPC penduduk dan wisatawan dengan variasi tampilan sederhana, waypoint/rutinitas bergerak, dan dialog bahasa Indonesia atau Inggris.
- Misi pertama: menjual bakso ikan kepada NPC pelanggan. Setiap transaksi mengurangi stok, menambah uang, dan memperbarui progres misi.
- Interaksi rumah untuk istirahat dan gerobak untuk membeli stok tambahan.
- Siklus waktu dasar dengan perubahan warna langit dan intensitas cahaya.
- Menu Start, Continue, Load Save JSON, Pause, Save, Export Save JSON.
- IndexedDB sebagai penyimpanan utama, dengan fallback localStorage.
- Autosave setiap 90 detik waktu permainan berjalan serta save setelah transaksi.

## Fitur yang belum selesai

Ini adalah fondasi Phase 1/vertical slice, bukan keseluruhan open world. Hal berikut belum diimplementasikan: peta geografis Palabuhanratu yang tervalidasi, sistem jalan/terrain berbasis OpenStreetMap, NPC generatif dengan AI eksternal, berenang, kendaraan/angkot/delman yang dapat dinaiki, dealer, interior rumah yang sepenuhnya dapat dimasuki, farming, beli tanah, sistem bangun/upgrade, cuaca hujan, minimap, audio, collision mesh detail, dan animasi duduk/makan/mengendarai.

Lingkungan saat ini adalah kawasan awal bergaya pesisir yang dibuat untuk gameplay dan belum merepresentasikan tata letak/koordinat riil Palabuhanratu secara presisi. Data peta dan aset lokasi asli perlu ditambahkan dan divalidasi pada fase berikutnya. Jangan menganggap bentuk dan jarak objek pada prototype sebagai data geografis resmi.

## Deploy langsung ke web dengan GitHub + Vercel

Proyek ini sudah disiapkan untuk deploy sebagai situs statis Vite di Vercel. File `vercel.json` menetapkan perintah build `npm run build` dan folder hasil `dist/`. Tidak diperlukan server Node.js yang berjalan terus-menerus untuk versi game saat ini.

### A. Simpan source code ke GitHub

1. Ekstrak folder `palabuhanratu-life` dari ZIP. Jangan mengunggah file ZIP sebagai isi repository; unggah isi folder proyek.
2. Di GitHub, buat repository baru bernama `palabuhanratu-life` (Private disarankan selama proyek masih dikembangkan).
3. Dari Command Prompt/Terminal di dalam folder proyek, jalankan:

   ```bash
   git init
   git add .
   git commit -m "Initial Palabuhanratu Life v0.2.0"
   git branch -M main
   git remote add origin https://github.com/USERNAME/palabuhanratu-life.git
   git push -u origin main
   ```

4. Ganti `USERNAME` dengan nama akun GitHub Anda. Jika repository sudah memiliki commit awal, ikuti instruksi GitHub untuk menggabungkan atau push ke repository tersebut.

### B. Terbitkan melalui Vercel

1. Masuk ke Vercel menggunakan akun Anda.
2. Pilih **Add New → Project**, lalu import repository `palabuhanratu-life` dari GitHub.
3. Pastikan pengaturan proyek berikut:
   - Framework Preset: **Vite**
   - Root Directory: `./`
   - Install Command: `npm install`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Pilih **Deploy**. Setelah build berhasil, Vercel akan memberikan alamat web `*.vercel.app`.
5. Setelah integrasi GitHub aktif, setiap push baru ke branch yang terhubung akan memicu deployment baru secara otomatis.

### C. Catatan penting sebelum dibagikan

- File karakter `public/assets/characters/razka_humanoid.glb` ikut disimpan di repository dan akan disajikan sebagai aset web.
- Save game versi ini disimpan di browser pengguna menggunakan IndexedDB/localStorage. Data save tidak otomatis tersinkron antarperangkat atau antarbrowser; gunakan Export/Import JSON untuk memindahkannya.
- Versi saat ini belum memiliki backend/server database, akun pengguna, atau sinkronisasi cloud.
- Tidak ada API key yang perlu dimasukkan sebagai Vercel Environment Variable untuk build versi ini. Jangan menambahkan secret ke source code frontend.
- Repository GitHub berisi source code; Vercel menjadi tempat hosting web hasil build. Keduanya memiliki fungsi berbeda.

## Menjalankan di Windows

Persyaratan: Windows 10/11, Node.js LTS (disarankan Node 20 atau lebih baru), dan browser desktop modern dengan WebGL 2.

1. Ekstrak ZIP proyek ke folder, misalnya `D:\Game\palabuhanratu-life`.
2. Buka folder tersebut di VS Code atau Command Prompt.
3. Jalankan:

   ```bash
   npm install
   npm run dev
   ```

4. Buka URL yang ditampilkan Vite, biasanya `http://localhost:5173`.
5. Pilih **MULAI PERMAINAN**.

Build produksi:

```bash
npm run build
npm run preview
```

Folder hasil build adalah `dist/`.

## Struktur

```text
palabuhanratu-life/
├── index.html
├── package.json
├── vercel.json
├── .vercelignore
├── README.md
├── public/
│   └── assets/
│       ├── characters/razka_humanoid.glb
│       └── reference/razka-reference.png
└── src/
    ├── main.js
    ├── World.js
    ├── Player.js
    ├── NPCManager.js
    ├── SaveManager.js
    └── style.css
```

## Kontrol

| Input | Aksi |
|---|---|
| W / A / S / D atau panah | Bergerak |
| Shift | Berlari |
| Space | Melompat |
| E | Berinteraksi dengan NPC, rumah, atau gerobak |
| Esc | Jeda / lanjut |
| Drag mouse di layar game | Putar kamera |
| Scroll mouse | Zoom kamera |
| Gamepad analog kiri | Bergerak |
| Gamepad analog kanan | Kamera |
| Gamepad A | Melompat |
| Gamepad B | Berinteraksi |
| Gamepad RB / klik stik kanan | Berlari |

## Penyimpanan

Save otomatis menggunakan IndexedDB pada browser yang sama. Gunakan menu jeda → **EKSPOR SAVE JSON** untuk menyalin progres ke file komputer. Di perangkat/browser lain, gunakan **MUAT SAVE DARI KOMPUTER** pada menu awal untuk mengimpor file JSON.

## Catatan model GLB

Model game berasal dari `razka_humanoid.glb` yang sudah disiapkan sebelumnya. Koordinat model menggunakan Y-up dan menghadap +Z. Proyek mengasumsikan berkas GLB berada pada URL `/assets/characters/razka_humanoid.glb`. Bila karakter tidak tampil, periksa Developer Tools → Network dan pastikan file tersebut dapat diakses.

Model ini adalah karakter prosedural 3D ber-skinning dan animasi dasar, bukan hasil pemindaian 3D fotorealistik atau pemodelan wajah identik dari foto.

## Atribusi dan sumber aset

- Three.js digunakan sebagai library grafis 3D.
- Model Razka dibuat untuk proyek ini berdasarkan referensi karakter yang disediakan pengguna.
- Lingkungan 3D pada versi ini dibuat secara prosedural; belum memakai ekstraksi citra Google Earth atau data geometri lokasi yang disalin dari layanan peta.
- Sebelum menambahkan peta, imagery, model bangunan, atau foto dari sumber eksternal, periksa syarat lisensi/atribusi sumber tersebut.
