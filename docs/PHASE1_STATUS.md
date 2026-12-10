# Phase 1 — Core Game: Status dan Batas Implementasi

**Baseline paket:** v0.3.1  
**Status:** vertical slice dasar tersedia; acceptance test masih perlu dijalankan di browser target.

## Alur yang dapat dicoba

1. Buka game di browser PC melalui Vite.
2. Pilih **MULAI PERMAINAN**.
3. Gerakkan karakter dengan WASD; `A` ke kiri dan `D` ke kanan relatif terhadap kamera.
4. Arahkan kamera dengan drag mouse; scroll untuk zoom.
5. Dekati NPC dan tekan `E` untuk dialog/penjualan bakso.
6. Dekati rumah, gerobak, warung, atau pasar untuk interaksi.
7. Tekan `Esc` untuk menu jeda; simpan atau ekspor save.

## Checklist implementasi

| Fitur | Status | Catatan |
|---|---|---|
| Menu awal | Ada | Start, Continue, Import Save tersedia |
| Three.js renderer | Ada | Resize dan render loop tersedia |
| Lingkungan pesisir awal | Ada | Geometri prosedural, belum peta nyata |
| Model karakter pemain | Ada dengan fallback | GLB berisi animasi idle/walk/run; loader diperkuat di 0.3.1 |
| Kamera third-person | Ada | Mouse, zoom, pemeriksaan collider kamera sederhana |
| Keyboard | Ada | WASD, Shift, Space, E, Esc |
| Gamepad | Ada | Gamepad API standar, perlu uji perangkat nyata |
| Interaksi | Ada | NPC, rumah, gerobak, warung, pasar |
| Sistem waktu | Ada | Jam/hari dasar; belum siklus siang-malam visual penuh |
| HUD | Ada | uang, misi, jam/hari, stok |
| Save/load | Ada dasar | IndexedDB + localStorage, autosave tunggal, import/export JSON |
| Minimap/peta besar | Belum | direncanakan Phase 2 |
| Pengaturan remap input | Belum | direncanakan setelah sistem input dipisah |
| Full interior/vehicle/AI | Belum | fase lanjutan |

## Cara mengecek error model pada hosting

1. Buka `https://DOMAIN-GAME/assets/characters/razka_humanoid.glb`.
2. Jika mendapat 404, cek file telah di-commit pada branch yang terhubung ke Vercel.
3. Pastikan nama dan kapitalisasi path tepat: `public/assets/characters/razka_humanoid.glb`.
4. Redeploy setelah asset masuk branch.
5. Jika endpoint mengembalikan 200 tetapi GLB tidak tampil, buka DevTools → Console dan Network, salin error terbaru. Hotfix 0.3.1 menulis URL dan detail fetch/parse yang lebih spesifik.

## Batas verifikasi paket

- Sintaks source JavaScript: diperiksa dengan `node --check`.
- Asset statis GLB: header dan ukuran berkas diperiksa; respons 200 disimulasikan menggunakan struktur root hasil copy folder `public`.
- ZIP: diuji dengan `unzip -t`.
- `npm run build`: belum diuji pada lingkungan pembuat paket karena dependency npm belum terpasang.
- Browser Vercel milik pengguna: belum diperiksa; screenshot sendiri tidak menunjukkan URL request atau detail console.
