# Pipeline aset humanoid dan lingkungan

Dokumen ini menjelaskan bagaimana mengganti aset procedural 0.3 dengan model yang lebih realistis tanpa mengubah sistem dunia dan kontrol.

## 1. Karakter utama

Path model utama:

`public/assets/characters/razka_humanoid.glb`

Agar model baru berfungsi baik, gunakan satu file GLB yang memuat:

- Mesh humanoid lengkap (kepala, wajah, torso, tangan, jari, kaki dan sepatu).
- Tekstur kulit PBR (base color, normal/roughness bila tersedia).
- Rambut sebagai mesh hair cards/strands; hindari satu bola rambut polos.
- Mesh pakaian terpisah atau clothing mesh yang punya lipatan dan detail jahitan.
- Skeleton humanoid dengan nama bone konsisten.
- Animasi bernama `Idle`, `Walk`, `Run` atau nama yang mengandung kata `idle`, `walk`, `run`.
- Skala manusia nyata (sekitar 1.6–1.9 m); `Player.js` tetap menormalisasi tinggi menjadi sekitar 1.72 m.

Ekspor dari Blender:

1. Apply transform mesh dan armature secara hati-hati sebelum export.
2. Pastikan mesh sudah skinned ke armature.
3. Pilih File → Export → glTF 2.0.
4. Format: GLB.
5. Aktifkan Skinning dan Animation.
6. Simpan dengan nama `razka_humanoid.glb` untuk mengganti file sekarang.
7. Uji kembali Idle, Walk dan Run dalam game.

Gambar referensi saja tidak otomatis menjadi model humanoid 3D. Dibutuhkan pemodelan, retopology, tekstur, rigging dan animasi.

## 2. NPC humanoid berkualitas tinggi

NPC fallback saat ini dibuat di `src/NPCManager.js`. Untuk mengganti dengan model high-detail, buat beberapa model GLB yang benar-benar berbeda, contohnya:

- `npc-local-man-01.glb`
- `npc-local-woman-01.glb`
- `npc-fisherman-01.glb`
- `npc-warung-owner-01.glb`
- `npc-tourist-male-01.glb`
- `npc-tourist-female-01.glb`

Tempatkan model di `public/assets/npcs/`. Pertahankan satu model untuk tiap karakter bernama agar penduduk tidak terlihat sebagai klon. Model crowd dapat memakai level detail medium/low, sementara NPC dekat kamera memakai high detail.

Setiap GLB sebaiknya memiliki:
- Skeleton dan skin weights yang benar.
- Idle/Walk, idealnya juga Talk/Sit/Eat/Swim.
- Wajah dengan mata, eyelids, brows, nose, mouth, ears, hair.
- Tekstur 2K atau 4K hanya untuk aktor dekat kamera; gunakan 1K untuk crowd jauh.
- PBR material dengan roughness wajar.

**Catatan:** 14 model humanoid high-detail masing-masing 5–20 MB dapat membuat ukuran unduhan game besar. Pertimbangkan kompresi Meshopt/Draco dan KTX2 untuk texture, LOD, serta lazy loading berdasarkan jarak.

## 3. Material lingkungan

Versi sekarang membuat tekstur procedural pada runtime di `World.js`. Untuk photoreal lebih tinggi, aset dapat diganti dengan texture set tileable berlisensi:

- `basecolor` / `albedo`
- `normal`
- `roughness`
- `ambient occlusion`
- `height` (opsional)

Ukuran disarankan:
- 2K untuk pantai, jalan utama dan fasad penting.
- 1K untuk rumah sekunder, atap dan trotoar.
- 512 px untuk prop kecil.

Pastikan tekstur tileable supaya pengulangan tidak menghasilkan garis sambungan yang terlihat.

## 4. Data geografi nyata

Bila ingin memperkecil kesenjangan dengan Palabuhanratu asli, tambahkan layer data dengan lisensi yang dapat digunakan:

- OpenStreetMap untuk jaringan jalan, jejak bangunan dan POI.
- DEM/elevasi terbuka untuk bentuk bukit.
- Foto lapangan atau foto berlisensi untuk tekstur dan detail arsitektur.
- Catatan koordinat untuk validasi posisi pantai, pelabuhan, masjid, pasar dan permukiman.

Google Earth dapat dipakai untuk observasi sesuai syarat layanannya; jangan mengambil/mengekstrak citra atau model Google untuk dibuat ulang sebagai aset game tanpa izin yang sesuai.

## 5. Anggaran performa

Pada GPU entry-level gunakan preset Low/Medium, batasi shadow caster, aktifkan LOD, frustum culling, instancing untuk pohon/prop berulang, texture compression, dan crowd simulation hanya dekat pemain. Jangan menampilkan ratusan aktor beresolusi tinggi pada satu frame.
