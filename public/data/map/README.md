# Map data workspace

Direktori ini disiapkan untuk data peta yang akan ditambahkan pada Phase 2.

- `raw/` — ekspor mentah OSM/DEM, disimpan bersama tanggal, query, dan sumber.
- `processed/` — GeoJSON/JSON yang sudah dibersihkan dan diproyeksikan ke UTM 48S.
- `world-config.json` — origin koordinat, skala meter-ke-world-unit, dan rotasi peta.

Jangan mengisi koordinat lokasi nyata berdasarkan perkiraan. Setiap data lokasi harus mempertahankan ID sumber, atribusi, tanggal ekstraksi, dan lisensinya.
