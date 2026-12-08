AI AUTO VIDEO EDITOR V3 — MOBILE BETA

ISI
- index.html: antarmuka editor mobile.
- app.js: rendering lokal memakai FFmpeg WebAssembly.
- manifest.webmanifest + sw.js: metadata PWA sederhana.

CARA MENJALANKAN DI ANDROID
1. Ekstrak ZIP.
2. Upload folder ke layanan hosting statis yang mendukung HTTPS (misalnya GitHub Pages atau Netlify).
3. Buka URL hosting di Chrome Android.
4. Pilih menu Chrome > Tambahkan ke layar utama (opsional).
5. Pilih video mentah, masukkan transkrip pada kolom subtitle, atur durasi, lalu tekan RENDER VIDEO MP4.
6. Tunggu sampai selesai dan tekan Unduh MP4 hasil render.

PENTING
- Aplikasi memerlukan internet untuk memuat FFmpeg WebAssembly dari CDN.
- Rendering dilakukan di browser/HP. File video tidak dikirim ke server oleh kode aplikasi ini.
- Browser harus tetap terbuka selama rendering.
- Untuk video panjang atau HP dengan RAM terbatas, render video pendek terlebih dahulu.
- Facecam dipertahankan karena seluruh frame asli ditampilkan di atas latar blur. Facecam yang sudah menyatu (embedded) tidak bisa dipisahkan atau dipindah secara independen.
- Subtitle word-by-word dibuat dari teks yang dimasukkan pengguna dan dibagi rata sepanjang durasi. Ini BUKAN speech-to-text otomatis dan perlu pemeriksaan sinkronisasi.
- Filter subtitles/drawtext tergantung dukungan build FFmpeg WebAssembly yang dimuat; jika tidak tersedia, rendering dapat gagal.
- Musik/SFX tambahan belum di-auto-mix pada beta ini; audio asli dapat dipertahankan.
- Auto-detection momen, AI speech recognition, facecam tracking terpisah, dan auto sound design penuh belum tersedia di beta ini.

TUJUAN V3 BETA
Menyediakan dasar aplikasi mobile yang benar-benar dapat mencoba render MP4 vertikal secara lokal. Ini bukan editor profesional penuh dan belum menjamin semua filter bekerja pada semua perangkat.
