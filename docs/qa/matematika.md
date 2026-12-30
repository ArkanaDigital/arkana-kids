# QA Matematika, Arena dan petualangan

Pengujian lokal 30 Desember 2026 untuk versi 3.1.0, macOS 26.6.2, Apple M3 Pro, Chrome 159.0.8154.113 dan Node 25.6.0. Profil sementara hanya memuat data uji. **Belum ada hasil iPhone dan Android fisik.**

## Mengukur di HP tanpa memasang aplikasi tambahan

1. Di Safari iPhone atau Chrome Android, buka [E01, Tiga ketukan di Kota Balok](https://kids.arkana.app/?ukur=1#/petualangan/0/1). Bisa juga mencoba [Timbang Tepat](https://kids.arkana.app/?ukur=1#/main/timbang/0/1) atau [F4](https://kids.arkana.app/?ukur=1#/jelajah/F4) sesudah kegiatan kelas 4 selesai. Pakai profil uji terpisah untuk pengukuran dingin. Biarkan data anak tetap tersimpan.
2. Mulai bermain. Sesudah sekitar lima detik, ketuk **Ukur** di atas lalu **Mulai 60 dtk**. Gerakkan kamera, seret dan ketuk benda selama satu menit. Pertahankan aplikasi di depan. Tombol hitung mundur bisa menghentikan uji lebih awal. Pergantian halaman, penutupan mesin atau putus WebGL mengakhiri pengukuran.
3. Saat panel hasil terbuka, pilih **Salin**. Jika browser melarang akses papan klip, salin teks yang dipilih. Hasil terakhir tersedia lewat **Ukur** hingga pengukuran baru atau muat ulang. Modul tidak menyimpan atau mengirim hasil. Hapus `?ukur=1` dan muat ulang untuk kembali ke tampilan biasa.
4. Catat jenis HP, versi OS, browser, episode, orientasi, penghemat daya, suhu bila tersedia dan status cache. Ulangi dari halaman yang sama setelah dimuat ulang untuk data hangat. Bila mengukur transfer jaringan total, sertakan lalu lintas service worker di pemeriksa jaringan. Kolom transfer pada panel menjumlahkan `transferSize` sejak dokumen dibuka, sehingga cache, unduhan latar dan data yang tidak tersedia bisa membuatnya lebih kecil.
5. Uji pemulihan terpisah dari pengukuran satu menit. Masuk dan keluar 20 kali, putar layar dua kali, pindah tab lalu kembali. Pastikan permainan dapat dilanjutkan, suara tidak menumpuk dan kemajuan tetap ada. Simpan episode, putuskan koneksi di tengah unduhan, lanjutkan setelah tersambung dan buka lagi tanpa internet. Hitungan mesin dibuat, dilepas dan putus berlaku selama dokumen terbuka. Peta juga dapat memiliki mesin sendiri.

Sasaran awal p95 interval bingkai ≤ 33,3 ms dan respons ≤ 100 ms. P95 memakai peringkat terdekat. **Antar-frame UI** mengukur sela callback `requestAnimationFrame`. **Antar-gambar 3D** mengukur sela pengiriman gambar oleh mesin. **Lepas** menghitung sejak `pointerup` sampai callback UI atau pengiriman gambar berikutnya. Ini proksi respons, belum mencakup penyelesaian GPU, komposisi layar, atau kepastian perubahan visual sesuai maksud sentuhan. Angka dalam kurung menunjukkan jumlah sampel. Tanda – berarti data tidak tersedia. Ketukan yang menghentikan render, misalnya tombol jeda, dapat tidak memiliki sampel gambar. Pengukuran mengecualikan waktu tab tersembunyi. Jika permainan diam atau dijeda, ulangi pengukuran sambil aktif bermain.

## Hasil pengukuran komputer

`FINAL_GPU=metal node qa/performa.mjs` memakai ANGLE Metal, viewport sentuh 390 × 844, DPR 2, suara mati, tanpa service worker maupun mode `?uji`. Setelah pemanasan, skrip menggeser kamera E01 dengan sentuhan Chromium. Halaman latihan sebelumnya tidak meminta modul pengukur, mesin 3D maupun manifest episode.

| Metrik | E01 |
| --- | --- |
| Durasi aktif | 60,01 detik |
| Kanvas dan tingkat | 623 × 1.348 px, sedang |
| P95 interval UI dan pengiriman gambar | 17,6 ms dan 17,6 ms, masing-masing 3.600 interval |
| P95 lepas ke UI dan ke gambar | 34,5 ms dan 34,5 ms, masing-masing 80 sampel |
| P95 panggilan gambar | 288 |
| Geometri dan tekstur | 147 ke 158 geometri, 46 tekstur |
| Heap JS dari browser | 38 ke 37 MiB |

Mengubah viewport dua kali, menyimulasikan `visibilitychange`, memutus WebGL melalui `WEBGL_lose_context` dan memilih **Pulihkan** menguji jalur pemulihan di luar pengukuran satu menit. Uji F4 singkat memastikan pengukur tersambung kembali pada permainan berbeda.

Sebelum perbaikan, tekstur pencahayaan bersama `DFG_LUT` pada Three.js r182 mempertahankan konteks dan kanvas lama lewat listener. Setelah 20 siklus masuk dan keluar E01, pemeriksaan Chrome setelah pengumpulan sampah menemukan 2.635 simpul DOM dan 250 listener. Mesin kini melepas tekstur saat dunia dibongkar.

| Siklus selesai | Heap JS sebelum perbaikan | Heap JS sesudah perbaikan | Simpul DOM sesudah | Listener sesudah |
| ---: | ---: | ---: | ---: | ---: |
| 5 | 17,3 MiB | 9,3 MiB | 478 | 55 |
| 10 | 23,0 MiB | 9,8 MiB | 478 | 55 |
| 15 | 28,2 MiB | 9,8 MiB | 478 | 55 |
| 20 | 33,5 MiB | 9,9 MiB | 478 | 55 |

Angka tabel memakai perintah Chrome DevTools Protocol setelah GC. Nilai heap pada panel HP dapat tertunda dan hanya mencakup JavaScript. Sesudah perbaikan, tes menunggu 900 ms untuk memberi waktu transisi selesai, memeriksa hilangnya setiap konteks WebGL dan memastikan seluruh referensi lemah ke kanvas yang ditinggalkan telah kosong.

`node qa/unduh.mjs` memakai profil baru dengan service worker aktif, URL pengukur dan suara mati. Server lokal menghitung semua byte keluar termasuk header HTTP hingga kartu E01 tampil. Kunjungan pertama memakai **6.731.602 B** termasuk pemasangan PWA, muat ulang **3.433 B**, lalu muat ulang tanpa internet **0 B**. Angka ini berbeda dari ukuran paket episode yang disimpan melalui tombol **Simpan offline**.

`npm run bench:3d` pada Pulau Kubus memakai kanvas 868 × 690 dengan 48 kubus, 73 sampel putaran dan 20 ketukan. P95 interval pengiriman gambar 17,5 ms, penanganan input di CPU 0,7 ms dan input ke pengiriman gambar 16,2 ms. Bundle Three.js terkompresi 147.026 B dari batas 160 KiB. Hasil `npm run build:3d` di ubuntu-build dengan Node 24.21.0 sama persis dengan keempat berkas di repo, termasuk atlas WebP.

## Regresi

| Uji | Cakupan lulus |
| --- | --- |
| `npm test` | 628 pengujian tanpa ada yang dilewati, termasuk persentil, jeda dan respons pengukur. |
| `node qa/pintu.mjs` | 22 pemeriksaan, termasuk gerbang 42 Lembar 10, nilai, migrasi, tab paralel, unduhan gagal dan penyimpanan penuh. |
| `node qa/lintas.mjs ulang` | Satu profil dengan nilai sintetis dimulai dari Lembar 10 TK B. E01–E42 masing-masing tamat dua kali melalui varian 0 dan 1, enam pergantian musim, penutup E42 menuju Arena kelas 6. Seluruh 84 penyelesaian tersimpan. |
| `node qa/petualangan.mjs semua jari` | E01–E42, 96 percobaan. Seret, ketuk dan keyboard sesuai aksi yang tersedia. |
| `node qa/petualangan.mjs semua pulih` | 84 pemulihan. Percobaan pertama tiap episode dibuka ulang sesudah keluar, percobaan terakhir sesudah putus WebGL. Susunan kembali sama. |
| `node qa/main-bebas.mjs` | Laut, Angkasa, Pasar, Kereta, Ingatan, Kastel, Timbang, Pola. Masing-masing 35 misi, seluruh 280 bintang bertahan sesudah penyegaran. 2.052 aksi memakai tombol yang ditunjukkan petunjuk, pindah 3D → 2D → 3D dan periksa tujuan tombol berikutnya. |
| `npm run test:3d` | 35 misi Pulau Kubus luring di 2D pada lebar 320 dan 1366 px. Uji 3D terpisah mencakup sentuh, seret, tumpukan, keadaan diam dan pemulihan. Total dengan delapan permainan lain 315 misi. |
| `npm run test:arena`, `npm run test:neraca` | Delapan permainan, masing-masing dua misi pada empat ukuran, eksperimen, suara, bintang, luring, Buat 5 dan Dua Piring. |
| `npm run test:browser`, `npm run test:layouts`, `npm run verify:qr` | 22 bentuk soal, pemindaian halaman 11, narasi, simpan dan lanjut, 420 lembar pada tiga ukuran, 420 QR lembar dan 42 QR percobaan dari PDF. |
| `npm run test:offline` | E01 hemat data, putus, lanjut, lalu bermain tanpa jaringan. |
| `node qa/final-pulih.mjs` | F4, stik sintetis putus, beralih ke sentuh, jurnal, orientasi, putus WebGL, polos, muat ulang dan hilang fokus. |

[Bandingkan sembilan teknik di dermaga E01](E01-sembilan.jpg). `node qa/petualangan.mjs E01 sembilan` memotret acuan lengkap dan sembilan variasi setelah tirai pembuka hilang. Geometri disederhanakan, variasi hiasan mematikan kelompok objek berulang. Perbedaan halus lebih jelas pada PNG ukuran asli di `test-results/petualangan/`.

## Contoh suara

Dengarkan tiga baris pembuka [E01 di TK](E01.webm) dan [E42 di kelas 6](E42.webm). Durasi berturut-turut 15,84 dan 20,64 detik. Keduanya berformat WebM Opus stereo 48 kHz. `node qa/sampel-dialog.mjs DIREKTORI_KOSONG` merekam keluaran Web Audio game di Chrome pada laju asli. Gunakan direktori yang sudah dibuat. Mikrofon dan suara aplikasi lain tidak direkam. Pemeriksaan enam baris ini tidak mencakup seluruh dialog. Untuk menguji pemilihan berkas, `node qa/voice-flow.mjs --real-map` mencocokkan 1.014 pemutaran dengan rekaman pada 42 episode, termasuk 84 panel narasi dan 42 panel ayat yang tidak diputar otomatis.

## Menjalankan ulang

Siapkan [prasyarat tes di README](../../README.md) termasuk Playwright, Chromium dan PyMuPDF. Gunakan `CHROMIUM_PATH` bila perlu. Di Mac, pengujian baru menggunakan `FINAL_GPU=metal`. Pengujian jari dan pemulihan dibagi menjadi dua kelompok E01–E21 dan E22–E42. Tanpa variabel tersebut, pengujian dapat memakai renderer perangkat lunak. Untuk membandingkan dua versi gunakan perangkat, browser, kondisi daya, ukuran dan interaksi yang sama.

```sh
node --test tests/performa.test.mjs
FINAL_GPU=metal node qa/performa.mjs
FINAL_GPU=metal node qa/unduh.mjs
FINAL_GPU=metal node qa/main-bebas.mjs
FINAL_GPU=metal node qa/lintas.mjs ulang
```

Tes alur memakai waktu simulasi dan tingkat gambar `kilat`. Hasilnya membuktikan alur dan penyimpanan, sedangkan angka performa hanya berasal dari permainan berkecepatan normal. Belum dilakukan pengukuran suhu, rekaman latensi tampilan fisik, uji pindah aplikasi sungguhan, uji stik fisik atau perbandingan terhadap rilis lama di HP.
