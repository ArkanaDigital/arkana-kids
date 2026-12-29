# Arkana Kids · Jejak Angka

Buku latihan matematika dan PWA pendamping untuk TK B hingga kelas 6 SD. Setiap jenjang memiliki enam bab, masing-masing berisi 10 lembar. Ada 420 lembar, 1.838 soal atau rangkaian, dan 22 model latihan. Ilustrasi terbatas pada benda, geometri, dan pemandangan tanpa manusia, hewan, wajah, atau personifikasi.

[PDF A4 lengkap](book/release/Jejak-Angka-TK-SD.pdf) · [Paket produksi](book/release/Jejak-Angka-Produksi.zip) · [Panduan cetak](book/BACA-DULU.txt) · [Indeks halaman](content/indeks.csv)

## Edisi bergambar TK B sampai kelas 3

Seluruh 240 lembar pada empat jenjang awal memuat contoh visual dan ilustrasi bab. Ada 24 pemandangan, 17 jenis diagram, dan 54 soal cerita bergambar. Anak dapat memperbesar contoh dengan mengetuknya. Pada halaman tertentu anak juga bisa mencoret balok di layar, membandingkan pita, dan membaca jam. Semua gambar tersedia offline sesudah proses penyimpanan awal selesai.

Coba langsung di server lokal.

| Jenjang | Halaman | Aktivitas |
| --- | --- | --- |
| TK B | [34](http://127.0.0.1:3000/#/latihan/JA1-TK-03-04) | Menghitung bekal di dalam tenda |
| Kelas 1 | [83](http://127.0.0.1:3000/#/latihan/JA1-S1-02-01) | Menjumlahkan dua kelompok titik |
| Kelas 2 | [186](http://127.0.0.1:3000/#/latihan/JA1-S2-06-02) | Membaca jam dan menghitung waktu selesai |
| Kelas 3 | [241](http://127.0.0.1:3000/#/latihan/JA1-S3-05-05) | Mengurutkan pecahan dengan pita berarsir |

## Jalankan PWA

Gunakan Node.js 22 atau lebih baru. Server dan PWA dapat langsung dijalankan tanpa instalasi paket tambahan.

```sh
npm start
```

Buka [halaman utama](http://127.0.0.1:3000/) dan pilih jenjang. Untuk mencoba integrasi dengan buku, pilih **Masukkan kode** lalu ketik `11` atau `JA1-TK-01-01`. Keduanya membuka latihan **Satu per satu**. Untuk membuka QR, gunakan menu **Pindai QR** di dalam aplikasi. QR menyimpan kode lembar, sehingga aplikasi kamera biasa hanya akan menampilkan teks.

![Halaman belajar Jejak Angka](docs/beranda.png)

### Belajar dan menyimpan progres

- Buka aplikasi sekali saat online agar service worker menyimpan materi. Setelah cache siap, anak bisa membuka semua lembar, memindai QR, dan menjawab soal tanpa koneksi. Pemeriksaan jawaban menggunakan server saat online.
- Setiap jawaban latihan tersimpan di browser ini. Lembar dinyatakan selesai setelah semua jawaban benar. Gunakan menu **Kemajuan** untuk melanjutkan. **Ulangi** menghapus jawaban di satu lembar setelah konfirmasi. Ruang coret hanya bertahan selama lembar terbuka.
- Satu profil lokal dipakai per browser. Belum ada login dan sinkronisasi antarperangkat. Menghapus data situs akan menghapus progres. Foto diproses langsung di perangkat.
- Gunakan tombol instalasi di bagian atas atau menu browser. Di iPhone dan iPad, buka di Safari lalu pilih **Bagikan → Tambah ke Layar Utama** jika tersedia.

## Struktur repo

| Lokasi | Isi |
| --- | --- |
| [web](web/) | Antarmuka, pemindai, renderer, manifest, service worker, dan data soal publik |
| [server](server/) | Server Node, kunci jawaban, dan pemeriksaan hasil |
| [content](content/) | Kontrak data, indeks editor, dan validasi ID |
| [book/src](book/src/) | Sumber materi, generator PDF, ekspor data, dan pemeriksaan cetak |
| [book/release](book/release/) | PDF utuh 488 halaman dan ZIP produksi edisi JA1 yang telah diserahkan |
| [book/archive](book/archive/) | Edisi awal 24 halaman beserta source terpisah dari edisi JA1 |
| [tests](tests/) dan [qa](qa/) | Tes otomatis, integrasi browser, dan pembacaan QR dari PDF |

## Menjalankan tes

```sh
npm test
node content/uji.mjs
```

Tes Node memeriksa interaksi 22 model latihan, pasangan soal dan jawaban di seluruh 420 lembar, API, penanganan kamera, manifest, dan cache offline. Tes tambahan berikut menggunakan Python 3, PyMuPDF, dan Playwright dengan Chromium.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r book/requirements.txt
npm run verify:qr
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run test:browser
node qa/illustrations.cjs
```

Gunakan `CHROMIUM_PATH` jika ingin memakai executable Chromium lokal. Tes browser memakai server sementara, 28 lembar per viewport, gambar halaman 11 dari PDF, dan pemutusan koneksi saat belajar.

## Membangun ulang ilustrasi PWA

Jalankan `npm run build:art` setelah mengubah contoh atau gambar. Proses ini membutuhkan environment Python di atas serta ImageMagick dengan dukungan WebP. Generator membuat ulang `web/assets/belajar/`, `web/ilustrasi.mjs`, dan daftar aset offline `web/aset.js`. Tes di `qa/illustrations.cjs` memeriksa tampilan 240 lembar pada delapan lebar layar, dialog pembesaran, dan pemuatan ulang saat offline.

- [ilustrasi.py](book/src/ilustrasi.py) menentukan gambar untuk setiap bab, benda dalam cerita, dan jalur hitung. Setiap bidang gambar diambil dari [enam lembar ilustrasi](book/assets/ilustrasi/).
- [peraga.py](book/src/peraga.py) menggambar contoh matematika dan menyediakan deskripsi pembaca layar. Contoh tidak mengambil jawaban dari kunci.
- [webart.py](book/src/webart.py) merender setiap gambar dan contoh dari sumber cetak. Gambar sampul dan ikon awal disimpan pada resolusi asli dalam format JPEG di `book/assets/cetak/` untuk mengurangi ukuran buku.

## Membangun ulang buku

Siapkan environment Python di atas dan library sistem `libzbar.so.0` untuk pengujian QR kedua. Paketnya bernama `libzbar0` pada Debian atau Ubuntu. Jalankan dari root repo.

```sh
npm run verify:book
```

Build menghasilkan PDF lengkap, file cetak terpisah, data, dan ZIP di `book/build/`. Proses ini memeriksa halaman, tautan, margin, kode QR, dan hasil render, lalu membandingkan soal, kunci, dan indeks dengan file PWA. Hasil build tersimpan terpisah dari file rilis. Dokumentasi di ZIP rilis mengikuti waktu pembuatan paket cetak. Rujuk README repo ini untuk status PWA terbaru.

Pertahankan ID edisi JA1 untuk buku yang telah dicetak. Jika mengubah substansi soal, siapkan kode edisi baru dan pertahankan pemetaan edisi lama. Saat memperbarui aset atau materi, naikkan versi cache di `web/sw.js` dan restart server. Untuk membangun versi arsip terpisah, jalankan `python3 book/archive/book.py`.

**Khusus produksi.** Hanya kirim dua PDF dalam folder `Cetak` di ZIP ke percetakan. ZIP menyertakan kunci jawaban terstruktur untuk tim internal. File cetak terdiri atas 484 halaman isi dan empat sisi sampul. Sesuaikan punggung buku dengan ketebalan kertas dan uji cetak sebelum produksi massal.

## Menyiapkan hosting

Aplikasi memakai root domain dan same-origin API. Sajikan melalui HTTPS untuk kamera dan service worker di ponsel. Untuk reverse proxy, atur `PUBLIC_ORIGIN` sesuai origin lengkap yang dibuka pengguna, termasuk protokol dan port bila diperlukan. Default server adalah `127.0.0.1:3000`. Ubah dengan `HOST` dan `PORT`.

Contoh menjalankan container di belakang reverse proxy lokal dengan domain contoh yang perlu diganti.

```sh
docker build -t arkana-kids .
docker run --rm -p 127.0.0.1:3000:3000 -e PUBLIC_ORIGIN=https://kids.example.com arkana-kids
```

Server hanya menyajikan file publik dalam `web/`. Endpoint `POST /api/check` menerima ID lembar dan jawaban per ID soal. Respons berisi jumlah benar, total soal, serta hasil benar atau salah per soal. Isi `server/kunci.json` tetap di server. Jaga akses ke image container dan repo karena keduanya memuat kunci. Jika PWA akan dijual dengan akses terbatas, tambahkan kontrol akses sebelum publikasi. Pada versi ini setiap orang yang bisa membuka PWA dapat membaca semua soal.

## Aset pihak ketiga

- [jsQR 1.4.0](https://github.com/cozmo/jsQR) dipakai sebagai pembaca cadangan. Distribusi lokal menyertakan [lisensi Apache 2.0](web/vendor/jsQR.LICENSE).
- Font cetak dan lisensinya ada di [book/fonts](book/fonts/). Subset web memakai Nunito, Poppins, dan Fraunces dengan [SIL Open Font License](web/assets/OFL.txt).
