# 3D Maker Prediction

Aplikasi web 3D untuk simulasi dan prediksi revegetasi. Medan dari DTM, permukaan dari foto udara (ortho), jamrek, jalan, dan batas IUP dibaca langsung dari folder Google Drive "3D Maker Prediction" setelah pengguna login dengan akun Google.

- Alamat: https://3d-maker-prediction.vercel.app
- `public/` — berkas yang dipasang di Vercel (index.html + app.js). Library three, ez-tree, geotiff, shpjs, proj4 dimuat dari CDN jsDelivr.
- `src/` — kode sumber (main.js, trees.js, drive.js, template.html, kit.css).
- `tools/build.py` — membangun `public/` dan versi offline: `npm install && python3 tools/build.py`.

Repo ini tidak berisi data perusahaan. Data tetap di Google Drive dan hanya bisa dibaca akun yang diberi akses.

Vercel tersambung ke repo ini: setiap push ke `main` otomatis terpasang.
