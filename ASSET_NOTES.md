# Catatan aset 3D

## Karakter utama Razka

`public/assets/characters/razka_humanoid.glb` adalah model GLB yang sudah ada dalam versi 0.2. Pemeriksaan struktur sebelumnya menunjukkan skeleton dengan 19 joint dan klip `Idle_Breathing`, `Walk_Cycle`, serta `Run_Cycle`.

Pada versi 0.3, `src/Player.js` menormalkan pivot dan ukuran bounding box model, mengatur material PBR yang tersedia, mengaktifkan shadow cast/receive, dan memilih klip animasi dari nama yang cocok.

**Model ini belum menjadi photogrammetry scan atau high-end character asset.** Untuk mendekati manusia nyata, model perlu diganti dengan GLB baru yang memiliki mesh wajah detail, tekstur kulit resolusi tinggi, rambut strand/card, pakaian bertekstur/normal-map, rig kompatibel dan animasi berkualitas.

## Referensi gambar

`public/assets/reference/razka-reference.png` disertakan sebagai bahan pembanding desain karakter, bukan texture map otomatis untuk wajah 3D.

## NPC

NPC versi 0.3 dirakit procedural oleh `src/NPCManager.js`: wajah, mata, rambut, pakaian dan anggota badan dipisah sebagai mesh. Ini merupakan fallback supaya game bisa dijalankan tanpa mengunduh model eksternal. Lihat `public/assets/npcs/README.md` dan `ASSET_PIPELINE.md` untuk prosedur menggantinya dengan GLB humanoid berkualitas tinggi.
